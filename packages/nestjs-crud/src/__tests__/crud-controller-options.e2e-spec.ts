import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';
import { type DataSource } from 'typeorm';
import { z } from 'zod';

import {
  type ControllerOptions,
  type DynamicModule,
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
import { CqrsModule } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getDataSourceToken } from '@nestjs/typeorm';

import { Ctx, withNamedComponent } from '@concepta/nestjs-core';
import { RepositoryModule } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudAdapter } from '../infrastructure/adapters/crud.adapter.js';
import { CrudController } from '../infrastructure/decorators/controller/crud-controller.decorator.js';
import { CrudCreate } from '../infrastructure/decorators/operations/crud-create.decorator.js';
import { CrudRead } from '../infrastructure/decorators/operations/crud-read.decorator.js';
import { CrudBody } from '../infrastructure/decorators/params/crud-body.decorator.js';
import { CrudCtx } from '../infrastructure/interceptors/crud-context.overlay.js';
import { type CrudContextInterface } from '../infrastructure/interceptors/interfaces/crud-context.interface.js';
import { type CrudControllerOptionsInterface } from '../infrastructure/interfaces/crud-controller-options.interface.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';
import { CrudAdapterResolver } from '../infrastructure/resolvers/crud-adapter.resolver.js';
import { CrudCqrsResolver } from '../infrastructure/resolvers/crud-cqrs.resolver.js';
import { type CrudResolverInterface } from '../infrastructure/resolvers/interfaces/crud-resolver.interface.js';
import { type ConfigurableCrudGeneratedOptions } from '../infrastructure/utils/interfaces/configurable-crud-options.interface.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { photoCreateSchema } from '../__fixtures__/photo/schemas/photo-create.schema.fixture.js';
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
  imports: DynamicModule[] = [],
) => {
  const moduleRef = await Test.createTestingModule({
    imports: [
      ...imports,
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
    covers('CRUD-FEAT-033.proposal', async () => {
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
    covers('CRUD-FEAT-033.proposal', async () => {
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
      covers('CRUD-FEAT-033.proposal', async () => {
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

/** What the named controller answers: its route's query class. */
const queryNameSchema = withNamedComponent(
  z.object({ query: z.string() }),
  'ControllerOptionsQueryName',
);

/** A narrower resource than a photo: its id and name. */
const photoNameSchema = withNamedComponent(
  z.object({ id: z.string(), name: z.string() }),
  'ControllerOptionsPhotoName',
);

/** The entities the counting adapter read, in order. */
const adapterReads: string[] = [];

/** The default adapter, counting its reads. */
class CountingAdapter extends CrudAdapter<PhotoFixture> {
  async read(ctx: CrudContextInterface<PhotoFixture>) {
    adapterReads.push(ctx.entity);
    return super.read(ctx);
  }
}

@CrudController({
  path: 'snapshots',
  entity: CRUD_TEST_PHOTO_ENTITY_NAME,
  response: { resource: photoSchema },
})
class PathController {
  constructor(
    @Inject(CrudAdapterResolver)
    private readonly resolver: CrudResolverInterface,
  ) {}

  @CrudRead()
  async read(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
    return this.resolver.read(ctx);
  }
}

@CrudController({
  path: 'photo',
  host: 'photos.example.test',
  entity: CRUD_TEST_PHOTO_ENTITY_NAME,
  response: { resource: photoSchema },
})
class HostController {
  constructor(
    @Inject(CrudAdapterResolver)
    private readonly resolver: CrudResolverInterface,
  ) {}

  @CrudRead()
  async read(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
    return this.resolver.read(ctx);
  }
}

@CrudController({
  path: 'photo',
  entity: CRUD_TEST_PHOTO_ENTITY_NAME,
  name: 'Snapshot',
  response: { resource: queryNameSchema },
})
class NamedController {
  @CrudRead()
  read(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
    return { query: ctx.options.route?.query?.name ?? 'none' };
  }
}

@CrudController({
  path: 'photo',
  entity: CRUD_TEST_PHOTO_ENTITY_NAME,
  adapter: CountingAdapter,
  response: { resource: photoSchema },
})
class AdaptedController {
  constructor(
    @Inject(CrudAdapterResolver)
    private readonly resolver: CrudResolverInterface,
  ) {}

  @CrudRead()
  async read(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
    return this.resolver.read(ctx);
  }
}

// The resolver decorates the route's handler: the CQRS resolver registers
// it with the query bus.
@CrudController({
  path: 'photo',
  entity: CRUD_TEST_PHOTO_ENTITY_NAME,
  resolver: CrudCqrsResolver,
  response: { resource: photoSchema },
})
class ResolvedController {
  constructor(
    @Inject(CrudCqrsResolver)
    private readonly resolver: CrudResolverInterface,
  ) {}

  @CrudRead()
  async read(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
    return this.resolver.read(ctx);
  }
}

@CrudController({
  path: 'photo',
  entity: CRUD_TEST_PHOTO_ENTITY_NAME,
  request: { body: photoCreateSchema },
  response: { resource: photoSchema },
})
class RequestController {
  constructor(
    @Inject(CrudAdapterResolver)
    private readonly resolver: CrudResolverInterface,
  ) {}

  @CrudCreate()
  async create(
    @Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>,
    @CrudBody() dto: Partial<PhotoFixture>,
  ) {
    return this.resolver.create(ctx, dto);
  }
}

@CrudController({
  path: 'photo',
  entity: CRUD_TEST_PHOTO_ENTITY_NAME,
  response: { resource: photoNameSchema },
})
class ResponseController {
  constructor(
    @Inject(CrudAdapterResolver)
    private readonly resolver: CrudResolverInterface,
  ) {}

  @CrudRead()
  async read(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
    return this.resolver.read(ctx);
  }
}

describe('@CrudController’s own CRUD controller options (e2e)', () => {
  let app: INestApplication | undefined;
  const http = () => {
    if (!app) throw new Error('no app');
    return supertest(app.getHttpServer());
  };

  afterEach(async () => {
    adapterReads.length = 0;
    await app?.close();
    app = undefined;
  });

  it(
    'serves the controller at its path, reading its entity',
    covers('CRUD-FEAT-033.proposal', async () => {
      app = await createApp(PathController);
      const photo = await seed(app);

      const res = await http().get(`/snapshots/${photo.id}`);

      expect({ status: res.status, id: res.body.id }).toEqual({
        status: 200,
        id: photo.id,
      });
    }),
  );

  it(
    'serves the controller only for its host',
    covers('CRUD-FEAT-033.proposal', async () => {
      app = await createApp(HostController);
      const photo = await seed(app);

      const own = await http()
        .get(`/photo/${photo.id}`)
        .set('Host', 'photos.example.test');
      const other = await http()
        .get(`/photo/${photo.id}`)
        .set('Host', 'elsewhere.example.test');

      expect([own.status, other.status]).toEqual([200, 404]);
    }),
  );

  it(
    'names the route’s query class after its name',
    covers('CRUD-FEAT-033.proposal', async () => {
      app = await createApp(NamedController);

      await http()
        .get('/photo/1')
        .expect(200, { query: 'SnapshotCrudReadQuery' });
    }),
  );

  it(
    'reads through its adapter',
    covers('CRUD-FEAT-033.proposal', async () => {
      app = await createApp(AdaptedController);
      const photo = await seed(app);

      const res = await http().get(`/photo/${photo.id}`);

      expect({ status: res.status, adapterReads }).toEqual({
        status: 200,
        adapterReads: [CRUD_TEST_PHOTO_ENTITY_NAME],
      });
    }),
  );

  it(
    'dispatches through its resolver',
    covers('CRUD-FEAT-033.proposal', async () => {
      app = await createApp(ResolvedController, undefined, [
        CqrsModule.forRoot(),
      ]);
      const photo = await seed(app);

      const res = await http().get(`/photo/${photo.id}`);

      expect({ status: res.status, id: res.body.id }).toEqual({
        status: 200,
        id: photo.id,
      });
    }),
  );

  it(
    'validates a body by its request body schema',
    covers('CRUD-FEAT-033.proposal', async () => {
      app = await createApp(RequestController);

      const refused = await http().post('/photo').send({ views: 'many' });
      const created = await http().post('/photo').send({
        name: 'Dawn',
        description: 'Over the hills',
        filename: 'dawn.jpg',
        isPublished: true,
        views: 0,
      });

      expect([refused.status, created.status]).toEqual([400, 201]);
    }),
  );

  it(
    'shapes a read by its response resource schema',
    covers('CRUD-FEAT-033.proposal', async () => {
      app = await createApp(ResponseController);
      const photo = await seed(app);

      await http()
        .get(`/photo/${photo.id}`)
        .expect(200, { id: photo.id, name: 'Sunset' });
    }),
  );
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
