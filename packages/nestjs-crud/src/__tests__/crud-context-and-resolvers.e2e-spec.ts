import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';
import { z } from 'zod';

import {
  Controller,
  Get,
  Inject,
  type INestApplication,
  type Type,
} from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  type AppContextHost,
  Ctx,
  withNamedComponent,
} from '@concepta/nestjs-core';
import { RepositoryModule } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudController } from '../infrastructure/decorators/controller/crud-controller.decorator.js';
import { CrudCreate } from '../infrastructure/decorators/operations/crud-create.decorator.js';
import { CrudList } from '../infrastructure/decorators/operations/crud-list.decorator.js';
import { CrudRead } from '../infrastructure/decorators/operations/crud-read.decorator.js';
import { CrudCtx } from '../infrastructure/interceptors/crud-context.overlay.js';
import { type CrudContextInterface } from '../infrastructure/interceptors/interfaces/crud-context.interface.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';
import { type CrudRequestPolicyInterface } from '../infrastructure/policies/interfaces/crud-request-policy.interface.js';
import { CrudCqrsResolver } from '../infrastructure/resolvers/crud-cqrs.resolver.js';
import { CrudOperationResolver } from '../infrastructure/resolvers/crud-operation.resolver.js';
import { type CrudResolverInterface } from '../infrastructure/resolvers/interfaces/crud-resolver.interface.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { photoCreateSchema } from '../__fixtures__/photo/schemas/photo-create.schema.fixture.js';
import { photoPaginatedSchema } from '../__fixtures__/photo/schemas/photo-paginated.schema.fixture.js';
import { photoSchema } from '../__fixtures__/photo/schemas/photo.schema.fixture.js';

const createApp = async (options: {
  controllers: Type[];
  requestPolicy?: CrudRequestPolicyInterface;
  cqrs?: boolean;
  ready?: (app: INestApplication) => void;
}) => {
  const [crudController, ...plain] = options.controllers;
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
      ...(options.cqrs ? [CqrsModule.forRoot()] : []),
      CrudModule.forRoot({
        requestPolicy: options.requestPolicy ?? new CrudAllowAllPolicy(),
      }),
      CrudModule.forFeature<PhotoFixture>({
        crud: { controller: { class: crudController } },
      }),
    ],
    controllers: plain,
  }).compile();

  const app = moduleRef.createNestApplication();
  options.ready?.(app);
  await app.init();
  return app;
};

/** What the routes below answer: whether the call has a CRUD context. */
const seenSchema = withNamedComponent(
  z.object({ crud: z.boolean() }),
  'CrudSeen',
);

@CrudController({
  path: 'photo',
  entity: CRUD_TEST_PHOTO_ENTITY_NAME,
  response: { resource: seenSchema },
})
class PhotoController {
  constructor(
    @Inject(CrudOperationResolver)
    private readonly resolver: CrudResolverInterface,
  ) {}

  @CrudList()
  async list(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
    return this.resolver.list(ctx);
  }

  @Get('plain')
  plain(@Ctx() ctx: AppContextHost) {
    return { crud: ctx.supports(CrudCtx) };
  }

  @CrudRead({ path: 'crud/:id' })
  read(@Ctx() ctx: AppContextHost) {
    return { crud: ctx.supports(CrudCtx) };
  }
}

/** A controller with no entity: no `@CrudController`. */
@Controller('no-entity')
class NoEntityController {
  @CrudRead()
  read(@Ctx() ctx: AppContextHost) {
    return { crud: ctx.supports(CrudCtx) };
  }
}

describe('the CRUD context (e2e)', () => {
  let app: INestApplication | undefined;
  const http = () => {
    if (!app) throw new Error('no app');
    return supertest(app.getHttpServer());
  };

  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  describe('a failure while it is built', () => {
    it(
      'that is not an HTTP exception is a 500 CRUD_CONTEXT_ERROR',
      covers('CRUD-INV-010', async () => {
        app = await createApp({
          controllers: [PhotoController],
          // Express reads req.query when the context is built.
          ready: (started) =>
            started
              .getHttpAdapter()
              .getInstance()
              .set('query parser', () => {
                throw new TypeError('the query parser failed');
              }),
        });

        const { status, body } = await http().get('/photo');

        expect({ status, errorCode: body.errorCode }).toEqual({
          status: 500,
          errorCode: 'CRUD_CONTEXT_ERROR',
        });
      }),
    );

    it(
      'that is an HTTP exception passes unchanged',
      covers('CRUD-INV-010', async () => {
        app = await createApp({ controllers: [PhotoController] });

        const { status, body } = await http().get('/photo?filter=name');

        expect({ status, errorCode: body.errorCode }).toEqual({
          status: 400,
          errorCode: 'CRUD_QUERY_VALIDATOR_ERROR',
        });
      }),
    );
  });

  describe('is attached', () => {
    it(
      'to a CRUD operation on a controller with an entity',
      covers('CRUD-INV-011', async () => {
        app = await createApp({ controllers: [PhotoController] });

        await http()
          .get('/photo/crud/00000000-0000-4000-8000-000000000000')
          .expect(200, { crud: true });
      }),
    );

    it(
      'not to a handler with no CRUD operation',
      covers('CRUD-INV-011', async () => {
        app = await createApp({ controllers: [PhotoController] });

        await http().get('/photo/plain').expect(200, { crud: false });
      }),
    );

    it(
      'not to a CRUD operation on a controller with no entity',
      covers('CRUD-INV-011', async () => {
        app = await createApp({
          controllers: [PhotoController, NoEntityController],
        });

        await http().get('/no-entity/1').expect(200, { crud: false });
      }),
    );
  });
});

/**
 * A create route whose handler asks its resolver for a read: the route has
 * a command and no query.
 */
const misroutedController = (resolver: Type<CrudResolverInterface>) => {
  @CrudController({
    path: 'photo',
    entity: CRUD_TEST_PHOTO_ENTITY_NAME,
    resolver,
    response: { resource: photoSchema, paginated: photoPaginatedSchema },
  })
  class MisroutedController {
    constructor(
      @Inject(resolver)
      private readonly crudResolver: CrudResolverInterface,
    ) {}

    @CrudCreate({ request: { body: photoCreateSchema } })
    async create(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
      return this.crudResolver.read(ctx);
    }
  }

  return MisroutedController;
};

describe('a route with no query configured (e2e)', () => {
  let app: INestApplication | undefined;

  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  it.for<{ name: string; resolver: Type<CrudResolverInterface> }>([
    { name: 'the operation resolver', resolver: CrudOperationResolver },
    { name: 'the CQRS resolver', resolver: CrudCqrsResolver },
  ])('fails in $name before the request policy is asked', ({ resolver }, ctx) =>
    covers('CRUD-INV-012', async (_ctx: unknown) => {
      const asked: unknown[] = [];
      app = await createApp({
        controllers: [misroutedController(resolver)],
        requestPolicy: {
          check: async (request) => {
            asked.push(request);
          },
        },
        cqrs: resolver === CrudCqrsResolver,
      });

      const { status } = await supertest(app.getHttpServer())
        .post('/photo')
        .send({ name: 'Sunset', filename: 'sunset.jpg' });

      expect({ status, asked }).toEqual({ status: 500, asked: [] });
    })(ctx),
  );
});
