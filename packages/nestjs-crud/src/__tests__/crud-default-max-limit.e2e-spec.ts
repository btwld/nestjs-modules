import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';

import {
  type DynamicModule,
  Inject,
  type INestApplication,
  Module,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getDataSourceToken } from '@nestjs/typeorm';

import { Ctx, Operation } from '@bitwild/nestjs-core';
import { RepositoryModule } from '@bitwild/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@bitwild/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudAdapter } from '../infrastructure/adapters/crud.adapter.js';
import { type CrudModuleSettingsInterface } from '../infrastructure/config/interfaces/crud-module-settings.interface.js';
import { CrudController } from '../infrastructure/decorators/controller/crud-controller.decorator.js';
import { CrudList } from '../infrastructure/decorators/operations/crud-list.decorator.js';
import { CrudMaxLimit } from '../infrastructure/decorators/routes/crud-max-limit.decorator.js';
import { CrudCtx } from '../infrastructure/interceptors/crud-context.overlay.js';
import { type CrudContextInterface } from '../infrastructure/interceptors/interfaces/crud-context.interface.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';
import { CrudAdapterResolver } from '../infrastructure/resolvers/crud-adapter.resolver.js';
import { type CrudResolverInterface } from '../infrastructure/resolvers/interfaces/crud-resolver.interface.js';
import { createCrudAdapterProvider } from '../infrastructure/utils/create-crud-adapter-provider.js';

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
    covers(
      ['CRUD-SEC-031', 'CRUD-OPT-002', 'CRUD-OPT-005'],
      async ({ settings }) => {
        await boot(settings);

        expect(await list('/photo')).toEqual(100);
        expect(await list('/photo?limit=500')).toEqual(100);
        expect(await list('/photo?limit=7')).toEqual(7);
      },
    ),
  );

  test.for(['limit=-1', 'limit=0.5', 'page=-1', 'offset=-1'])(
    'refuses %s with 400, so the cap holds',
    covers('CRUD-SEC-032', async (query) => {
      await boot();

      const res = await supertest(app.getHttpServer()).get(`/photo?${query}`);

      expect(res.status).toEqual(400);
      expect(res.body.errorCode).toEqual('CRUD_QUERY_VALIDATOR_ERROR');
    }),
  );

  it(
    'caps a list asked for a limit of 0',
    covers('CRUD-SEC-031', async () => {
      await boot();

      expect(await list('/photo?limit=0')).toEqual(100);
      expect(await list('/photo/capped?limit=0')).toEqual(5);
    }),
  );

  it(
    'takes the maxLimit forRoot gives',
    covers(['CRUD-SEC-031', 'CRUD-OPT-005'], async () => {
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

describe('the maxLimit with forRoot and register() together', () => {
  /** A list declared in the module that imports register(). */
  @CrudController({
    path: 'registered',
    entity: CRUD_TEST_PHOTO_ENTITY_NAME,
    response: { resource: photoSchema, paginated: photoPaginatedSchema },
  })
  class RegisteredController {
    constructor(
      @Inject(CrudAdapterResolver)
      private readonly resolver: CrudResolverInterface,
    ) {}

    @CrudList()
    async list(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
      return this.resolver.list(ctx);
    }
  }

  let app: INestApplication;

  const boot = async (
    registerFirst: boolean,
    root?: CrudModuleSettingsInterface,
    register: DynamicModule = CrudModule.register({}),
  ) => {
    @Module({
      imports: [register],
      controllers: [RegisteredController],
    })
    class RegisteredModule {}

    const moduleRef = await Test.createTestingModule({
      imports: [
        ...(registerFirst ? [RegisteredModule] : []),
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
          settings: root,
        }),
        CrudModule.forFeature<PhotoFixture>({
          crud: {
            controller: {
              path: 'feature',
              entity: CRUD_TEST_PHOTO_ENTITY_NAME,
              adapter: CrudAdapter,
              response: {
                resource: photoSchema,
                paginated: photoPaginatedSchema,
              },
            },
            operations: [{ operation: Operation.List }],
          },
        }),
        ...(registerFirst ? [] : [RegisteredModule]),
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
    return res.status === 200 ? res.body.data.length : `status ${res.status}`;
  };

  afterEach(() => app.close());

  const settings = [
    { set: '3', root: { maxLimit: 3 }, rows: 3 },
    { set: 'nothing', root: undefined, rows: 100 },
  ];

  test.for(
    [false, true].flatMap((registerFirst) =>
      settings.map((s) => ({
        ...s,
        registerFirst,
        order: registerFirst ? 'register first' : 'forRoot first',
      })),
    ),
  )(
    'with forRoot setting $set, $order, every list takes forRoot’s cap',
    covers('CRUD-SEC-031', async ({ registerFirst, root, rows }) => {
      await boot(registerFirst, root);

      expect(await list('/feature')).toEqual(rows);
      expect(await list('/registered')).toEqual(rows);
    }),
  );

  test.for([
    { registerFirst: false, order: 'forRoot first' },
    { registerFirst: true, order: 'register first' },
  ])(
    'with forRoot setting false, $order, every list is uncapped',
    covers('CRUD-OVR-001', async ({ registerFirst }) => {
      await boot(registerFirst, { maxLimit: false });

      expect(await list('/feature')).toEqual(ROWS);
      expect(await list('/registered')).toEqual(ROWS);
    }),
  );

  // The types leave settings out; these reach register() as they would from
  // an options object built elsewhere.
  const withSettings = {
    requestPolicy: new CrudAllowAllPolicy(),
    settings: { maxLimit: 7 },
  };

  test.for(
    [false, true].flatMap((registerFirst) => [
      {
        method: 'register()',
        registerFirst,
        register: () => CrudModule.register(withSettings),
      },
      {
        method: 'registerAsync()',
        registerFirst,
        register: () =>
          CrudModule.registerAsync({ useFactory: () => withSettings }),
      },
    ]),
  )(
    'settings given to $method are not read, register first: $registerFirst',
    covers('CRUD-SEC-031', async ({ registerFirst, register }) => {
      await boot(registerFirst, { maxLimit: 3 }, register());

      expect(await list('/feature')).toEqual(3);
      expect(await list('/registered')).toEqual(3);
    }),
  );
});

describe('the maxLimit with register() and no forRoot', () => {
  @CrudController({
    path: 'registered',
    entity: CRUD_TEST_PHOTO_ENTITY_NAME,
    response: { resource: photoSchema, paginated: photoPaginatedSchema },
  })
  class RegisteredController {
    constructor(
      @Inject(CrudAdapterResolver)
      private readonly resolver: CrudResolverInterface,
    ) {}

    @CrudList()
    async list(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
      return this.resolver.list(ctx);
    }
  }

  let app: INestApplication;

  afterEach(() => app.close());

  it(
    'caps a list at 100',
    covers('CRUD-SEC-031', async () => {
      @Module({
        imports: [
          RepositoryModule.forFeature([CRUD_TEST_PHOTO_ENTITY_NAME]),
          CrudModule.register({ requestPolicy: new CrudAllowAllPolicy() }),
        ],
        controllers: [RegisteredController],
        providers: [
          createCrudAdapterProvider<PhotoFixture>({
            entity: CRUD_TEST_PHOTO_ENTITY_NAME,
            adapter: CrudAdapter,
          }),
        ],
      })
      class RegisteredModule {}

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
          RegisteredModule,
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

      const res = await supertest(app.getHttpServer()).get('/registered');
      expect(res.status).toEqual(200);
      expect(res.body.data.length).toEqual(100);
    }),
  );
});
