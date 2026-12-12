import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';

import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Operation } from '@concepta/nestjs-core';
import { RepositoryModule } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { photoPaginatedSchema } from '../__fixtures__/photo/schemas/photo-paginated.schema.fixture.js';
import { photoSchema } from '../__fixtures__/photo/schemas/photo.schema.fixture.js';

describe('numeric query parameters (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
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
              response: {
                resource: photoSchema,
                paginated: photoPaginatedSchema,
              },
            },
            operations: [{ operation: Operation.List }],
          },
        }),
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(() => app.close());

  it.for<{ name: string }>([
    { name: 'limit' },
    { name: 'offset' },
    { name: 'page' },
    { name: 'includeDeleted' },
  ])('refuses a $name that is not a number', ({ name }, ctx) =>
    covers('CRUD-SEC-013', async (_ctx: unknown) => {
      const { status, body } = await supertest(app.getHttpServer())
        .get('/photo')
        .query({ [name]: 'a' });

      expect({ status, errorCode: body.errorCode }).toEqual({
        status: 400,
        errorCode: 'CRUD_QUERY_VALIDATOR_ERROR',
      });
    })(ctx),
  );

  // The cache parameter is removed (CRUD-FND-015): it is ignored like any
  // parameter the module does not know.
  it('ignores a cache parameter', async () => {
    const { status } = await supertest(app.getHttpServer())
      .get('/photo')
      .query({ cache: 'a' });

    expect(status).toEqual(200);
  });
});
