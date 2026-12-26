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
} from '@concepta/nestjs-core';
import { RepositoryModule } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudAdapter } from '../infrastructure/adapters/crud.adapter.js';
import { type CrudParamsOptionsInterface } from '../infrastructure/interfaces/crud-params-options.interface.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { photoPaginatedSchema } from '../__fixtures__/photo/schemas/photo-paginated.schema.fixture.js';
import { photoSchema } from '../__fixtures__/photo/schemas/photo.schema.fixture.js';

const AUDITOR = 'auditor';

/** Allows every action, but reading soft-deleted rows only to auditors. */
@Injectable()
class LiveRowsAuthority implements AuthorityInterface {
  decide(
    _ctx: object,
    { action, actor }: AuthorityRequestInterface,
  ): AuthorityDecision {
    const auditor = actor.kind === 'role' && actor.roles.includes(AUDITOR);
    return action === ActionEnum.READ_SOFT_DELETED && !auditor
      ? { effect: 'refuse' }
      : { effect: 'allow' };
  }
}

@Module({ providers: [LiveRowsAuthority], exports: [LiveRowsAuthority] })
class LiveRowsAuthorityModule {}

/** Every call is made by a clerk, or by an auditor when `x-auditor` is set. */
class ClerkOverlay extends ContextOverlayInterceptor {
  readonly ref = ActorCtx;

  attach(context: ExecutionContext): void {
    const auditor =
      context.switchToHttp().getRequest<{ headers: Record<string, unknown> }>()
        .headers['x-auditor'] !== undefined;
    this.appContext(context).defineOverlay(
      ActorCtx,
      frozenActor({ kind: 'role', roles: [auditor ? AUDITOR : 'clerk'] }),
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

describe('a CRUD request by an actor who may not read soft-deleted rows', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        CoreModule.forRoot(),
        TypeOrmModule.forRoot(ormConfig),
        RepositoryModule.forRoot({
          imports: [LiveRowsAuthorityModule],
          adapters: [
            {
              adapter: TypeOrmSqliteRepositoryModule,
              entities: [
                {
                  key: CRUD_TEST_PHOTO_ENTITY_NAME,
                  entity: PhotoFixture,
                  authority: {
                    access: 'governed',
                    authority: LiveRowsAuthority,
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
              { operation: Operation.List },
              { operation: Operation.Read },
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
      providers: [{ provide: APP_INTERCEPTOR, useClass: ClerkOverlay }],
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

  const stored = (id: string) =>
    dataSource
      .getRepository(PhotoFixture)
      .findOne({ where: { id }, withDeleted: true });

  test.for([
    {
      name: 'restore',
      send: (h: ReturnType<typeof supertest>, id: string) =>
        h.patch(`/photo/restore/${id}`),
    },
    {
      name: 'restore with returnRestored',
      send: (h: ReturnType<typeof supertest>, id: string) =>
        h.patch(`/photo/restore-returning/${id}`),
    },
  ])(
    '$name: is refused by the soft-deleted read it makes first, and writes nothing',
    covers('CRUD-INV-029', async ({ send }) => {
      const before = await seed(true);

      const res = await send(supertest(app.getHttpServer()), before.id);

      expect(res.status).toEqual(403);
      expect(res.body.errorCode).toEqual('AUTHORITY_REFUSED_ERROR');
      expect(await stored(before.id)).toEqual(before);
    }),
  );

  it(
    'softDelete with returnDeleted: is refused by the soft-deleted read it makes first, and writes nothing',
    covers('CRUD-INV-029', async () => {
      const before = await seed(false);

      const res = await supertest(app.getHttpServer()).delete(
        `/photo/soft-returning/${before.id}`,
      );

      expect(res.status).toEqual(403);
      expect(res.body.errorCode).toEqual('AUTHORITY_REFUSED_ERROR');
      expect(await stored(before.id)).toEqual(before);
    }),
  );

  it(
    'softDelete without returnDeleted: reads no soft-deleted row, so is allowed',
    covers('CRUD-INV-029', async () => {
      const before = await seed(false);

      const res = await supertest(app.getHttpServer()).delete(
        `/photo/soft/${before.id}`,
      );

      expect(res.status).toEqual(204);
      expect(await stored(before.id)).toEqual({
        ...before,
        deletedAt: expect.any(Date),
      });
    }),
  );

  test.for([
    { name: 'a read', path: (id: string) => `/photo/${id}?includeDeleted=1` },
    { name: 'a list', path: () => '/photo?includeDeleted=1' },
  ])(
    '$name with includeDeleted=1 is refused',
    covers('REPOSITORY-SEC-082', async ({ path }) => {
      const before = await seed(true);

      const res = await supertest(app.getHttpServer()).get(path(before.id));

      expect(res.status).toEqual(403);
      expect(res.body.errorCode).toEqual('AUTHORITY_REFUSED_ERROR');
    }),
  );

  it(
    'softDelete with returnDeleted: an actor who may read soft-deleted rows gets a row already deleted back, unchanged',
    covers('CRUD-INV-029', async () => {
      const before = await seed(true);

      const res = await supertest(app.getHttpServer())
        .delete(`/photo/soft-returning/${before.id}`)
        .set('x-auditor', '1');

      expect(res.status).toEqual(200);
      expect(res.body.id).toEqual(before.id);
      expect(await stored(before.id)).toEqual(before);
    }),
  );
});
