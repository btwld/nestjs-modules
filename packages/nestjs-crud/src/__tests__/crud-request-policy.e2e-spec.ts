import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';

import { ForbiddenException, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getDataSourceToken } from '@nestjs/typeorm';

import { ActionEnum, Operation } from '@bitwild/nestjs-core';
import { SeedingSource } from '@concepta/typeorm-seeding';

import { CRUD_REQUEST_POLICY_TOKEN } from '../crud.constants.js';
import { type CrudRequestInterface } from '../infrastructure/policies/interfaces/crud-request.interface.js';

import { AppCcbCustomModuleFixture } from '../__fixtures__/app-ccb-custom.module.fixture.js';
import { AppCcbSubModuleFixture } from '../__fixtures__/app-ccb-sub.module.fixture.js';
import { AppCcbModuleFixture } from '../__fixtures__/app-ccb.module.fixture.js';
import { AppResolverCqrsModuleFixture } from '../__fixtures__/app-resolver-cqrs.module.fixture.js';
import { AppResolverOperationModuleFixture } from '../__fixtures__/app-resolver-operation.module.fixture.js';
import { AppModuleFixture } from '../__fixtures__/app.module.fixture.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { PhotoSeederFixture } from '../__fixtures__/photo/photo.seeder.fixture.js';

/** A body the create schemas accept as is. */
const BODY = {
  name: 'Sunset',
  description: 'Over the bay',
  filename: 'sunset.jpg',
  isPublished: true,
};

/** The update and replace schemas also require every other field. */
const FULL_BODY = { ...BODY, views: 2 };

/** Every operation, the request that runs it, and the body it carries. */
const OPERATIONS: {
  operation: Operation;
  send: (http: ReturnType<typeof supertest>, id: string) => supertest.Test;
  body?: unknown;
}[] = [
  { operation: Operation.List, send: (h) => h.get('/photo') },
  { operation: Operation.Read, send: (h, id) => h.get(`/photo/${id}`) },
  {
    operation: Operation.Create,
    send: (h) => h.post('/photo').send(BODY),
    body: BODY,
  },
  {
    operation: Operation.CreateBatch,
    send: (h) => h.post('/photo/bulk').send({ bulk: [BODY] }),
    body: { bulk: [BODY] },
  },
  {
    operation: Operation.Update,
    send: (h, id) => h.patch(`/photo/${id}`).send(FULL_BODY),
    body: FULL_BODY,
  },
  {
    operation: Operation.Replace,
    send: (h, id) => h.put(`/photo/${id}`).send(FULL_BODY),
    body: FULL_BODY,
  },
  { operation: Operation.Delete, send: (h, id) => h.delete(`/photo/${id}`) },
  {
    operation: Operation.SoftDelete,
    send: (h, id) => h.delete(`/photo/soft/${id}`),
  },
  {
    operation: Operation.Restore,
    send: (h, id) => h.patch(`/photo/restore/${id}`),
  },
];

/** The category each operation's CRUD context carries as its action. */
const CATEGORY: Record<Operation, ActionEnum> = {
  [Operation.List]: ActionEnum.READ,
  [Operation.Read]: ActionEnum.READ,
  [Operation.Create]: ActionEnum.CREATE,
  [Operation.CreateBatch]: ActionEnum.CREATE,
  [Operation.Update]: ActionEnum.UPDATE,
  [Operation.Replace]: ActionEnum.UPDATE,
  [Operation.Restore]: ActionEnum.UPDATE,
  [Operation.Delete]: ActionEnum.DELETE,
  [Operation.SoftDelete]: ActionEnum.DELETE,
};

describe.each([
  { name: 'forFeature', testModule: AppModuleFixture },
  { name: 'CCB Generated', testModule: AppCcbModuleFixture },
  { name: 'CCB Pre-decorated', testModule: AppCcbCustomModuleFixture },
  { name: 'CCB Subclass', testModule: AppCcbSubModuleFixture },
  { name: 'Operation Resolver', testModule: AppResolverOperationModuleFixture },
  { name: 'CQRS Resolver', testModule: AppResolverCqrsModuleFixture },
])('CRUD request policy ($name)', ({ testModule }) => {
  let app: INestApplication;
  let photo: PhotoFixture;
  const requests: CrudRequestInterface[] = [];
  let refuse = false;

  beforeEach(async () => {
    requests.length = 0;
    refuse = false;

    const moduleRef = await Test.createTestingModule({
      imports: [TypeOrmModule.forRoot(ormConfig), testModule],
    })
      .overrideProvider(CRUD_REQUEST_POLICY_TOKEN)
      .useValue({
        check: async (request: CrudRequestInterface) => {
          requests.push(request);
          if (refuse) throw new ForbiddenException();
        },
      })
      .compile();
    app = moduleRef.createNestApplication();
    await app.init();

    const dataSource = app.get(getDataSourceToken());
    const seedingSource = new SeedingSource({ dataSource });
    await seedingSource.initialize();
    await seedingSource.run.one(PhotoSeederFixture);
    const [seeded] = await dataSource.getRepository(PhotoFixture).find();
    if (!seeded) throw new Error('nothing seeded');
    photo = seeded;
  });

  afterEach(() => app.close());

  test.for(OPERATIONS)(
    '$operation: asks the policy, with the CRUD context and the body',
    covers('CRUD-SEC-002', async ({ operation, send, body }) => {
      await send(supertest(app.getHttpServer()), photo.id);

      expect(requests).toHaveLength(1);
      expect(requests[0]?.ctx.operation).toEqual(operation);
      expect(requests[0]?.body).toEqual(body);
    }),
  );

  test.for(OPERATIONS)(
    '$operation: the CRUD context’s action is the operation’s category',
    covers('CRUD-SEC-024', async ({ operation, send }) => {
      await send(supertest(app.getHttpServer()), photo.id);

      expect(requests).toHaveLength(1);
      expect(requests[0]?.ctx.action).toEqual(CATEGORY[operation]);
    }),
  );

  test.for(OPERATIONS)(
    '$operation: a refusal stops it before anything runs',
    covers('CRUD-SEC-001', async ({ send }) => {
      const dataSource = app.get(getDataSourceToken());
      const photos = dataSource.getRepository(PhotoFixture);
      const before = await photos.find({ withDeleted: true });
      const queries = vi.spyOn(dataSource, 'createQueryRunner');
      refuse = true;

      await send(supertest(app.getHttpServer()), photo.id).expect(403);

      // Not even a read runs.
      expect(queries).not.toHaveBeenCalled();
      expect(await photos.find({ withDeleted: true })).toEqual(before);
      // The spy sees the queries that do run, such as the one just made.
      expect(queries).toHaveBeenCalled();
    }),
  );
});
