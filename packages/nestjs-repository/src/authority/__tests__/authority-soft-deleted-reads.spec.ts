import { covers } from '@tsyche/assurance-ledger/covers';

import { Injectable, Module, type PlainLiteralObject } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import { type Actor, ActionEnum, CoreModule } from '@concepta/nestjs-core';

import {
  actorCtx,
  allow,
  AuthorityFixture,
  type AuthorityTableFixture,
} from '../../__fixtures__/memory/authority.fixture.js';
import { type MemoryRepositoryFixture } from '../../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../../__fixtures__/memory/memory-repository.module.fixture.js';
import {
  ORDER_LINE_TOKEN,
  ORDER_TOKEN,
  OrderEntityFixture,
  type OrderFixture,
  OrderLineEntityFixture,
  type OrderLineFixture,
} from '../../__fixtures__/memory/order.fixture.js';
import { RepositoryQueryException } from '../../exceptions/repository-query.exception.js';
import {
  BeforeRead,
  RepoHook,
} from '../../hooks/repository-hook.decorators.js';
import { type RepositoryFindOptions } from '../../repository/interfaces/repository-options.interface.js';
import { type WhereClause } from '../../repository/interfaces/where-clause.interface.js';
import { Where } from '../../repository/where.helpers.js';
import { RepositoryModule } from '../../repository.module.js';
import {
  type RowScopeInterface,
  type RowScopeQueryParams,
  type RowScopeWriteParams,
} from '../../row-scope/interfaces/row-scope.interface.js';
import { getDynamicRepositoryToken } from '../../utils/get-dynamic-repository-token.js';
import { AuthorityRefusedException } from '../exceptions/authority-refused.exception.js';

const READ_SOFT_DELETED = ActionEnum.READ_SOFT_DELETED;
const ALL = [...Object.values(ActionEnum)];
const ADMIN: Actor = { kind: 'role', roles: ['admin'] };
const CLERK: Actor = { kind: 'role', roles: ['clerk'] };

const ORDER: OrderFixture = {
  id: 'order-1',
  tenantId: 'acme',
  description: 'first',
  dateDeleted: null,
};

const LINE: OrderLineFixture = {
  id: 'line-1',
  tenantId: 'acme',
  sku: 'sku-1',
  orderId: ORDER.id,
};

/** Turns every read on to the soft-deleted rows. */
@RepoHook()
class WithDeletedHook {
  @BeforeRead()
  beforeRead(options: RepositoryFindOptions<PlainLiteralObject>) {
    return { ...options, withDeleted: true };
  }
}

/** Scopes nothing, but turns every read on to the soft-deleted rows. */
@Injectable()
class WithDeletedRowScope implements RowScopeInterface {
  scopeQuery<Options extends { where?: WhereClause }>(
    params: RowScopeQueryParams<Options, PlainLiteralObject>,
  ): Options {
    return { ...params.options, withDeleted: true };
  }
  scopeWrite<Value extends PlainLiteralObject>(
    params: RowScopeWriteParams<Value>,
  ): Value {
    return params.value;
  }
}

/** Scopes nothing and changes nothing. */
@Injectable()
class PassThroughRowScope implements RowScopeInterface {
  scopeQuery<Options extends { where?: WhereClause }>(
    params: RowScopeQueryParams<Options, PlainLiteralObject>,
  ): Options {
    return params.options;
  }
  scopeWrite<Value extends PlainLiteralObject>(
    params: RowScopeWriteParams<Value>,
  ): Value {
    return params.value;
  }
}

const RESOLVERS = {
  withDeleted: WithDeletedRowScope,
  passThrough: PassThroughRowScope,
};

/** A read, answering how many rows it found. */
type Read = (
  repository: MemoryRepositoryFixture<PlainLiteralObject>,
  options: RepositoryFindOptions<PlainLiteralObject>,
) => Promise<number>;

const READS: { name: string; read: Read }[] = [
  { name: 'find', read: async (r, o) => (await r.find(o)).length },
  { name: 'findOne', read: async (r, o) => ((await r.findOne(o)) ? 1 : 0) },
  {
    name: 'findAndCount',
    read: async (r, o) => {
      const [rows, total] = await r.findAndCount(o);
      expect(rows).toHaveLength(total);
      return total;
    },
  },
  { name: 'count', read: (r, o) => r.count(o) },
];

describe('authority over reading soft-deleted rows', () => {
  const opened: TestingModule[] = [];
  afterEach(async () => {
    await Promise.all(opened.splice(0).map((m) => m.close()));
  });

  /**
   * Orders and their lines, both governed unless `open`; an admin may do
   * everything. The order is soft-deleted; lines have no delete date.
   */
  async function compile(
    table: AuthorityTableFixture,
    options: {
      hook?: boolean;
      rowScope?: keyof typeof RESOLVERS;
      open?: boolean;
    } = {},
  ) {
    const authority = new AuthorityFixture({
      ...allow('role:admin', ORDER_TOKEN, ALL),
      ...allow('role:admin', ORDER_LINE_TOKEN, ALL),
      ...table,
    });

    @Module({
      providers: [
        { provide: AuthorityFixture, useValue: authority },
        WithDeletedHook,
        WithDeletedRowScope,
        PassThroughRowScope,
      ],
      exports: [
        AuthorityFixture,
        WithDeletedHook,
        WithDeletedRowScope,
        PassThroughRowScope,
      ],
    })
    class DecidersModule {}

    const governed = {
      access: 'governed' as const,
      authority: AuthorityFixture,
    };
    const open = { access: 'open' as const, reason: 'reference data' };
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
                  key: ORDER_TOKEN,
                  entity: OrderEntityFixture,
                  authority: options.open ? open : governed,
                  ...(options.hook ? { hooks: [WithDeletedHook] } : {}),
                  ...(options.rowScope
                    ? {
                        rowScope: {
                          access: 'scoped' as const,
                          resolver: RESOLVERS[options.rowScope],
                        },
                      }
                    : {}),
                },
                // Lines join orders, so they can't sit beside a scoped one
                // without a scope of their own.
                ...(options.rowScope
                  ? []
                  : [
                      {
                        key: ORDER_LINE_TOKEN,
                        entity: OrderLineEntityFixture,
                        authority: governed,
                      },
                    ]),
              ],
            },
          ],
        }),
      ],
    }).compile();
    opened.push(moduleRef);
    await moduleRef.init();

    const orders = moduleRef.get<MemoryRepositoryFixture<PlainLiteralObject>>(
      getDynamicRepositoryToken(ORDER_TOKEN),
    );
    const lines = options.rowScope
      ? undefined
      : moduleRef.get<MemoryRepositoryFixture<PlainLiteralObject>>(
          getDynamicRepositoryToken(ORDER_LINE_TOKEN),
        );
    const admin = { ctx: actorCtx(ADMIN) };
    await orders.softDelete(await orders.create(ORDER, admin), admin);
    await lines?.create(LINE, admin);
    authority.requests.length = 0;

    return { orders, lines, authority };
  }

  async function refusedFor(
    promise: Promise<unknown>,
    action: string,
  ): Promise<void> {
    const error = await promise.catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AuthorityRefusedException);
    expect(
      error instanceof AuthorityRefusedException && error.context.action,
    ).toEqual(action);
  }

  it.for(READS)(
    'should refuse $name with withDeleted to a caller who may only read',
    covers('REPOSITORY-SEC-082', async ({ read }) => {
      const { orders } = await compile(
        allow('role:clerk', ORDER_TOKEN, ['read']),
      );

      await refusedFor(
        read(orders, { withDeleted: true, ctx: actorCtx(CLERK) }),
        READ_SOFT_DELETED,
      );
    }),
  );

  it.for(READS)(
    'should allow $name with withDeleted to a caller who may read soft-deleted rows',
    covers('REPOSITORY-SEC-082', async ({ read }) => {
      const { orders } = await compile(
        allow('role:clerk', ORDER_TOKEN, ['read', READ_SOFT_DELETED]),
      );

      await expect(
        read(orders, { withDeleted: true, ctx: actorCtx(CLERK) }),
      ).resolves.toEqual(1);
    }),
  );

  it.for(READS)(
    'should not ask about soft-deleted rows when $name leaves withDeleted off',
    covers('REPOSITORY-SEC-082', async ({ read }) => {
      const { orders, authority } = await compile(
        allow('role:clerk', ORDER_TOKEN, ['read']),
      );

      await read(orders, { ctx: actorCtx(CLERK) });

      expect(authority.requests.map(({ action }) => action)).toEqual(['read']);
    }),
  );

  it(
    'should return only the columns both actions allow',
    covers('REPOSITORY-SEC-082', async () => {
      const { orders } = await compile({
        [`role:clerk ${ORDER_TOKEN} read`]: {
          effect: 'allow',
          columns: ['id', 'tenantId', 'description'],
        },
        [`role:clerk ${ORDER_TOKEN} ${READ_SOFT_DELETED}`]: {
          effect: 'allow',
          columns: ['id', 'description', 'dateDeleted'],
        },
      });

      await expect(
        orders.find({ withDeleted: true, ctx: actorCtx(CLERK) }),
      ).resolves.toEqual([{ id: ORDER.id, description: ORDER.description }]);
    }),
  );

  it.for([
    {
      name: 'read allows every column',
      read: undefined,
      softDeleted: ['id', 'description'],
    },
    {
      name: 'readSoftDeleted allows every column',
      read: ['id', 'description'],
      softDeleted: undefined,
    },
  ])(
    'should return the columns the other action allows when $name',
    covers('REPOSITORY-SEC-082', async ({ read, softDeleted }) => {
      const { orders } = await compile({
        [`role:clerk ${ORDER_TOKEN} read`]: { effect: 'allow', columns: read },
        [`role:clerk ${ORDER_TOKEN} ${READ_SOFT_DELETED}`]: {
          effect: 'allow',
          columns: softDeleted,
        },
      });

      await expect(
        orders.find({ withDeleted: true, ctx: actorCtx(CLERK) }),
      ).resolves.toEqual([{ id: ORDER.id, description: ORDER.description }]);
    }),
  );

  it.for([
    {
      name: 'selects',
      options: { select: ['description'] },
    },
    {
      name: 'filters on',
      options: { where: Where.eq('description', ORDER.description) },
    },
  ])(
    'should refuse as readSoftDeleted a read that $name a column only read allows',
    covers('REPOSITORY-SEC-082', async ({ options }) => {
      const { orders } = await compile({
        [`role:clerk ${ORDER_TOKEN} read`]: { effect: 'allow' },
        [`role:clerk ${ORDER_TOKEN} ${READ_SOFT_DELETED}`]: {
          effect: 'allow',
          columns: ['id'],
        },
      });

      const error = await orders
        .find({ ...options, withDeleted: true, ctx: actorCtx(CLERK) })
        .catch((e: unknown) => e);

      expect(error).toBeInstanceOf(AuthorityRefusedException);
      expect(
        error instanceof AuthorityRefusedException && error.context,
      ).toEqual(
        expect.objectContaining({
          action: READ_SOFT_DELETED,
          columns: ['description'],
        }),
      );
    }),
  );

  it(
    'should refuse as read a read that selects a column only readSoftDeleted allows',
    covers('REPOSITORY-SEC-082', async () => {
      const { orders } = await compile({
        [`role:clerk ${ORDER_TOKEN} read`]: {
          effect: 'allow',
          columns: ['id'],
        },
        [`role:clerk ${ORDER_TOKEN} ${READ_SOFT_DELETED}`]: { effect: 'allow' },
      });

      const error = await orders
        .find({
          select: ['description'],
          withDeleted: true,
          ctx: actorCtx(CLERK),
        })
        .catch((e: unknown) => e);

      expect(
        error instanceof AuthorityRefusedException && error.context,
      ).toEqual(
        expect.objectContaining({ action: 'read', columns: ['description'] }),
      );
    }),
  );

  it.for(READS)(
    'should decide a joined relation for soft-deleted rows on $name',
    covers('REPOSITORY-SEC-082', async ({ read }) => {
      const { lines } = await compile({
        ...allow('role:clerk', ORDER_LINE_TOKEN, ['read', READ_SOFT_DELETED]),
        ...allow('role:clerk', ORDER_TOKEN, ['read']),
      });
      expect(lines).toBeDefined();
      if (!lines) return;

      await refusedFor(
        read(lines, {
          join: [{ relation: 'order' }],
          withDeleted: true,
          ctx: actorCtx(CLERK),
        }),
        READ_SOFT_DELETED,
      );
    }),
  );

  it(
    'should refuse as readSoftDeleted a filter on a joined column only read allows',
    covers('REPOSITORY-SEC-082', async () => {
      const { lines } = await compile({
        ...allow('role:clerk', ORDER_LINE_TOKEN, ['read', READ_SOFT_DELETED]),
        [`role:clerk ${ORDER_TOKEN} read`]: { effect: 'allow' },
        [`role:clerk ${ORDER_TOKEN} ${READ_SOFT_DELETED}`]: {
          effect: 'allow',
          columns: ['id'],
        },
      });
      expect(lines).toBeDefined();
      if (!lines) return;

      const error = await lines
        .find({
          join: [{ relation: 'order' }],
          where: Where.rel('order', Where.eq('description', ORDER.description)),
          withDeleted: true,
          ctx: actorCtx(CLERK),
        })
        .catch((e: unknown) => e);

      expect(
        error instanceof AuthorityRefusedException && error.context,
      ).toEqual(
        expect.objectContaining({
          action: READ_SOFT_DELETED,
          columns: ['order.description'],
        }),
      );
    }),
  );

  it(
    'should return only the columns both actions allow when a hook turns the read on to soft-deleted rows',
    covers('REPOSITORY-SEC-082', async () => {
      const { orders } = await compile(
        {
          [`role:clerk ${ORDER_TOKEN} read`]: {
            effect: 'allow',
            columns: ['id', 'tenantId', 'description'],
          },
          [`role:clerk ${ORDER_TOKEN} ${READ_SOFT_DELETED}`]: {
            effect: 'allow',
            columns: ['id', 'description', 'dateDeleted'],
          },
        },
        { hook: true },
      );

      await expect(orders.find({ ctx: actorCtx(CLERK) })).resolves.toEqual([
        { id: ORDER.id, description: ORDER.description },
      ]);
    }),
  );

  it.for(READS)(
    'should decide $name a hook turns on to soft-deleted rows',
    covers('REPOSITORY-SEC-082', async ({ read }) => {
      const { orders } = await compile(
        allow('role:clerk', ORDER_TOKEN, ['read']),
        { hook: true },
      );

      await refusedFor(
        read(orders, { ctx: actorCtx(CLERK) }),
        READ_SOFT_DELETED,
      );
    }),
  );

  it.for(READS)(
    'should refuse a row scope resolver that turns $name on to soft-deleted rows',
    covers('REPOSITORY-SEC-082', async ({ read }) => {
      const { orders } = await compile(
        allow('role:clerk', ORDER_TOKEN, ['read', READ_SOFT_DELETED]),
        { rowScope: 'withDeleted' },
      );

      const error = await read(orders, { ctx: actorCtx(CLERK) }).catch(
        (e: unknown) => e,
      );

      expect(error).toBeInstanceOf(RepositoryQueryException);
      expect(error).toHaveProperty(
        'message',
        `The row scope resolver of ${ORDER_TOKEN} turned a read on to soft-deleted rows`,
      );
    }),
  );

  it.for(READS)(
    'should allow $name through a row scope resolver that keeps soft-deleted rows out',
    covers('REPOSITORY-SEC-082', async ({ read }) => {
      const { orders } = await compile(
        allow('role:clerk', ORDER_TOKEN, ['read', READ_SOFT_DELETED]),
        { rowScope: 'passThrough' },
      );

      await expect(read(orders, { ctx: actorCtx(CLERK) })).resolves.toEqual(0);
    }),
  );

  it.for(READS)(
    'should let a row scope resolver turn $name on to soft-deleted rows of an entity no authority governs',
    covers('REPOSITORY-SEC-082', async ({ read }) => {
      const { orders } = await compile(
        {},
        { rowScope: 'withDeleted', open: true },
      );

      await expect(read(orders, { ctx: actorCtx(CLERK) })).resolves.toEqual(1);
    }),
  );
});
