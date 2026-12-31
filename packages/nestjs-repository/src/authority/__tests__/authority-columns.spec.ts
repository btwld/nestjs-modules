import { covers } from '@tsyche/assurance-ledger/covers';

import { Module, type PlainLiteralObject, type Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import {
  type Actor,
  ActorCtx,
  AppContextHost,
  type AuthorityDecision,
  CoreModule,
} from '@bitwild/nestjs-core';

import {
  actorCtx,
  allow,
  AuthorityFixture,
  type AuthorityTableFixture,
} from '../../__fixtures__/memory/authority.fixture.js';
import { type MemoryRepositoryFixture } from '../../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../../__fixtures__/memory/memory-repository.module.fixture.js';
import { JoinableTenantRowScopeFixture } from '../../__fixtures__/memory/order-row-scope.fixture.js';
import {
  ORDER_TOKEN,
  OrderEntityFixture,
  type OrderFixture,
  VERSIONED_ORDER_TOKEN,
  VersionedOrderEntityFixture,
  type VersionedOrderFixture,
} from '../../__fixtures__/memory/order.fixture.js';
import { sentBody } from '../../__fixtures__/message-sending-filter.fixture.js';
import { DeleteDateWriteException } from '../../exceptions/delete-date-write.exception.js';
import { RepositoryQueryException } from '../../exceptions/repository-query.exception.js';
import { UnknownColumnException } from '../../exceptions/unknown-column.exception.js';
import {
  BeforeCreate,
  BeforeRead,
  BeforeUpdate,
  RepoHook,
} from '../../hooks/repository-hook.decorators.js';
import { type RepositoryProviderOptions } from '../../interfaces/repository-provider-options.interface.js';
import { SortOrder } from '../../repository/repository.types.js';
import { Where } from '../../repository/where.helpers.js';
import { RepositoryModule } from '../../repository.module.js';
import { RowScopeCtx } from '../../row-scope/interfaces/row-scope-context.interface.js';
import { getDynamicRepositoryToken } from '../../utils/get-dynamic-repository-token.js';
import { AuthorityRefusedException } from '../exceptions/authority-refused.exception.js';

const ALL = ['create', 'read', 'update', 'delete'];

const ADMIN: Actor = { kind: 'role', roles: ['admin'] };
const CLERK: Actor = { kind: 'role', roles: ['clerk'] };

const ORDER: OrderFixture = {
  id: 'order-1',
  tenantId: 'acme',
  description: 'first',
  dateDeleted: null,
};

/** Filters every read by a column, as a hook may. */
@RepoHook()
class FiltersByTenantHook {
  @BeforeRead()
  beforeRead(options: PlainLiteralObject) {
    return { ...options, where: Where.eq('tenantId', ORDER.tenantId) };
  }
}

/** Sets a column on every create, as a hook may. */
@RepoHook()
class DescribesOrderHook {
  @BeforeCreate()
  beforeCreate(order: PlainLiteralObject) {
    return { ...order, description: 'set by a hook' };
  }
}

/** Called each time `PassesUpdatesHook` runs. */
const updateHookRan = vi.fn();

/** Runs on every update, changing nothing. */
@RepoHook()
class PassesUpdatesHook {
  @BeforeUpdate()
  beforeUpdate(data: PlainLiteralObject) {
    updateHookRan();
    return data;
  }
}

/** `actorKey` may take `action` on orders, on `columns` only. */
function only(
  actorKey: string,
  action: string,
  columns: string[],
): AuthorityTableFixture {
  const decision: AuthorityDecision = { effect: 'allow', columns };
  return { [`${actorKey} ${ORDER_TOKEN} ${action}`]: decision };
}

/** A ctx carrying the actor and, for a scoped entity, the tenant. */
function ctxOf(actor: Actor, tenantId?: string): AppContextHost {
  if (tenantId === undefined) return actorCtx(actor);
  const ctx = new AppContextHost();
  ctx.defineOverlay(RowScopeCtx, { tenantId }, { immutable: true });
  ctx.defineOverlay(ActorCtx, actor, { immutable: true });
  return ctx;
}

async function ordersWith(
  table: AuthorityTableFixture,
  options: {
    scoped?: boolean;
    hooks?: Type[];
    /** Handed the authority, to read the requests it is asked. */
    watch?: (authority: AuthorityFixture) => void;
  } = {},
): Promise<MemoryRepositoryFixture<OrderFixture>> {
  const authority = new AuthorityFixture({
    ...allow('role:admin', ORDER_TOKEN, ALL),
    ...table,
  });
  options.watch?.(authority);

  @Module({
    providers: [
      { provide: AuthorityFixture, useValue: authority },
      JoinableTenantRowScopeFixture,
      ...(options.hooks ?? []),
    ],
    exports: [
      AuthorityFixture,
      JoinableTenantRowScopeFixture,
      ...(options.hooks ?? []),
    ],
  })
  class DecidersModule {}

  const entity: RepositoryProviderOptions = {
    key: ORDER_TOKEN,
    entity: OrderEntityFixture,
    authority: { access: 'governed', authority: AuthorityFixture },
    ...(options.hooks ? { hooks: options.hooks } : {}),
    ...(options.scoped
      ? {
          rowScope: {
            access: 'scoped',
            resolver: JoinableTenantRowScopeFixture,
          },
        }
      : {}),
  };

  const moduleRef = await Test.createTestingModule({
    imports: [
      CoreModule.forRoot({}),
      RepositoryModule.forRoot({
        imports: [DecidersModule],
        adapters: [
          { adapter: MemoryRepositoryModuleFixture, entities: [entity] },
        ],
      }),
    ],
  }).compile();
  await moduleRef.init();

  const orders = moduleRef.get<MemoryRepositoryFixture<OrderFixture>>(
    getDynamicRepositoryToken(ORDER_TOKEN),
  );
  await orders.create(ORDER, { ctx: ctxOf(ADMIN, 'acme') });
  orders.queries.length = 0;
  return orders;
}

async function refusal(promise: Promise<unknown>): Promise<unknown> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(AuthorityRefusedException);
  expect(
    error instanceof AuthorityRefusedException && error.context.refusal,
  ).toEqual('authority');
  return error;
}

describe('authority over columns', () => {
  describe('reads', () => {
    const READS = only('role:clerk', 'read', ['id', 'description']);

    it(
      'should read only the readable columns when the caller selects none',
      covers(
        ['REPOSITORY-SEC-021', 'REPOSITORY-OPT-004', 'REPOSITORY-OPT-005'],
        async () => {
          const orders = await ordersWith(READS);

          await expect(orders.find({ ctx: ctxOf(CLERK) })).resolves.toEqual([
            { id: ORDER.id, description: ORDER.description },
          ]);
          expect(orders.queries.map(({ select }) => select)).toEqual([
            ['id', 'description'],
          ]);
        },
      ),
    );

    it(
      'should read every column when the actor may read them all',
      covers(
        ['REPOSITORY-SEC-021', 'REPOSITORY-OPT-004', 'REPOSITORY-OPT-005'],
        async () => {
          const orders = await ordersWith(
            allow('role:clerk', ORDER_TOKEN, ['read']),
          );

          await expect(orders.find({ ctx: ctxOf(CLERK) })).resolves.toEqual([
            ORDER,
          ]);
          expect(orders.queries.map(({ select }) => select)).toEqual([
            undefined,
          ]);
        },
      ),
    );

    it('should read every column when the actor may read each one by name', async () => {
      const orders = await ordersWith(
        only('role:clerk', 'read', [
          'id',
          'tenantId',
          'description',
          'dateDeleted',
        ]),
      );

      await expect(orders.find({ ctx: ctxOf(CLERK) })).resolves.toEqual([
        ORDER,
      ]);
      expect(orders.queries.map(({ select }) => select)).toEqual([undefined]);
    });

    it(
      'should read an empty select as no select, which every adapter reads as all',
      covers('REPOSITORY-SEC-021', async () => {
        const orders = await ordersWith(READS);

        await expect(
          orders.find({ select: [], ctx: ctxOf(CLERK) }),
        ).resolves.toEqual([{ id: ORDER.id, description: ORDER.description }]);
        expect(orders.queries.map(({ select }) => select)).toEqual([
          ['id', 'description'],
        ]);
      }),
    );

    it(
      'should refuse a read when the actor may read no column',
      covers('REPOSITORY-SEC-021', async () => {
        const orders = await ordersWith(only('role:clerk', 'read', []));

        await refusal(orders.find({ ctx: ctxOf(CLERK) }));
        await refusal(orders.find({ select: [], ctx: ctxOf(CLERK) }));
        expect(orders.queries).toEqual([]);
      }),
    );

    describe('within', () => {
      it(
        'should read the columns within it the actor may read, leaving out the rest',
        covers(['REPOSITORY-SEC-022', 'REPOSITORY-FEAT-031'], async () => {
          const orders = await ordersWith(READS);

          await expect(
            orders.find({
              within: ['id', 'tenantId', 'description'],
              ctx: ctxOf(CLERK),
            }),
          ).resolves.toEqual([
            { id: ORDER.id, description: ORDER.description },
          ]);
          expect(orders.queries).toEqual([
            expect.objectContaining({ select: ['id', 'description'] }),
          ]);
          expect(orders.queries[0]).not.toHaveProperty('within');
        }),
      );

      it.for<{ name: string; ctx: AppContextHost; select: string[] }>([
        {
          name: 'an actor who may read all',
          ctx: ctxOf(ADMIN),
          select: ['id', 'tenantId'],
        },
        {
          name: 'an actor limited to some',
          ctx: ctxOf(CLERK),
          select: ['id'],
        },
      ])(
        'should hold an empty select to the columns within it, for $name',
        covers('REPOSITORY-FEAT-031', async ({ ctx, select }) => {
          const orders = await ordersWith(READS);

          await orders.find({ select: [], within: ['id', 'tenantId'], ctx });

          expect(orders.queries.map((query) => query.select)).toEqual([select]);
        }),
      );

      it(
        'should read only the columns within it when the actor may read all',
        covers('REPOSITORY-OPT-004', async () => {
          const orders = await ordersWith({});

          await expect(
            orders.findOne({
              where: Where.eq('id', ORDER.id),
              within: ['id', 'description'],
              ctx: ctxOf(ADMIN),
            }),
          ).resolves.toEqual({ id: ORDER.id, description: ORDER.description });
        }),
      );

      it(
        'should hand on no select when it names every column the actor may read',
        covers('REPOSITORY-SEC-022', async () => {
          const orders = await ordersWith({});

          await expect(
            orders.find({
              within: ['id', 'tenantId', 'description', 'dateDeleted'],
              ctx: ctxOf(ADMIN),
            }),
          ).resolves.toEqual([ORDER]);
          expect(orders.queries.map(({ select }) => select)).toEqual([
            undefined,
          ]);
          expect(orders.queries[0]).not.toHaveProperty('within');
        }),
      );

      it.for<{ name: string; options: PlainLiteralObject }>([
        { name: 'nothing', options: {} },
        {
          name: 'within',
          options: { within: ['id', 'tenantId', 'description'] },
        },
      ])(
        'should hand the row scope resolver a read naming $name already narrowed',
        covers(
          ['REPOSITORY-SEC-021', 'REPOSITORY-SEC-022'],
          async ({ options }) => {
            const orders = await ordersWith(READS, { scoped: true });
            const scopeQuery = vi.spyOn(
              JoinableTenantRowScopeFixture.prototype,
              'scopeQuery',
            );

            try {
              await orders.find({ ...options, ctx: ctxOf(CLERK, 'acme') });

              const handed = scopeQuery.mock.calls.map(
                ([params]) => params.options,
              );
              expect(handed).toEqual([
                expect.objectContaining({ select: ['id', 'description'] }),
              ]);
              expect(handed[0]).not.toHaveProperty('within');
            } finally {
              scopeQuery.mockRestore();
            }
          },
        ),
      );

      it('should leave it out of a read that selects, which stays strict', async () => {
        const orders = await ordersWith(READS);

        await refusal(
          orders.find({
            select: ['tenantId'],
            within: ['id', 'tenantId'],
            ctx: ctxOf(CLERK),
          }),
        );
      });

      it(
        'should refuse a read when the actor may read no column within it',
        covers('REPOSITORY-SEC-022', async () => {
          const orders = await ordersWith(READS);

          await refusal(
            orders.find({ within: ['tenantId'], ctx: ctxOf(CLERK) }),
          );
          expect(orders.queries).toEqual([]);
        }),
      );

      it(
        'should refuse one naming no column of the entity',
        covers('REPOSITORY-SEC-022', async () => {
          const orders = await ordersWith({});
          // The types allow only columns; a caller building names at runtime
          // can still send another.
          const options = { ctx: ctxOf(ADMIN) };
          Reflect.set(options, 'within', ['id', 'nope']);

          await expect(orders.find(options)).rejects.toThrow(
            UnknownColumnException,
          );
        }),
      );

      it(
        'should refuse an empty one, rather than read every column',
        covers('REPOSITORY-SEC-022', async () => {
          const orders = await ordersWith({});

          const error = await orders
            .find({ within: [], ctx: ctxOf(ADMIN) })
            .catch((caught: unknown) => caught);

          expect(error).toBeInstanceOf(RepositoryQueryException);
          if (error instanceof RepositoryQueryException) {
            expect(sentBody(error)).toEqual({
              statusCode: 500,
              message:
                'Cannot read orders within no column: `within` names none',
            });
            expect(error.context).toEqual({
              entityKey: ORDER_TOKEN,
              entityName: 'Order',
            });
          }
          expect(orders.queries).toEqual([]);
        }),
      );

      it(
        'should refuse an empty one from an actor limited to some columns',
        covers('REPOSITORY-SEC-022', async () => {
          const orders = await ordersWith(READS);

          await refusal(orders.find({ within: [], ctx: ctxOf(CLERK) }));
          expect(orders.queries).toEqual([]);
        }),
      );
    });

    it('should read the readable columns a caller selects', async () => {
      const orders = await ordersWith(READS);

      await expect(
        orders.findOne({ select: ['description'], ctx: ctxOf(CLERK) }),
      ).resolves.toEqual({ description: ORDER.description });
    });

    it.for<{
      name: string;
      run: (
        orders: MemoryRepositoryFixture<OrderFixture>,
        ctx: PlainLiteralObject,
      ) => Promise<unknown>;
    }>([
      {
        name: 'selecting',
        run: (o, ctx) => o.find({ select: ['id', 'tenantId'], ctx }),
      },
      {
        name: 'filtering on',
        run: (o, ctx) => o.find({ where: Where.eq('tenantId', 'acme'), ctx }),
      },
      {
        name: 'filtering deep inside a compound on',
        run: (o, ctx) =>
          o.findOne({
            where: Where.or(
              Where.eq('id', ORDER.id),
              Where.and(
                Where.eq('description', 'x'),
                Where.eq('tenantId', 'a'),
              ),
            ),
            ctx,
          }),
      },
      {
        name: 'sorting on',
        run: (o, ctx) =>
          o.findAndCount({
            order: [{ field: 'tenantId', order: SortOrder.ASC }],
            ctx,
          }),
      },
      {
        name: 'counting by',
        run: (o, ctx) => o.count({ where: Where.eq('tenantId', 'acme'), ctx }),
      },
    ])(
      'should refuse $name a column the actor may not read',
      covers('REPOSITORY-SEC-020', async ({ run }) => {
        const orders = await ordersWith(READS);

        const error = await refusal(run(orders, ctxOf(CLERK)));

        expect(error).toMatchObject({
          context: { action: 'read', columns: ['tenantId'] },
        });
        expect(orders.queries).toEqual([]);
      }),
    );

    it.each<{
      name: string;
      options: (column: string) => PlainLiteralObject;
    }>([
      {
        name: 'selecting',
        options: (column) => {
          // The types allow only columns; a caller building names at
          // runtime can still send another.
          const options = {};
          Reflect.set(options, 'select', ['id', column]);
          return options;
        },
      },
      {
        name: 'filtering on',
        options: (column) => ({ where: Where.eq(column, 'x') }),
      },
      {
        name: 'sorting on',
        options: (column) => {
          const options = {};
          Reflect.set(options, 'order', [{ field: column, order: 'ASC' }]);
          return options;
        },
      },
    ])(
      'should refuse $name a column that does not exist as it refuses a hidden one',
      async ({ options }) => {
        const orders = await ordersWith(READS);

        const hidden = await refusal(
          orders.find({ ...options('tenantId'), ctx: ctxOf(CLERK) }),
        );
        const unknown = await refusal(
          orders.find({ ...options('nope'), ctx: ctxOf(CLERK) }),
        );

        expect(unknown).toMatchObject({
          message: hidden instanceof Error ? hidden.message : undefined,
          httpStatus: 403,
          context: { refusal: 'authority', columns: ['nope'] },
        });
        expect(orders.queries).toEqual([]);
      },
    );

    it(
      'should not count the columns row scope adds against the caller',
      covers('REPOSITORY-SEC-023', async () => {
        const orders = await ordersWith(READS, { scoped: true });

        await expect(
          orders.find({ ctx: ctxOf(CLERK, 'acme') }),
        ).resolves.toEqual([{ id: ORDER.id, description: ORDER.description }]);
      }),
    );

    it(
      'should count a column a hook filters by against the caller',
      covers('REPOSITORY-SEC-023', async () => {
        const orders = await ordersWith(READS, {
          hooks: [FiltersByTenantHook],
        });

        const error = await refusal(orders.find({ ctx: ctxOf(CLERK) }));

        expect(error).toMatchObject({
          context: { action: 'read', columns: ['tenantId'] },
        });
        expect(orders.queries).toEqual([]);
      }),
    );
  });

  describe('writes', () => {
    it(
      'should count a column a hook sets against the caller',
      covers('REPOSITORY-SEC-023', async () => {
        const orders = await ordersWith(
          only('role:clerk', 'create', ['tenantId']),
          { hooks: [DescribesOrderHook] },
        );
        const before = [...orders.stored];

        const error = await refusal(
          orders.create(
            { id: 'order-2', tenantId: 'acme' },
            { ctx: ctxOf(CLERK) },
          ),
        );

        expect(error).toMatchObject({
          context: { action: 'create', columns: ['description'] },
        });
        expect(orders.stored).toEqual(before);
      }),
    );

    it(
      'should write the writable columns, and the primary key',
      covers('REPOSITORY-SEC-024', async () => {
        const orders = await ordersWith({
          ...only('role:clerk', 'create', ['tenantId', 'description']),
          ...allow('role:clerk', ORDER_TOKEN, ['read']),
        });

        await expect(
          orders.create(
            { id: 'order-2', tenantId: 'acme', description: 'second' },
            { ctx: ctxOf(CLERK) },
          ),
        ).resolves.toEqual({
          id: 'order-2',
          tenantId: 'acme',
          description: 'second',
          dateDeleted: null,
        });
      }),
    );

    it(
      'should refuse a create writing a column the actor may not write',
      covers('REPOSITORY-SEC-024', async () => {
        const orders = await ordersWith(
          only('role:clerk', 'create', ['tenantId', 'description']),
        );

        const error = await refusal(
          orders.createMany(
            [
              { id: 'order-2', tenantId: 'acme', description: 'second' },
              { id: 'order-3', description: 'third', dateDeleted: null },
            ],
            { ctx: ctxOf(CLERK) },
          ),
        );

        expect(error).toMatchObject({
          context: { action: 'create', columns: ['dateDeleted'] },
        });
        expect(orders.stored).toEqual([ORDER]);
      }),
    );

    it(
      'should refuse an update writing a column the actor may not write',
      covers('REPOSITORY-SEC-024', async () => {
        const orders = await ordersWith(
          only('role:clerk', 'update', ['description']),
        );

        await refusal(
          orders.update(ORDER, { tenantId: 'globex' }, { ctx: ctxOf(CLERK) }),
        );
        expect(orders.stored).toEqual([ORDER]);
      }),
    );

    it.for<{
      name: string;
      write: (
        orders: MemoryRepositoryFixture<OrderFixture>,
        ctx: AppContextHost,
      ) => Promise<unknown>;
      actions: string[];
    }>([
      {
        name: 'an update',
        actions: ['update'],
        write: (orders, ctx) =>
          orders.update(ORDER, { dateDeleted: new Date() }, { ctx }),
      },
      {
        name: 'an upsert',
        actions: ['create', 'update'],
        write: (orders, ctx) =>
          orders.upsert({ ...ORDER, dateDeleted: new Date() }, { ctx }),
      },
      {
        name: 'a create',
        actions: ['create'],
        write: (orders, ctx) =>
          orders.create(
            { id: 'order-2', tenantId: 'acme', dateDeleted: new Date() },
            { ctx },
          ),
      },
      {
        name: 'a batch create, on any of its rows',
        actions: ['create'],
        write: (orders, ctx) =>
          orders.createMany(
            [
              { id: 'order-2', tenantId: 'acme' },
              { id: 'order-3', tenantId: 'acme', dateDeleted: new Date() },
            ],
            { ctx },
          ),
      },
      {
        name: 'a replace',
        actions: ['update'],
        write: (orders, ctx) =>
          orders.replace(ORDER, { ...ORDER, dateDeleted: new Date() }, { ctx }),
      },
    ])(
      'should refuse $name setting the delete date, even for an actor who may soft delete',
      covers('REPOSITORY-SEC-080', async ({ write, actions }) => {
        const orders = await ordersWith(
          allow('role:clerk', ORDER_TOKEN, [...actions, 'softDelete']),
        );

        const error = await write(orders, ctxOf(CLERK)).catch(
          (caught: unknown) => caught,
        );

        expect(error).toBeInstanceOf(DeleteDateWriteException);
        expect(orders.stored).toEqual([ORDER]);
      }),
    );

    it(
      'should refuse a delete date as data, before the columns the actor may write',
      covers('REPOSITORY-SEC-080', async () => {
        const orders = await ordersWith(
          only('role:clerk', 'update', ['description']),
        );

        const error = await orders
          .update(ORDER, { dateDeleted: new Date() }, { ctx: ctxOf(CLERK) })
          .catch((caught: unknown) => caught);

        expect(error).toBeInstanceOf(DeleteDateWriteException);
        expect(orders.stored).toEqual([ORDER]);
      }),
    );

    it('should update the writable columns', async () => {
      const orders = await ordersWith({
        ...only('role:clerk', 'update', ['description']),
        ...allow('role:clerk', ORDER_TOKEN, ['read']),
      });

      await expect(
        orders.update(ORDER, { description: 'changed' }, { ctx: ctxOf(CLERK) }),
      ).resolves.toEqual({ ...ORDER, description: 'changed' });
    });

    it(
      'should refuse a replace when any column is not writable, since it erases what it omits',
      covers('REPOSITORY-SEC-024', async () => {
        const orders = await ordersWith(
          only('role:clerk', 'update', ['tenantId', 'description']),
        );

        const error = await refusal(
          orders.replace(
            ORDER,
            { id: ORDER.id, tenantId: 'acme', description: 'changed' },
            { ctx: ctxOf(CLERK) },
          ),
        );
        expect(error).toMatchObject({ context: { columns: ['dateDeleted'] } });
        expect(orders.stored).toEqual([ORDER]);
      }),
    );

    it('should refuse a replace when a scope column is not writable, though row scope sets it', async () => {
      const orders = await ordersWith(
        {
          ...only('role:clerk', 'update', ['description', 'dateDeleted']),
          ...allow('role:clerk', ORDER_TOKEN, ['read']),
        },
        { scoped: true },
      );

      await refusal(
        orders.replace(
          ORDER,
          { ...ORDER, description: 'changed' },
          { ctx: ctxOf(CLERK, 'acme') },
        ),
      );
      expect(orders.stored).toEqual([ORDER]);
    });

    it(
      'should replace when every column but the primary key is writable',
      covers('REPOSITORY-SEC-024', async () => {
        const orders = await ordersWith({
          ...only('role:clerk', 'update', [
            'tenantId',
            'description',
            'dateDeleted',
          ]),
          ...allow('role:clerk', ORDER_TOKEN, ['read']),
        });

        await expect(
          orders.replace(
            ORDER,
            { ...ORDER, description: 'changed' },
            { ctx: ctxOf(CLERK) },
          ),
        ).resolves.toEqual({ ...ORDER, description: 'changed' });
      }),
    );

    it(
      'should hold an upsert to the columns both create and update allow',
      covers('REPOSITORY-SEC-024', async () => {
        const orders = await ordersWith({
          ...only('role:clerk', 'create', ['tenantId', 'description']),
          ...only('role:clerk', 'update', ['description', 'dateDeleted']),
        });

        const error = await refusal(
          orders.upsert(
            { id: ORDER.id, tenantId: 'acme', description: 'changed' },
            { ctx: ctxOf(CLERK) },
          ),
        );

        expect(error).toMatchObject({ context: { columns: ['tenantId'] } });
        expect(orders.stored).toEqual([ORDER]);
      }),
    );

    it(
      'should not count the columns row scope stamps against the caller',
      covers('REPOSITORY-SEC-023', async () => {
        const orders = await ordersWith(
          {
            ...only('role:clerk', 'create', ['description']),
            ...allow('role:clerk', ORDER_TOKEN, ['read']),
          },
          { scoped: true },
        );

        await expect(
          orders.create(
            { id: 'order-2', description: 'second' },
            { ctx: ctxOf(CLERK, 'acme') },
          ),
        ).resolves.toEqual({
          id: 'order-2',
          tenantId: 'acme',
          description: 'second',
          dateDeleted: null,
        });
      }),
    );
  });

  describe('the columns a write reads from the row it is given', () => {
    const VERSIONED: VersionedOrderFixture = { ...ORDER, version: 1 };

    async function versionedWith(
      table: AuthorityTableFixture,
    ): Promise<MemoryRepositoryFixture<VersionedOrderFixture>> {
      const authority = new AuthorityFixture({
        [`role:admin ${VERSIONED_ORDER_TOKEN} create`]: { effect: 'allow' },
        [`role:admin ${VERSIONED_ORDER_TOKEN} read`]: { effect: 'allow' },
        ...table,
      });

      @Module({
        providers: [
          { provide: AuthorityFixture, useValue: authority },
          PassesUpdatesHook,
        ],
        exports: [AuthorityFixture, PassesUpdatesHook],
      })
      class DecidersModule {}

      const moduleRef = await Test.createTestingModule({
        imports: [
          CoreModule.forRoot({}),
          RepositoryModule.forRoot({
            imports: [DecidersModule],
            adapters: [
              {
                adapter: MemoryRepositoryModuleFixture,
                entities: [
                  {
                    key: VERSIONED_ORDER_TOKEN,
                    entity: VersionedOrderEntityFixture,
                    hooks: [PassesUpdatesHook],
                    authority: {
                      access: 'governed',
                      authority: AuthorityFixture,
                    },
                  },
                ],
              },
            ],
          }),
        ],
      }).compile();
      await moduleRef.init();

      const orders = moduleRef.get<
        MemoryRepositoryFixture<VersionedOrderFixture>
      >(getDynamicRepositoryToken(VERSIONED_ORDER_TOKEN));
      await orders.create(VERSIONED, { ctx: ctxOf(ADMIN) });
      return orders;
    }

    /** `role:clerk` may take `actions` on versioned orders, and read `read`. */
    function clerk(actions: string[], read: string[]): AuthorityTableFixture {
      return {
        ...Object.fromEntries(
          actions.map((action) => [
            `role:clerk ${VERSIONED_ORDER_TOKEN} ${action}`,
            { effect: 'allow' },
          ]),
        ),
        [`role:clerk ${VERSIONED_ORDER_TOKEN} read`]: {
          effect: 'allow',
          columns: read,
        },
      };
    }

    /** The row as an actor who may not read `hidden` reads it. */
    function readWithout(
      hidden: 'version' | 'dateDeleted',
    ): VersionedOrderFixture {
      const { id, tenantId, description } = VERSIONED;
      return hidden === 'version'
        ? { id, tenantId, description, dateDeleted: null }
        : { id, tenantId, description, version: 1 };
    }

    const READ_ALL_BUT = (hidden: string) =>
      ['id', 'tenantId', 'description', 'dateDeleted', 'version'].filter(
        (column) => column !== hidden,
      );

    type Write = (
      orders: MemoryRepositoryFixture<VersionedOrderFixture>,
      row: VersionedOrderFixture,
    ) => Promise<unknown>;

    const WRITES: [string, string[], 'version' | 'dateDeleted', Write][] = [
      [
        'an update needing the version',
        ['update'],
        'version',
        (orders, row) =>
          orders.update(row, { description: 'x' }, { ctx: ctxOf(CLERK) }),
      ],
      [
        'a replace needing the version',
        ['update'],
        'version',
        (orders, row) =>
          orders.replace(
            row,
            { ...row, description: 'x' },
            { ctx: ctxOf(CLERK) },
          ),
      ],
      [
        'an update needing the delete date',
        ['update'],
        'dateDeleted',
        (orders, row) =>
          orders.update(row, { description: 'x' }, { ctx: ctxOf(CLERK) }),
      ],
      [
        'a replace needing the delete date',
        ['update'],
        'dateDeleted',
        (orders, row) =>
          orders.replace(
            row,
            { ...row, description: 'x' },
            { ctx: ctxOf(CLERK) },
          ),
      ],
      [
        'a soft delete needing the delete date',
        ['softDelete'],
        'dateDeleted',
        (orders, row) => orders.softDelete(row, { ctx: ctxOf(CLERK) }),
      ],
      [
        'a soft delete stating a version needing the version',
        ['softDelete'],
        'version',
        (orders, row) =>
          orders.softDelete(row, { expectedVersion: 1, ctx: ctxOf(CLERK) }),
      ],
      [
        'a delete stating a version needing the version',
        ['delete'],
        'version',
        (orders, row) =>
          orders.delete(row, { expectedVersion: 1, ctx: ctxOf(CLERK) }),
      ],
      [
        'a restore stating a version needing the version',
        ['restore'],
        'version',
        (orders, row) =>
          orders.restore(row, { expectedVersion: 1, ctx: ctxOf(CLERK) }),
      ],
    ];

    it.for(WRITES)(
      'should refuse %s, read without it, before writing',
      covers('REPOSITORY-SEC-025', async ([, actions, hidden, write]) => {
        const orders = await versionedWith(
          clerk(actions, READ_ALL_BUT(hidden)),
        );

        const error = await refusal(write(orders, readWithout(hidden)));

        expect(error).toMatchObject({
          context: { action: 'read', columns: [hidden] },
        });
        expect(orders.stored).toEqual([VERSIONED]);
      }),
    );

    it.each(WRITES)(
      'should allow %s, given a row that holds it',
      async (_name, actions, hidden, write) => {
        const orders = await versionedWith(
          clerk(actions, READ_ALL_BUT(hidden)),
        );

        await expect(write(orders, VERSIONED)).resolves.toBeDefined();
      },
    );

    it(
      'should refuse before any hook or read runs',
      covers(['REPOSITORY-SEC-025', 'REPOSITORY-SEC-017'], async () => {
        const orders = await versionedWith(
          clerk(['update'], READ_ALL_BUT('version')),
        );
        orders.queries.length = 0;
        updateHookRan.mockClear();

        await refusal(
          orders.update(
            { ...readWithout('version'), id: 'missing' },
            { description: 'x' },
            { ctx: ctxOf(CLERK) },
          ),
        );
        expect(orders.queries).toEqual([]);
        expect(updateHookRan).not.toHaveBeenCalled();

        // The same update, given the version, does run the hook.
        await orders.update(
          VERSIONED,
          { description: 'x' },
          { ctx: ctxOf(CLERK) },
        );
        expect(updateHookRan).toHaveBeenCalledTimes(1);
      }),
    );

    it.each<[string, string[], Write]>([
      [
        'a delete',
        ['delete'],
        (orders, row) => orders.delete(row, { ctx: ctxOf(CLERK) }),
      ],
      [
        'a restore',
        ['restore'],
        (orders, row) => orders.restore(row, { ctx: ctxOf(CLERK) }),
      ],
    ])(
      'should allow %s stating no version, read without it',
      async (_name, actions, write) => {
        const orders = await versionedWith(clerk(actions, []));

        await expect(
          write(orders, readWithout('version')),
        ).resolves.toBeDefined();
      },
    );
  });

  describe('write results', () => {
    it(
      'should return the readable columns and the primary key',
      covers('REPOSITORY-SEC-026', async () => {
        const orders = await ordersWith({
          ...allow('role:clerk', ORDER_TOKEN, ['update']),
          ...only('role:clerk', 'read', ['description']),
        });

        await expect(
          orders.update(
            ORDER,
            { description: 'changed' },
            { ctx: ctxOf(CLERK) },
          ),
        ).resolves.toEqual({ id: ORDER.id, description: 'changed' });
        expect(orders.stored).toEqual([{ ...ORDER, description: 'changed' }]);
      }),
    );

    it.for<{
      name: string;
      actions: string[];
      write: (
        orders: MemoryRepositoryFixture<OrderFixture>,
        ctx: AppContextHost,
      ) => Promise<unknown>;
      result: unknown;
    }>([
      {
        name: 'an upsert',
        actions: ['create', 'update'],
        write: (orders, ctx) =>
          orders.upsert({ ...ORDER, description: 'changed' }, { ctx }),
        result: { id: ORDER.id, description: 'changed' },
      },
      {
        name: 'a replace',
        actions: ['update'],
        write: (orders, ctx) =>
          orders.replace(ORDER, { ...ORDER, description: 'changed' }, { ctx }),
        result: { id: ORDER.id, description: 'changed' },
      },
      {
        name: 'a soft delete',
        actions: ['softDelete'],
        write: (orders, ctx) => orders.softDelete(ORDER, { ctx }),
        result: { id: ORDER.id, description: ORDER.description },
      },
      {
        name: 'a restore',
        actions: ['softDelete', 'restore'],
        write: async (orders, ctx) => {
          await orders.softDelete(ORDER, { ctx });
          const [deleted] = orders.stored;
          return orders.restore(deleted, { ctx });
        },
        result: { id: ORDER.id, description: ORDER.description },
      },
      {
        name: 'a batch delete',
        actions: ['delete'],
        write: (orders, ctx) => orders.deleteMany([ORDER], { ctx }),
        result: [{ id: ORDER.id, description: ORDER.description }],
      },
    ])(
      'should return the readable columns and the primary key from $name',
      covers('REPOSITORY-SEC-026', async ({ actions, write, result }) => {
        const orders = await ordersWith({
          ...allow('role:clerk', ORDER_TOKEN, actions),
          ...only('role:clerk', 'read', ['description']),
        });

        await expect(write(orders, ctxOf(CLERK))).resolves.toEqual(result);
      }),
    );

    it(
      'should return only the primary key to an actor who may not read',
      covers('REPOSITORY-SEC-026', async () => {
        const orders = await ordersWith(
          allow('role:clerk', ORDER_TOKEN, ['create', 'delete']),
        );

        await expect(
          orders.create(
            { id: 'order-2', tenantId: 'acme', description: 'second' },
            { ctx: ctxOf(CLERK) },
          ),
        ).resolves.toEqual({ id: 'order-2' });
        await expect(
          orders.delete(ORDER, { ctx: ctxOf(CLERK) }),
        ).resolves.toEqual({ id: ORDER.id });
      }),
    );

    it(
      'should return every row of a batch the same way',
      covers('REPOSITORY-SEC-026', async () => {
        const orders = await ordersWith({
          ...allow('role:clerk', ORDER_TOKEN, ['create']),
          ...only('role:clerk', 'read', ['tenantId']),
        });

        await expect(
          orders.createMany(
            [
              { id: 'order-2', tenantId: 'acme', description: 'second' },
              { id: 'order-3', tenantId: 'acme', description: 'third' },
            ],
            { ctx: ctxOf(CLERK) },
          ),
        ).resolves.toEqual([
          { id: 'order-2', tenantId: 'acme' },
          { id: 'order-3', tenantId: 'acme' },
        ]);
      }),
    );
  });

  // A column left out pending a decision names its gate in the refusal; a
  // column left out for good names none.
  describe('pending columns', () => {
    const PENDING: AuthorityTableFixture = {
      [`role:clerk ${ORDER_TOKEN} read`]: {
        effect: 'allow',
        columns: ['id'],
        gates: { tenantId: 'DEC-1' },
      },
      [`role:clerk ${ORDER_TOKEN} create`]: {
        effect: 'allow',
        columns: ['id', 'tenantId'],
        gates: { description: 'DEC-2' },
      },
    };
    const gatesOf = (error: unknown) =>
      error instanceof AuthorityRefusedException
        ? error.context.gates
        : undefined;

    it('should name the gate of a pending column a read is refused for', async () => {
      const orders = await ordersWith(PENDING);

      const error = await refusal(
        orders.find({
          where: Where.and(
            Where.eq('tenantId', 'acme'),
            Where.eq('description', 'first'),
          ),
          ctx: ctxOf(CLERK),
        }),
      );

      expect(error).toMatchObject({
        context: { columns: ['tenantId', 'description'] },
      });
      expect(gatesOf(error)).toEqual({ tenantId: 'DEC-1' });
    });

    it('should name the gate of a pending column a write is refused for', async () => {
      const orders = await ordersWith(PENDING);

      const error = await refusal(
        orders.create(
          { id: 'order-2', description: 'second', dateDeleted: null },
          { ctx: ctxOf(CLERK) },
        ),
      );

      expect(error).toMatchObject({
        context: { action: 'create', columns: ['description', 'dateDeleted'] },
      });
      expect(gatesOf(error)).toEqual({ description: 'DEC-2' });
    });

    it('should name no gates when every refused column is final', async () => {
      const orders = await ordersWith(PENDING);

      const error = await refusal(
        orders.create(
          { id: 'order-2', dateDeleted: null },
          { ctx: ctxOf(CLERK) },
        ),
      );

      expect(error).toBeInstanceOf(AuthorityRefusedException);
      expect(gatesOf(error)).toBeUndefined();
    });
  });

  // A write naming its domain operation is decided as that action too, so
  // the authority sees `void`, not only `update`, and both must allow it.
  describe('a write naming its domain operation', () => {
    const VOIDS: AuthorityTableFixture = {
      ...allow('role:clerk', ORDER_TOKEN, ['read', 'update']),
      [`role:supervisor ${ORDER_TOKEN} void`]: {
        effect: 'allow',
        columns: ['description'],
      },
      ...allow('role:supervisor', ORDER_TOKEN, ['read', 'update']),
    };
    const SUPERVISOR: Actor = { kind: 'role', roles: ['supervisor'] };

    it(
      'should refuse it when the authority refuses the operation, its own action allowed',
      covers(['REPOSITORY-SEC-019', 'REPOSITORY-FEAT-034'], async () => {
        const orders = await ordersWith(VOIDS);

        const error = await refusal(
          orders.update(
            ORDER,
            { description: 'void' },
            { ctx: ctxOf(CLERK), action: 'void' },
          ),
        );

        expect(error).toMatchObject({ context: { action: 'void' } });
        expect(orders.stored).toEqual([ORDER]);
      }),
    );

    it(
      'should let it through when both allow it',
      covers('REPOSITORY-FEAT-034', async () => {
        const orders = await ordersWith(VOIDS);

        await orders.update(
          ORDER,
          { description: 'void' },
          { ctx: ctxOf(SUPERVISOR), action: 'void' },
        );

        expect(orders.stored).toEqual([{ ...ORDER, description: 'void' }]);
      }),
    );

    it('should hold the write to the columns the operation allows', async () => {
      const orders = await ordersWith(VOIDS);

      const error = await refusal(
        orders.update(
          ORDER,
          { tenantId: 'other' },
          { ctx: ctxOf(SUPERVISOR), action: 'void' },
        ),
      );

      expect(error).toMatchObject({
        context: { action: 'void', columns: ['tenantId'] },
      });
      expect(orders.stored).toEqual([ORDER]);
    });

    it('should decide a create and a delete as their operation too', async () => {
      const orders = await ordersWith({
        ...allow('role:clerk', ORDER_TOKEN, ['create', 'delete']),
      });

      await expect(
        refusal(
          orders.create(
            { id: 'order-2', tenantId: 'acme' },
            { ctx: ctxOf(CLERK), action: 'open' },
          ),
        ),
      ).resolves.toMatchObject({ context: { action: 'open' } });
      await expect(
        refusal(orders.delete(ORDER, { ctx: ctxOf(CLERK), action: 'retire' })),
      ).resolves.toMatchObject({ context: { action: 'retire' } });
      expect(orders.stored).toEqual([ORDER]);
    });

    it('should decide an operation named as the write’s own action once', async () => {
      const watched: AuthorityFixture[] = [];
      const orders = await ordersWith(VOIDS, {
        watch: (authority) => watched.push(authority),
      });
      const [authority] = watched;
      if (!authority) throw new Error('no authority');
      authority.requests.length = 0;

      await orders.update(
        ORDER,
        { description: 'edited' },
        { ctx: ctxOf(CLERK), action: 'update' },
      );

      expect(authority.requests.map(({ action }) => action)).toEqual([
        'update',
        'read',
      ]);
    });

    // Only writes take an operation: a read handed one decides it not.
    it('should leave a read decided by read alone, whatever its options hold', async () => {
      const orders = await ordersWith(VOIDS);
      const options: PlainLiteralObject = { ctx: ctxOf(CLERK), action: 'void' };

      await expect(orders.find(options)).resolves.toEqual([ORDER]);
    });

    it(
      'should leave a write naming none decided by its own action alone',
      covers('REPOSITORY-OPT-008', async () => {
        const orders = await ordersWith(VOIDS);

        await orders.update(
          ORDER,
          { description: 'edited' },
          { ctx: ctxOf(CLERK) },
        );

        expect(orders.stored).toEqual([{ ...ORDER, description: 'edited' }]);
      }),
    );
  });
});
