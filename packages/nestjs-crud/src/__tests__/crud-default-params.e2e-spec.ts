import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';
import { Column, Entity, PrimaryColumn, PrimaryGeneratedColumn } from 'typeorm';
import { z } from 'zod';

import { type INestApplication, type Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Ctx, withNamedComponent } from '@concepta/nestjs-core';
import { RepositoryModule } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudController } from '../infrastructure/decorators/controller/crud-controller.decorator.js';
import { CrudRead } from '../infrastructure/decorators/operations/crud-read.decorator.js';
import { CrudCtx } from '../infrastructure/interceptors/crud-context.overlay.js';
import { type CrudContextInterface } from '../infrastructure/interceptors/interfaces/crud-context.interface.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';

@Entity('default_params_counter')
class CounterEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar' })
  name!: string;
}

@Entity('default_params_slugged')
class SluggedEntity {
  @PrimaryColumn({ type: 'varchar' })
  slug!: string;

  @Column({ type: 'varchar' })
  name!: string;
}

/** What each route answers: the id param as the CRUD context parsed it. */
const parsedSchema = withNamedComponent(
  z.object({ field: z.string(), value: z.union([z.number(), z.string()]) }),
  'CrudParsedParam',
);

const parsedParam = (ctx: CrudContextInterface<object>) => {
  const [entry] = Object.entries(ctx.params);
  if (entry === undefined) throw new Error('no param parsed');
  const [field, value] = entry;
  if (typeof value !== 'number' && typeof value !== 'string') {
    throw new Error('param is neither a number nor a string');
  }
  return { field, value };
};

const parsedController = (entity: string) => {
  @CrudController({
    path: entity,
    entity,
    response: { resource: parsedSchema },
  })
  class ParsedController {
    @CrudRead()
    read(@Ctx(CrudCtx) ctx: CrudContextInterface<object>) {
      return parsedParam(ctx);
    }
  }
  return ParsedController;
};

const createApp = async (options: { feature?: Type; controllers?: Type[] }) => {
  const moduleRef = await Test.createTestingModule({
    imports: [
      TypeOrmModule.forRoot({
        type: 'better-sqlite3',
        database: ':memory:',
        synchronize: true,
        entities: [CounterEntity, SluggedEntity, PhotoFixture],
      }),
      RepositoryModule.forRoot({
        adapters: [
          {
            adapter: TypeOrmSqliteRepositoryModule,
            entities: [
              { key: 'counter', entity: CounterEntity },
              { key: 'slugged', entity: SluggedEntity },
              { key: CRUD_TEST_PHOTO_ENTITY_NAME, entity: PhotoFixture },
            ],
          },
        ],
      }),
      CrudModule.forRoot({ requestPolicy: new CrudAllowAllPolicy() }),
      ...(options.feature
        ? [
            CrudModule.forFeature({
              crud: { controller: { class: options.feature } },
            }),
          ]
        : []),
    ],
    controllers: options.controllers ?? [],
  }).compile();

  const app = moduleRef.createNestApplication();
  await app.init();
  return app;
};

const UUID = '00000000-0000-4000-8000-000000000000';

describe('a CRUD route with no params configured (e2e)', () => {
  let app: INestApplication | undefined;
  const http = () => {
    if (!app) throw new Error('no app');
    return supertest(app.getHttpServer());
  };

  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  it(
    'parses the id of a number-keyed entity as a number',
    covers('CRUD-INV-025', async () => {
      app = await createApp({ feature: parsedController('counter') });

      await http().get('/counter/7').expect(200, { field: 'id', value: 7 });
    }),
  );

  it(
    'refuses a non-numeric id of a number-keyed entity with 400',
    covers('CRUD-INV-025', async () => {
      app = await createApp({ feature: parsedController('counter') });

      const { status } = await http().get('/counter/abc');

      expect(status).toEqual(400);
    }),
  );

  it(
    'refuses a malformed id of a UUID-keyed entity with 400',
    covers('CRUD-INV-025', async () => {
      app = await createApp({
        feature: parsedController(CRUD_TEST_PHOTO_ENTITY_NAME),
      });

      const bad = await http().get(`/${CRUD_TEST_PHOTO_ENTITY_NAME}/abc`);
      const good = await http().get(`/${CRUD_TEST_PHOTO_ENTITY_NAME}/${UUID}`);

      expect([bad.status, good.body]).toEqual([
        400,
        { field: 'id', value: UUID },
      ]);
    }),
  );

  it(
    'names the primary key column, whatever it is called, as a string',
    covers('CRUD-INV-025', async () => {
      app = await createApp({ feature: parsedController('slugged') });

      await http().get('/slugged/7').expect(200, { field: 'slug', value: '7' });
    }),
  );

  it(
    'takes the id as a string when the entity has no CRUD adapter',
    covers('CRUD-INV-025', async () => {
      app = await createApp({ controllers: [parsedController('unbacked')] });

      await http().get('/unbacked/7').expect(200, { field: 'id', value: '7' });
    }),
  );
});
