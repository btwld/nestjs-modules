import supertest from 'supertest';

import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  Inject,
  type INestApplication,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Ctx, Operation, RuntimeException } from '@concepta/nestjs-core';
import { RepositoryModule } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudAdapter } from '../infrastructure/adapters/crud.adapter.js';
import { CrudController } from '../infrastructure/decorators/controller/crud-controller.decorator.js';
import { CrudList } from '../infrastructure/decorators/operations/crud-list.decorator.js';
import { CrudCtx } from '../infrastructure/interceptors/crud-context.overlay.js';
import { type CrudContextInterface } from '../infrastructure/interceptors/interfaces/crud-context.interface.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';
import { CrudOperationResolver } from '../infrastructure/resolvers/crud-operation.resolver.js';
import { type CrudResolverInterface } from '../infrastructure/resolvers/interfaces/crud-resolver.interface.js';
import { getDynamicAdapterToken } from '../infrastructure/utils/crud-infra.utils.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { photoPaginatedSchema } from '../__fixtures__/photo/schemas/photo-paginated.schema.fixture.js';
import { photoSchema } from '../__fixtures__/photo/schemas/photo.schema.fixture.js';

/**
 * Simulates an app filter that breaks the convention: it sends the
 * exception's context, which is for logs only. The worst case, to show that
 * even then nothing names the entity's class.
 */
@Catch(RuntimeException)
class SendEverythingFilter implements ExceptionFilter {
  catch(exception: RuntimeException, host: ArgumentsHost) {
    host.switchToHttp().getResponse().status(exception.getStatus()).json({
      message: exception.message,
      safeMessage: exception.safeMessage,
      context: exception.context,
    });
  }
}

/** A list run through the built-in query handler. */
@CrudController({
  path: 'photo',
  entity: CRUD_TEST_PHOTO_ENTITY_NAME,
  adapter: CrudAdapter,
  response: { resource: photoSchema, paginated: photoPaginatedSchema },
})
class HandlerController {
  constructor(
    @Inject(CrudOperationResolver)
    private readonly resolver: CrudResolverInterface,
  ) {}

  @CrudList()
  list(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
    return this.resolver.list(ctx);
  }
}

describe('a query error a handler wraps', () => {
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
            controller: { class: HandlerController },
            operations: [{ operation: Operation.List }],
          },
        }),
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalFilters(new SendEverythingFilter());
    await app.init();

    const adapter: CrudAdapter<PhotoFixture> = app.get(
      getDynamicAdapterToken(CRUD_TEST_PHOTO_ENTITY_NAME),
      { strict: false },
    );
    vi.spyOn(adapter, 'list').mockRejectedValue(new Error('boom'));
  });

  afterEach(() => app.close());

  it('names the entity key, never the class, and has a generic safe message', async () => {
    expect(CRUD_TEST_PHOTO_ENTITY_NAME).not.toEqual(PhotoFixture.name);

    const res = await supertest(app.getHttpServer()).get('/photo');

    expect(res.status).toEqual(500);
    expect(res.body.message).toEqual(
      "Error while trying to query the 'Photo' entity",
    );
    expect(res.body.safeMessage).toEqual('Internal Server Error');
    expect(res.body.context.entityKey).toEqual(CRUD_TEST_PHOTO_ENTITY_NAME);
    expect(JSON.stringify(res.body)).not.toContain(PhotoFixture.name);
  });
});
