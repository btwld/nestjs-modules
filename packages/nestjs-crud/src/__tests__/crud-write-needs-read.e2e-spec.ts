import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';
import { type DataSource } from 'typeorm';

import {
  type ExecutionContext,
  type INestApplication,
  Injectable,
  Module,
} from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getDataSourceToken } from '@nestjs/typeorm';

import {
  ActionEnum,
  ActorCtx,
  type AuthorityDecision,
  type AuthorityInterface,
  type AuthorityRequestInterface,
  ContextOverlayInterceptor,
  CoreModule,
  frozenActor,
  Operation,
} from '@bitwild/nestjs-core';
import { RepositoryModule } from '@bitwild/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@bitwild/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudAdapter } from '../infrastructure/adapters/crud.adapter.js';
import { type CrudParamsOptionsInterface } from '../infrastructure/interfaces/crud-params-options.interface.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { photoPaginatedSchema } from '../__fixtures__/photo/schemas/photo-paginated.schema.fixture.js';
import { photoSchema } from '../__fixtures__/photo/schemas/photo.schema.fixture.js';

/** Allows every action but read. */
@Injectable()
class WriteOnlyAuthority implements AuthorityInterface {
  decide(
    _ctx: object,
    { action }: AuthorityRequestInterface,
  ): AuthorityDecision {
    return action === ActionEnum.READ
      ? { effect: 'refuse' }
      : { effect: 'allow' };
  }
}

@Module({ providers: [WriteOnlyAuthority], exports: [WriteOnlyAuthority] })
class WriteOnlyAuthorityModule {}

/** Every call is made by the same role actor. */
class WriterOverlay extends ContextOverlayInterceptor {
  readonly ref = ActorCtx;

  attach(context: ExecutionContext): void {
    this.appContext(context).defineOverlay(
      ActorCtx,
      frozenActor({ kind: 'role', roles: ['writer'] }),
      { immutable: true },
    );
  }
}

const BODY = {
  name: 'Sunset',
  description: 'Over the bay',
  filename: 'sunset.jpg',
  isPublished: true,
  views: 2,
};

const params: CrudParamsOptionsInterface<PhotoFixture> = {
  id: { field: 'id', type: 'string', primary: true },
};

describe('a CRUD write by an actor who may not read', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        CoreModule.forRoot(),
        TypeOrmModule.forRoot(ormConfig),
        RepositoryModule.forRoot({
          imports: [WriteOnlyAuthorityModule],
          adapters: [
            {
              adapter: TypeOrmSqliteRepositoryModule,
              entities: [
                {
                  key: CRUD_TEST_PHOTO_ENTITY_NAME,
                  entity: PhotoFixture,
                  authority: {
                    access: 'governed',
                    authority: WriteOnlyAuthority,
                  },
                },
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
              request: { body: photoSchema.partial(), params },
              response: {
                resource: photoSchema,
                paginated: photoPaginatedSchema,
              },
            },
            operations: [
              { operation: Operation.Update },
              { operation: Operation.Replace },
              { operation: Operation.Delete },
              {
                operation: Operation.Delete,
                methodName: 'deleteReturning',
                path: 'returning/:id',
                response: { returnDeleted: true },
              },
              { operation: Operation.SoftDelete, path: 'soft/:id' },
              {
                operation: Operation.SoftDelete,
                methodName: 'softDeleteReturning',
                path: 'soft-returning/:id',
                response: { returnDeleted: true },
              },
              { operation: Operation.Restore },
              {
                operation: Operation.Restore,
                methodName: 'restoreReturning',
                path: 'restore-returning/:id',
                response: { returnRestored: true },
              },
            ],
          },
        }),
      ],
      providers: [{ provide: APP_INTERCEPTOR, useClass: WriterOverlay }],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
    dataSource = app.get(getDataSourceToken());
  });

  afterEach(() => app.close());

  const seed = async (deleted: boolean) => {
    const photos = dataSource.getRepository(PhotoFixture);
    const photo = await photos.save(photos.create(BODY));
    if (deleted) await photos.softDelete(photo.id);
    return photos.findOneOrFail({ where: { id: photo.id }, withDeleted: true });
  };

  test.for([
    {
      name: 'update',
      deleted: false,
      send: (h: ReturnType<typeof supertest>, id: string) =>
        h.patch(`/photo/${id}`).send({ name: 'Dusk' }),
    },
    {
      name: 'replace',
      deleted: false,
      send: (h: ReturnType<typeof supertest>, id: string) =>
        h.put(`/photo/${id}`).send({ ...BODY, name: 'Dusk' }),
    },
    {
      name: 'delete',
      deleted: false,
      send: (h: ReturnType<typeof supertest>, id: string) =>
        h.delete(`/photo/${id}`),
    },
    {
      name: 'delete with returnDeleted',
      deleted: false,
      send: (h: ReturnType<typeof supertest>, id: string) =>
        h.delete(`/photo/returning/${id}`),
    },
    {
      name: 'softDelete',
      deleted: false,
      send: (h: ReturnType<typeof supertest>, id: string) =>
        h.delete(`/photo/soft/${id}`),
    },
    {
      name: 'softDelete with returnDeleted',
      deleted: false,
      send: (h: ReturnType<typeof supertest>, id: string) =>
        h.delete(`/photo/soft-returning/${id}`),
    },
    {
      name: 'restore',
      deleted: true,
      send: (h: ReturnType<typeof supertest>, id: string) =>
        h.patch(`/photo/restore/${id}`),
    },
    {
      name: 'restore with returnRestored',
      deleted: true,
      send: (h: ReturnType<typeof supertest>, id: string) =>
        h.patch(`/photo/restore-returning/${id}`),
    },
  ])(
    '$name: is refused by the read it makes first, and writes nothing',
    covers('CRUD-INV-029', async ({ deleted, send }) => {
      const before = await seed(deleted);

      const res = await send(supertest(app.getHttpServer()), before.id);

      expect(res.status).toEqual(403);
      expect(res.body.errorCode).toEqual('AUTHORITY_REFUSED_ERROR');
      expect(
        await dataSource
          .getRepository(PhotoFixture)
          .findOne({ where: { id: before.id }, withDeleted: true }),
      ).toEqual(before);
    }),
  );
});
