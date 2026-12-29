import supertest from 'supertest';

import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Operation } from '@concepta/nestjs-core';
import { RepositoryModule } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudAdapter } from '../infrastructure/adapters/crud.adapter.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { photoPaginatedSchema } from '../__fixtures__/photo/schemas/photo-paginated.schema.fixture.js';
import { photoSchema } from '../__fixtures__/photo/schemas/photo.schema.fixture.js';

describe('a CRUD refusal names the entity by its key', () => {
  let app: INestApplication;

  beforeEach(async () => {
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
              adapter: CrudAdapter,
              response: {
                resource: photoSchema,
                paginated: photoPaginatedSchema,
              },
            },
            operations: [
              { operation: Operation.List },
              { operation: Operation.Read },
            ],
          },
        }),
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(() => app.close());

  test.for([
    {
      name: 'an unknown select field',
      path: '/photo?select=nope',
      status: 400,
      message: "Invalid select field 'nope' for entity 'Photo'",
    },
    {
      name: 'an unknown filter field',
      path: '/photo?filter=nope||$eq||1',
      status: 400,
      message: "Invalid filter field 'nope' for entity 'Photo'",
    },
    {
      name: 'an unknown sort field',
      path: '/photo?sort=nope,ASC',
      status: 400,
      message: "Invalid sort field 'nope' for entity 'Photo'",
    },
    {
      name: 'a missing row',
      path: '/photo/00000000-0000-4000-8000-000000000000',
      status: 404,
      message: 'Photo not found',
    },
  ])(
    'names the key, not the class, for $name',
    async ({ path, status, message }) => {
      const res = await supertest(app.getHttpServer()).get(path);

      expect(CRUD_TEST_PHOTO_ENTITY_NAME).not.toEqual(PhotoFixture.name);
      expect(res.status).toEqual(status);
      expect(res.body.message).toEqual(message);
    },
  );
});
