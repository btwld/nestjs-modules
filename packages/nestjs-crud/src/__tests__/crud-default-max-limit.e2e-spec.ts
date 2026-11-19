import supertest from 'supertest';

import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getDataSourceToken } from '@nestjs/typeorm';

import { Operation } from '@concepta/nestjs-core';
import { RepositoryModule } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudAdapter } from '../infrastructure/adapters/crud.adapter.js';
import { type CrudModuleSettingsInterface } from '../infrastructure/config/interfaces/crud-module-settings.interface.js';
import { CrudMaxLimit } from '../infrastructure/decorators/routes/crud-max-limit.decorator.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';
import { covers } from '../manifest.covers.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { photoPaginatedSchema } from '../__fixtures__/photo/schemas/photo-paginated.schema.fixture.js';
import { photoSchema } from '../__fixtures__/photo/schemas/photo.schema.fixture.js';

const ROWS = 120;

describe('the maxLimit a list takes when its route gives none', () => {
  let app: INestApplication;

  const boot = async (settings?: CrudModuleSettingsInterface) => {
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
        CrudModule.forRoot({
          requestPolicy: new CrudAllowAllPolicy(),
          settings,
        }),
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
              {
                operation: Operation.List,
                methodName: 'listCapped',
                path: 'capped',
                extraDecorators: [CrudMaxLimit(5)],
              },
              {
                operation: Operation.List,
                methodName: 'listUncapped',
                path: 'uncapped',
                extraDecorators: [CrudMaxLimit(false)],
              },
            ],
          },
        }),
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();

    const photos = app.get(getDataSourceToken()).getRepository(PhotoFixture);
    await photos.save(
      Array.from({ length: ROWS }, (_, i) =>
        photos.create({
          name: `photo ${i}`,
          description: 'seeded',
          filename: `${i}.jpg`,
          isPublished: true,
          views: i,
        }),
      ),
    );
  };

  const list = async (path: string) => {
    const res = await supertest(app.getHttpServer()).get(path);
    expect(res.status).toEqual(200);
    return res.body.data.length;
  };

  afterEach(() => app.close());

  test.for([
    { name: 'no settings', settings: undefined },
    { name: 'settings without maxLimit', settings: {} },
  ])(
    'with $name, a list is capped at 100',
    covers('CRUD-SEC-031', async ({ settings }) => {
      await boot(settings);

      expect(await list('/photo')).toEqual(100);
      expect(await list('/photo?limit=500')).toEqual(100);
      expect(await list('/photo?limit=7')).toEqual(7);
    }),
  );

  it(
    'takes the maxLimit forRoot gives',
    covers('CRUD-SEC-031', async () => {
      await boot({ maxLimit: 3 });

      expect(await list('/photo')).toEqual(3);
      expect(await list('/photo?limit=500')).toEqual(3);
    }),
  );

  it(
    'takes the route’s own maxLimit over the default',
    covers(['CRUD-SEC-014', 'CRUD-SEC-031'], async () => {
      await boot();

      expect(await list('/photo/capped')).toEqual(5);
      expect(await list('/photo/capped?limit=500')).toEqual(5);
    }),
  );

  it(
    'lists every row when forRoot opts out',
    covers('CRUD-OVR-001', async () => {
      await boot({ maxLimit: false });

      expect(await list('/photo')).toEqual(ROWS);
      expect(await list('/photo/capped')).toEqual(5);
    }),
  );

  it(
    'lists every row on a route that opts out, under the default',
    covers('CRUD-OVR-001', async () => {
      await boot();

      expect(await list('/photo/uncapped')).toEqual(ROWS);
    }),
  );
});
