import supertest from 'supertest';
import { type DataSource } from 'typeorm';

import {
  type ControllerOptions,
  Inject,
  type INestApplication,
  Scope,
  type Type,
  VersioningType,
} from '@nestjs/common';
import {
  type ContextId,
  ContextIdFactory,
  type ContextIdStrategy,
  type HostComponentInfo,
} from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getDataSourceToken } from '@nestjs/typeorm';

import { Ctx } from '@concepta/nestjs-core';
import { RepositoryModule } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudController } from '../infrastructure/decorators/controller/crud-controller.decorator.js';
import { CrudRead } from '../infrastructure/decorators/operations/crud-read.decorator.js';
import { CrudCtx } from '../infrastructure/interceptors/crud-context.overlay.js';
import { type CrudContextInterface } from '../infrastructure/interceptors/interfaces/crud-context.interface.js';
import { type CrudControllerOptionsInterface } from '../infrastructure/interfaces/crud-controller-options.interface.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';
import { CrudAdapterResolver } from '../infrastructure/resolvers/crud-adapter.resolver.js';
import { type CrudResolverInterface } from '../infrastructure/resolvers/interfaces/crud-resolver.interface.js';
import { type ConfigurableCrudGeneratedOptions } from '../infrastructure/utils/interfaces/configurable-crud-options.interface.js';
import { covers } from '../manifest.covers.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { photoPaginatedSchema } from '../__fixtures__/photo/schemas/photo-paginated.schema.fixture.js';
import { photoSchema } from '../__fixtures__/photo/schemas/photo.schema.fixture.js';

/**
 * A photo controller with Nest's own controller options, and the instances
 * Nest built of it.
 */
const photoController = (
  options: Pick<ControllerOptions, 'version' | 'scope' | 'durable'>,
) => {
  const built: object[] = [];

  @CrudController({
    path: 'photo',
    entity: CRUD_TEST_PHOTO_ENTITY_NAME,
    response: { resource: photoSchema, paginated: photoPaginatedSchema },
    ...options,
  })
  class PhotoController {
    constructor(
      @Inject(CrudAdapterResolver)
      private readonly resolver: CrudResolverInterface,
    ) {
      built.push(this);
    }

    @CrudRead()
    async read(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
      return this.resolver.read(ctx);
    }
  }

  return { controller: PhotoController, built };
};

const createApp = async (
  controller: Type,
  ready: (app: INestApplication) => void = () => undefined,
) => {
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
        crud: { controller: { class: controller } },
      }),
    ],
  }).compile();

  const app = moduleRef.createNestApplication();
  ready(app);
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

describe('@CrudController’s own Nest controller options (e2e)', () => {
  let app: INestApplication | undefined;

  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  it(
    'serves the controller at its version',
    covers('CRUD-FEAT-033', async () => {
      const { controller } = photoController({ version: '2' });
      app = await createApp(controller, (started) =>
        started.enableVersioning({ type: VersioningType.URI }),
      );
      const photo = await seed(app);

      const res = await supertest(app.getHttpServer()).get(
        `/v2/photo/${photo.id}`,
      );

      expect({ status: res.status, id: res.body.id }).toEqual({
        status: 200,
        id: photo.id,
      });
    }),
  );

  it(
    'builds a request-scoped controller for each call',
    covers('CRUD-FEAT-033', async () => {
      const { controller, built } = photoController({ scope: Scope.REQUEST });
      app = await createApp(controller);
      const photo = await seed(app);
      const before = built.length;

      const first = await supertest(app.getHttpServer()).get(
        `/photo/${photo.id}`,
      );
      const second = await supertest(app.getHttpServer()).get(
        `/photo/${photo.id}`,
      );

      expect({
        statuses: [first.status, second.status],
        builds: built.length - before,
      }).toEqual({ statuses: [200, 200], builds: 2 });
    }),
  );

  describe('a durable controller', () => {
    /** Calls with the same x-tenant header share one durable subtree. */
    const tenants = new Map<string, ContextId>();
    const byTenant: ContextIdStrategy<{
      headers: Record<string, unknown>;
    }> = {
      attach: (contextId, request) => {
        const tenant = String(request.headers['x-tenant']);
        const tenantId = tenants.get(tenant) ?? ContextIdFactory.create();
        tenants.set(tenant, tenantId);

        return (info: HostComponentInfo) =>
          info.isTreeDurable ? tenantId : contextId;
      },
    };

    beforeEach(() => ContextIdFactory.apply(byTenant));

    afterEach(() => {
      tenants.clear();
      // Back to a context per call.
      ContextIdFactory.apply({ attach: () => undefined });
    });

    it(
      'is built once for each tenant',
      covers('CRUD-FEAT-033', async () => {
        const { controller, built } = photoController({
          scope: Scope.REQUEST,
          durable: true,
        });
        app = await createApp(controller);
        const photo = await seed(app);
        const read = (tenant: string) =>
          supertest(app?.getHttpServer())
            .get(`/photo/${photo.id}`)
            .set('x-tenant', tenant);
        const before = built.length;

        const statuses = [
          (await read('a')).status,
          (await read('a')).status,
          (await read('b')).status,
        ];

        expect({ statuses, builds: built.length - before }).toEqual({
          statuses: [200, 200, 200],
          builds: 2,
        });
      }),
    );
  });
});

describe('transactional on a controller', () => {
  it('is the builder’s generated controller’s option, not @CrudController’s', () => {
    const generated: ConfigurableCrudGeneratedOptions<PhotoFixture> = {
      controller: { entity: CRUD_TEST_PHOTO_ENTITY_NAME, transactional: true },
      operations: [],
    };
    const decorated: CrudControllerOptionsInterface<PhotoFixture> = {
      entity: CRUD_TEST_PHOTO_ENTITY_NAME,
      // @ts-expect-error @CrudController does not take transactional
      transactional: true,
    };

    expect([generated.controller.entity, decorated.entity]).toEqual([
      CRUD_TEST_PHOTO_ENTITY_NAME,
      CRUD_TEST_PHOTO_ENTITY_NAME,
    ]);
  });
});
