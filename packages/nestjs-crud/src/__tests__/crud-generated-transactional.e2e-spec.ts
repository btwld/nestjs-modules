import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';
import { type DataSource } from 'typeorm';
import { type MockInstance } from 'vitest';

import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getDataSourceToken } from '@nestjs/typeorm';

import { Operation } from '@bitwild/nestjs-core';
import { RepositoryModule, TransactionScope } from '@bitwild/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@bitwild/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { photoCreateSchema } from '../__fixtures__/photo/schemas/photo-create.schema.fixture.js';
import { photoPaginatedSchema } from '../__fixtures__/photo/schemas/photo-paginated.schema.fixture.js';
import { photoUpdateSchema } from '../__fixtures__/photo/schemas/photo-update.schema.fixture.js';
import { photoSchema } from '../__fixtures__/photo/schemas/photo.schema.fixture.js';

const PHOTO = {
  name: 'Sunset',
  description: 'Over the bay',
  filename: 'sunset.jpg',
  isPublished: true,
  views: 2,
};

/**
 * A generated controller whose writes run in a read-only scope: a write
 * that inherits the setting is refused, so the scope it ran in shows.
 */
const createApp = async () => {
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
      CrudModule.forFeature<PhotoFixture>({
        crud: {
          controller: {
            path: 'photo',
            entity: CRUD_TEST_PHOTO_ENTITY_NAME,
            transactional: { readOnly: true },
            response: {
              resource: photoSchema,
              paginated: photoPaginatedSchema,
            },
          },
          operations: [
            { operation: Operation.List },
            { operation: Operation.Read },
            {
              operation: Operation.Read,
              methodName: 'readInScope',
              path: 'scoped/:id',
              transactional: true,
            },
            {
              operation: Operation.Create,
              request: { body: photoCreateSchema },
            },
            {
              operation: Operation.Update,
              request: { body: photoUpdateSchema },
              transactional: true,
            },
          ],
        },
      }),
    ],
  }).compile();

  const app = moduleRef.createNestApplication();
  await app.init();
  return app;
};

describe('a generated controller with transactional set (e2e)', () => {
  let app: INestApplication;
  let photoId: string;
  let scopes: MockInstance<TransactionScope['run']>;

  beforeEach(async () => {
    app = await createApp();
    const photos = app
      .get<DataSource>(getDataSourceToken())
      .getRepository(PhotoFixture);
    photoId = (await photos.save(photos.create(PHOTO))).id;
    // Watches the real scope; every call still runs.
    scopes = vi.spyOn(TransactionScope.prototype, 'run');
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await app.close();
  });

  /**
   * The options of the scopes a call ran in, each once: a route with its
   * own setting has the class's interceptor and its own, and each starts
   * a scope with the route's setting.
   */
  const scopesOf = () => [
    ...new Map(
      scopes.mock.calls.map(([, , options]) => [
        JSON.stringify(options),
        options,
      ]),
    ).values(),
  ];

  it(
    'runs a write in the controller’s scope',
    covers(['CRUD-INV-026', 'CRUD-OPT-017'], async () => {
      const { status, body } = await supertest(app.getHttpServer())
        .post('/photo')
        .send({ ...PHOTO, filename: 'dawn.jpg' });

      expect({
        status,
        errorCode: body.errorCode,
        scopes: scopesOf(),
      }).toEqual({
        status: 500,
        errorCode: 'READ_ONLY_SCOPE_WRITE_ERROR',
        scopes: [{ readOnly: true, timeout: undefined }],
      });
    }),
  );

  it.for<{ name: string; path: string }>([
    { name: 'its list', path: '/photo' },
    { name: 'its read', path: '/photo/:id' },
  ])('runs $name in no scope', ({ path }, ctx) =>
    covers(['CRUD-INV-026', 'CRUD-OPT-017'], async (_ctx: unknown) => {
      const { status } = await supertest(app.getHttpServer()).get(
        path.replace(':id', photoId),
      );

      expect({ status, scopes: scopesOf() }).toEqual({
        status: 200,
        scopes: [],
      });
    })(ctx),
  );

  it.for<{
    name: string;
    call: (http: ReturnType<typeof supertest>, id: string) => supertest.Test;
  }>([
    {
      name: 'a write',
      call: (http, id) =>
        http.patch(`/photo/${id}`).send({ ...PHOTO, name: 'Dawn' }),
    },
    { name: 'a read', call: (http, id) => http.get(`/photo/scoped/${id}`) },
  ])('runs $name in its own setting’s scope', ({ call }, ctx) =>
    covers('CRUD-INV-026', async (_ctx: unknown) => {
      const { status } = await call(supertest(app.getHttpServer()), photoId);

      expect({ status, scopes: scopesOf() }).toEqual({
        status: 200,
        scopes: [{ readOnly: false, timeout: undefined }],
      });
    })(ctx),
  );
});
