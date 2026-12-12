import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';
import { type DataSource } from 'typeorm';
import { z } from 'zod';

import { Inject, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getDataSourceToken } from '@nestjs/typeorm';

import { Ctx, Operation, withNamedComponent } from '@concepta/nestjs-core';
import { RepositoryModule } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudController } from '../infrastructure/decorators/controller/crud-controller.decorator.js';
import { CrudDelete } from '../infrastructure/decorators/operations/crud-delete.decorator.js';
import { CrudRead } from '../infrastructure/decorators/operations/crud-read.decorator.js';
import { CrudCtx } from '../infrastructure/interceptors/crud-context.overlay.js';
import { type CrudContextInterface } from '../infrastructure/interceptors/interfaces/crud-context.interface.js';
import { type CrudParamsOptionsInterface } from '../infrastructure/interfaces/crud-params-options.interface.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';
import { CrudAdapterResolver } from '../infrastructure/resolvers/crud-adapter.resolver.js';
import { type CrudResolverInterface } from '../infrastructure/resolvers/interfaces/crud-resolver.interface.js';
import { paginatedSchema } from '../infrastructure/schemas/crud-response-paginated.schema.js';
import { type ConfigurableCrudOptions } from '../infrastructure/utils/interfaces/configurable-crud-options.interface.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { photoPaginatedSchema } from '../__fixtures__/photo/schemas/photo-paginated.schema.fixture.js';
import { photoSchema } from '../__fixtures__/photo/schemas/photo.schema.fixture.js';

/** A narrower response schema than the controller's: the id and name only. */
const photoNameSchema = withNamedComponent(
  z.object({ id: z.string(), name: z.string() }),
  'PhotoName',
);

const photoNamePaginatedSchema = withNamedComponent(
  paginatedSchema(photoNameSchema),
  'PhotoNamePaginated',
);

/** The route pins the row by its filename as well as its id. */
const byFilenameParams: CrudParamsOptionsInterface<PhotoFixture> = {
  id: { field: 'id', type: 'string', primary: true },
  filename: { field: 'filename', type: 'string' },
};

const createApp = async (crud: ConfigurableCrudOptions<PhotoFixture>) => {
  const moduleRef = await Test.createTestingModule({
    imports: [
      TypeOrmModule.forRoot(ormConfig),
      RepositoryModule.forRoot({
        adapters: [
          {
            adapter: TypeOrmSqliteRepositoryModule,
            entities: [
              { key: CRUD_TEST_PHOTO_ENTITY_NAME, entity: PhotoFixture },
            ],
          },
        ],
      }),
      CrudModule.forRoot({ requestPolicy: new CrudAllowAllPolicy() }),
      CrudModule.forFeature<PhotoFixture>({ crud }),
    ],
  }).compile();

  const app = moduleRef.createNestApplication();
  await app.init();
  return app;
};

const seed = async (app: INestApplication) => {
  const photos = app
    .get<DataSource>(getDataSourceToken())
    .getRepository(PhotoFixture);
  return photos.save(
    photos.create({
      name: 'Sunset',
      description: 'Over the bay',
      filename: 'sunset.jpg',
      isPublished: true,
      views: 2,
    }),
  );
};

describe('a generated operation’s own request and response options', () => {
  let app: INestApplication;

  beforeEach(async () => {
    app = await createApp({
      controller: {
        path: 'photo',
        entity: CRUD_TEST_PHOTO_ENTITY_NAME,
        response: { resource: photoSchema, paginated: photoPaginatedSchema },
      },
      operations: [
        {
          operation: Operation.Read,
          path: 'by/:filename/:id',
          request: { params: byFilenameParams },
        },
        {
          operation: Operation.Update,
          path: 'by/:filename/:id',
          request: { params: byFilenameParams },
        },
        {
          operation: Operation.Read,
          methodName: 'readName',
          path: 'name/:id',
          response: { resource: photoNameSchema },
        },
        {
          operation: Operation.List,
          methodName: 'listNames',
          path: 'names',
          response: { paginated: photoNamePaginatedSchema },
        },
      ],
    });
  });

  afterEach(() => app.close());

  it(
    'pins the row by the operation’s own params',
    covers('CRUD-SEC-036', async () => {
      const photo = await seed(app);
      const server = app.getHttpServer();

      const other = await supertest(server).get(
        `/photo/by/other.jpg/${photo.id}`,
      );
      expect(other.status).toEqual(404);

      const own = await supertest(server).get(
        `/photo/by/sunset.jpg/${photo.id}`,
      );
      expect(own.status).toEqual(200);
      expect(own.body.id).toEqual(photo.id);
    }),
  );

  it(
    'pins an update’s row by the operation’s own params',
    covers('CRUD-SEC-036', async () => {
      const photo = await seed(app);
      const server = app.getHttpServer();
      const photos = app
        .get<DataSource>(getDataSourceToken())
        .getRepository(PhotoFixture);

      const other = await supertest(server)
        .patch(`/photo/by/other.jpg/${photo.id}`)
        .send({ name: 'Dusk' });
      expect(other.status).toEqual(404);
      expect(await photos.findOneByOrFail({ id: photo.id })).toEqual(photo);

      const own = await supertest(server)
        .patch(`/photo/by/sunset.jpg/${photo.id}`)
        .send({ name: 'Dusk' });
      expect(own.status).toEqual(200);
      expect(own.body.name).toEqual('Dusk');
    }),
  );

  it(
    'shapes a read by the operation’s own resource schema',
    covers('CRUD-FEAT-024', async () => {
      const photo = await seed(app);

      const res = await supertest(app.getHttpServer()).get(
        `/photo/name/${photo.id}`,
      );

      expect(res.status).toEqual(200);
      expect(res.body).toEqual({ id: photo.id, name: 'Sunset' });
    }),
  );

  it(
    'shapes a list by the operation’s own paginated schema',
    covers('CRUD-FEAT-024', async () => {
      const photo = await seed(app);

      const res = await supertest(app.getHttpServer()).get('/photo/names');

      expect(res.status).toEqual(200);
      expect(res.body.data).toEqual([{ id: photo.id, name: 'Sunset' }]);
    }),
  );
});

describe('a generated controller’s returnDeleted and returnRestored', () => {
  let app: INestApplication;

  beforeEach(async () => {
    app = await createApp({
      controller: {
        path: 'photo',
        entity: CRUD_TEST_PHOTO_ENTITY_NAME,
        response: {
          resource: photoSchema,
          paginated: photoPaginatedSchema,
          returnDeleted: true,
          returnRestored: true,
        },
      },
      operations: [
        { operation: Operation.Delete },
        { operation: Operation.SoftDelete, path: 'soft/:id' },
        { operation: Operation.Restore },
        {
          operation: Operation.Delete,
          methodName: 'deleteQuietly',
          path: 'quiet/:id',
          response: { returnDeleted: false },
        },
      ],
    });
  });

  afterEach(() => app.close());

  it(
    'answers a delete with the row it removed',
    covers('CRUD-FEAT-026', async () => {
      const photo = await seed(app);

      const res = await supertest(app.getHttpServer()).delete(
        `/photo/${photo.id}`,
      );

      expect(res.status).toEqual(200);
      expect(res.body.id).toEqual(photo.id);
    }),
  );

  it(
    'answers a soft delete and a restore with the row',
    covers('CRUD-FEAT-026', async () => {
      const photo = await seed(app);
      const server = app.getHttpServer();

      const deleted = await supertest(server).delete(`/photo/soft/${photo.id}`);
      expect(deleted.status).toEqual(200);
      expect(deleted.body.id).toEqual(photo.id);

      const restored = await supertest(server).patch(
        `/photo/restore/${photo.id}`,
      );
      expect(restored.status).toEqual(200);
      expect(restored.body.id).toEqual(photo.id);
    }),
  );

  it(
    'lets an operation’s own returnDeleted: false win',
    covers('CRUD-FEAT-026', async () => {
      const photo = await seed(app);

      const res = await supertest(app.getHttpServer()).delete(
        `/photo/quiet/${photo.id}`,
      );

      expect(res.status).toEqual(204);
      expect(res.body).toEqual({});
    }),
  );
});

/** A hybrid base that declares read and delete with no options of their own. */
@CrudController({
  path: 'photo',
  entity: CRUD_TEST_PHOTO_ENTITY_NAME,
  response: { resource: photoSchema, paginated: photoPaginatedSchema },
})
class HybridPhotoController {
  constructor(
    @Inject(CrudAdapterResolver)
    private readonly resolver: CrudResolverInterface,
  ) {}

  @CrudRead({ path: 'by/:filename/:id' })
  async read(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
    return this.resolver.read(ctx);
  }

  @CrudDelete()
  async delete(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
    return this.resolver.delete(ctx);
  }
}

describe('a hybrid entry’s params, resource and returnDeleted', () => {
  let app: INestApplication;

  beforeEach(async () => {
    app = await createApp({
      controller: { class: HybridPhotoController },
      operations: [
        {
          operation: Operation.Read,
          request: { params: byFilenameParams },
          response: { resource: photoNameSchema },
        },
        { operation: Operation.Delete, response: { returnDeleted: true } },
      ],
    });
  });

  afterEach(() => app.close());

  it(
    'pins the row by the entry’s params',
    covers('CRUD-SEC-036', async () => {
      const photo = await seed(app);

      const res = await supertest(app.getHttpServer()).get(
        `/photo/by/other.jpg/${photo.id}`,
      );

      expect(res.status).toEqual(404);
    }),
  );

  it(
    'shapes the read by the entry’s resource schema',
    covers('CRUD-FEAT-024', async () => {
      const photo = await seed(app);

      const res = await supertest(app.getHttpServer()).get(
        `/photo/by/sunset.jpg/${photo.id}`,
      );

      expect(res.status).toEqual(200);
      expect(res.body).toEqual({ id: photo.id, name: 'Sunset' });
    }),
  );

  it(
    'answers the delete with the row it removed',
    covers('CRUD-FEAT-026', async () => {
      const photo = await seed(app);

      const res = await supertest(app.getHttpServer()).delete(
        `/photo/${photo.id}`,
      );

      expect(res.status).toEqual(200);
      expect(res.body.id).toEqual(photo.id);
    }),
  );
});
