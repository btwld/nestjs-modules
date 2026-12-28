import { covers } from '@tsyche/assurance-ledger/covers';

import {
  HttpStatus,
  Module,
  type PlainLiteralObject,
  type Type,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';

import {
  AppContextHost,
  CoreModule,
  RuntimeException,
} from '@concepta/nestjs-core';

import {
  WIDGET_TOKEN,
  WidgetEntityFixture,
  type WidgetFixture,
} from '../../__fixtures__/memory/activity.fixture.js';
import { type MemoryRepositoryFixture } from '../../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../../__fixtures__/memory/memory-repository.module.fixture.js';
import { HalfTenantOrderLineEntityFixture } from '../../__fixtures__/memory/order-line-join.fixture.js';
import { OrderLineRowScopeFixture } from '../../__fixtures__/memory/order-line-row-scope.fixture.js';
import {
  JoinableTenantRowScopeFixture,
  OrderRowScopeFixture,
} from '../../__fixtures__/memory/order-row-scope.fixture.js';
import {
  ORDER_LINE_TOKEN,
  ORDER_TOKEN,
  OrderEntityFixture,
  OrderLineEntityFixture,
  VERSIONED_ORDER_TOKEN,
  VersionedOrderEntityFixture,
  type VersionedOrderFixture,
} from '../../__fixtures__/memory/order.fixture.js';
import { RecordingRepositoryFixture } from '../../__fixtures__/relation/recording-repository.fixture.js';
import {
  DurableDriverFixture,
  DurableMemoryRepositoryModuleFixture,
} from '../../durable/__fixtures__/durable.fixture.js';
import { DurableMessagingModule } from '../../durable/durable-messaging.module.js';
import {
  BeforeDeleteMany,
  RepoHook,
} from '../../hooks/repository-hook.decorators.js';
import { type RepositoryProviderOptions } from '../../interfaces/repository-provider-options.interface.js';
import { RepositoryModule } from '../../repository.module.js';
import { RowScopeCtx } from '../../row-scope/interfaces/row-scope-context.interface.js';
import { type RowScopeRepository } from '../../row-scope/interfaces/row-scope.interface.js';
import { RowScopeBase } from '../../row-scope/row-scope-base.js';
import { RowScopeOperation } from '../../row-scope/row-scope.types.js';
import { TransactionFactoryRegistry } from '../../transaction/transaction-factory-registry.js';
import { TransactionManager } from '../../transaction/transaction-manager.js';
import { getDynamicRepositoryToken } from '../../utils/get-dynamic-repository-token.js';
import { OrderBy } from '../order-by.helpers.js';
import { bindRepository } from '../repository-adapter.js';
import { SortOrder } from '../repository.types.js';
import { Where } from '../where.helpers.js';

/** The errorCode a call is refused with. */
const refusalOf = (call: () => unknown): Promise<unknown> =>
  Promise.resolve()
    .then(call)
    .then(
      () => 'not refused',
      (error: unknown) =>
        typeof error === 'object' && error !== null && 'errorCode' in error
          ? error.errorCode
          : `no errorCode: ${String(error)}`,
    );

// A value a caller hands over untyped, as runtime values may be.
const untyped = (json: string) => JSON.parse(json);

/** An employee repository bound as `forRoot` binds one: no deciders. */
const employees = () => {
  const repository = new RecordingRepositoryFixture('employees');
  bindRepository(repository, {});
  return repository;
};

const ctxFor = (tenantId: string): AppContextHost => {
  const ctx = new AppContextHost();
  ctx.defineOverlay(RowScopeCtx, { tenantId }, { immutable: true });
  return ctx;
};

/** Hands on one more row than a deleteMany names. */
@RepoHook()
class AddsRowHook {
  @BeforeDeleteMany() beforeDeleteMany(
    entities: WidgetFixture[],
  ): WidgetFixture[] {
    return [...entities, { id: 'w-other', name: 'other', dateDeleted: null }];
  }
}

@Module({
  imports: [RepositoryModule.forFeature([ORDER_TOKEN, ORDER_LINE_TOKEN])],
  providers: [
    JoinableTenantRowScopeFixture,
    OrderRowScopeFixture,
    OrderLineRowScopeFixture,
  ],
  exports: [
    JoinableTenantRowScopeFixture,
    OrderRowScopeFixture,
    OrderLineRowScopeFixture,
  ],
})
class JoinResolverModule {}

/** A memory repository booted with the entities given, its key's. */
const booted = async <Entity extends PlainLiteralObject>(
  key: string,
  entities: RepositoryProviderOptions[],
  providers: Type[] = [],
) => {
  const moduleRef = await Test.createTestingModule({
    imports: [
      CoreModule.forRoot(),
      RepositoryModule.forRoot({
        // The row scopes' resolvers, for the boots that scope orders.
        imports: entities.some(({ rowScope }) => rowScope !== undefined)
          ? [JoinResolverModule]
          : [],
        adapters: [{ adapter: MemoryRepositoryModuleFixture, entities }],
      }),
    ],
    providers,
  }).compile();
  await moduleRef.init();
  const repository: MemoryRepositoryFixture<Entity> = moduleRef.get(
    getDynamicRepositoryToken(key),
  );
  return { moduleRef, repository };
};

/** Runs a call on a booted repository, then closes its module. */
const onBooted = async <Entity extends PlainLiteralObject>(
  key: string,
  entities: RepositoryProviderOptions[],
  call: (repository: MemoryRepositoryFixture<Entity>) => Promise<unknown>,
  providers: Type[] = [],
) => {
  const { moduleRef, repository } = await booted<Entity>(
    key,
    entities,
    providers,
  );
  try {
    return await call(repository);
  } finally {
    await moduleRef.close();
  }
};

const scopedOrders: RepositoryProviderOptions = {
  key: ORDER_TOKEN,
  entity: OrderEntityFixture,
  rowScope: { access: 'scoped', resolver: JoinableTenantRowScopeFixture },
};

/** A tenant-scoped row scope over a repository holding one acme row. */
class TenantRowScope extends RowScopeBase<{ tenantId: string }> {}

const rowScopeRepository = (): RowScopeRepository => ({
  entityKey: 'orders',
  metadata: {
    name: 'Order',
    columns: [
      { name: 'id', isPrimary: true },
      { name: 'tenantId', isPrimary: false },
    ],
  },
  findOne: async () => null,
});

const write = (
  resolver: RowScopeBase<{ tenantId: string }>,
  params: {
    operation: Parameters<RowScopeBase['scopeWrite']>[0]['operation'];
    value: PlainLiteralObject;
    target?: PlainLiteralObject;
  },
) =>
  resolver.scopeWrite({
    repository: rowScopeRepository(),
    scope: { tenantId: 'acme' },
    ctx: undefined,
    target: undefined,
    ...params,
  });

interface Row {
  name: string;
  code: string;
  call: () => unknown;
}

const ROWS: Row[] = [
  // Read and query refusals.
  {
    name: 'a join on an unknown relation',
    code: 'REPOSITORY_QUERY_ERROR',
    call: () => employees().find({ join: [{ relation: 'manager' }] }),
  },
  {
    name: 'a join that could reach rows outside the scope',
    code: 'REPOSITORY_QUERY_ERROR',
    call: () =>
      onBooted(
        ORDER_LINE_TOKEN,
        [
          scopedOrders,
          {
            key: ORDER_LINE_TOKEN,
            entity: HalfTenantOrderLineEntityFixture,
            rowScope: {
              access: 'scoped',
              resolver: JoinableTenantRowScopeFixture,
            },
          },
        ],
        (lines) =>
          lines.find({ join: [{ relation: 'order' }], ctx: ctxFor('acme') }),
      ),
  },
  {
    name: 'a join into row-scoped rows',
    code: 'REPOSITORY_QUERY_ERROR',
    call: () =>
      onBooted(
        ORDER_LINE_TOKEN,
        [
          {
            key: ORDER_TOKEN,
            entity: OrderEntityFixture,
            rowScope: { access: 'scoped', resolver: OrderRowScopeFixture },
          },
          {
            key: ORDER_LINE_TOKEN,
            entity: OrderLineEntityFixture,
            rowScope: { access: 'scoped', resolver: OrderLineRowScopeFixture },
          },
        ],
        (lines) =>
          lines.find({ join: [{ relation: 'order' }], ctx: ctxFor('acme') }),
      ),
  },
  {
    name: 'a filter on a relation the read does not join',
    code: 'REPOSITORY_QUERY_ERROR',
    call: () =>
      employees().find({
        where: Where.rel('department', Where.eq('title', 'x')),
      }),
  },
  {
    name: 'a sort through a to-many relation',
    code: 'REPOSITORY_QUERY_ERROR',
    call: () =>
      employees().find({
        join: [{ relation: 'reports' }],
        order: [{ field: 'name', order: SortOrder.ASC, relation: 'reports' }],
      }),
  },
  {
    name: 'a sort direction other than ASC or DESC',
    code: 'REPOSITORY_QUERY_ERROR',
    call: () =>
      employees().find(untyped('{"order":[{"field":"name","order":"UP"}]}')),
  },
  {
    name: 'a filter past the branch limit',
    code: 'REPOSITORY_QUERY_ERROR',
    call: () =>
      employees().find({
        where: Where.or(
          ...Array.from({ length: 51 }, (_, i) => Where.eq('name', `n${i}`)),
        ),
      }),
  },
  {
    name: 'Where.and() with no condition',
    code: 'REPOSITORY_QUERY_ERROR',
    call: () => Where.and(),
  },
  {
    name: 'Where.relDot() on a path that is not relation.field',
    code: 'REPOSITORY_QUERY_ERROR',
    call: () => Where.relDot('a.b.c', Where.eq('c', 1)),
  },
  {
    name: 'OrderBy.relDot() on a path that is not relation.field',
    code: 'REPOSITORY_QUERY_ERROR',
    call: () => OrderBy.relDot('a.b.c', { field: 'c', order: SortOrder.ASC }),
  },
  // Write-side refusals.
  {
    name: 'a soft delete of an entity with no soft-delete column',
    code: 'REPOSITORY_WRITE_REFUSED_ERROR',
    call: () => employees().softDelete(untyped('{"id":"e-1","name":"a"}')),
  },
  {
    name: 'a write naming a row that holds no primary key',
    code: 'REPOSITORY_WRITE_REFUSED_ERROR',
    call: () => employees().delete(untyped('{"name":"a"}')),
  },
  {
    name: 'a write naming a row that holds no delete date',
    code: 'REPOSITORY_WRITE_REFUSED_ERROR',
    call: () =>
      onBooted<WidgetFixture>(
        WIDGET_TOKEN,
        [{ key: WIDGET_TOKEN, entity: WidgetEntityFixture }],
        async (widgets) => {
          await widgets.create({ id: 'w-1', name: 'a' });
          return widgets.softDelete(untyped('{"id":"w-1","name":"a"}'));
        },
      ),
  },
  {
    name: 'a write whose hooks change how many rows it names',
    code: 'REPOSITORY_WRITE_REFUSED_ERROR',
    call: () =>
      onBooted<WidgetFixture>(
        WIDGET_TOKEN,
        [
          {
            key: WIDGET_TOKEN,
            entity: WidgetEntityFixture,
            hooks: [AddsRowHook],
          },
        ],
        async (widgets) => {
          const named = await widgets.create({ id: 'w-1', name: 'a' });
          return widgets.deleteMany([named]);
        },
        [AddsRowHook],
      ),
  },
  {
    name: 'an expected version on an entity with no version column',
    code: 'REPOSITORY_WRITE_REFUSED_ERROR',
    call: () =>
      employees().update(
        untyped('{"id":"e-1","name":"a"}'),
        { name: 'b' },
        { expectedVersion: 1 },
      ),
  },
  {
    name: 'a guarded write naming a row that holds no version',
    code: 'REPOSITORY_WRITE_REFUSED_ERROR',
    call: () =>
      onBooted<VersionedOrderFixture>(
        VERSIONED_ORDER_TOKEN,
        [{ key: VERSIONED_ORDER_TOKEN, entity: VersionedOrderEntityFixture }],
        (orders) =>
          orders.update(
            untyped(
              '{"id":"o-1","tenantId":"acme","description":"a","dateDeleted":null}',
            ),
            { description: 'b' },
            { expectedVersion: 1 },
          ),
      ),
  },
  // Row-scope refusals.
  {
    name: 'a read with no scope value on the request context',
    code: 'AUTHORITY_REFUSED_ERROR',
    call: () =>
      new TenantRowScope({ scope: ['tenantId'] }).scopeQuery({
        operation: RowScopeOperation.FIND,
        options: {},
        repository: rowScopeRepository(),
        scope: undefined,
        ctx: undefined,
      }),
  },
  {
    name: 'an upsert with an incomplete key',
    code: 'REPOSITORY_WRITE_REFUSED_ERROR',
    call: () =>
      write(new TenantRowScope({ scope: ['tenantId'] }), {
        operation: RowScopeOperation.UPSERT,
        value: { tenantId: 'acme' },
      }),
  },
  {
    name: 'a write with an unusable key',
    code: 'REPOSITORY_WRITE_REFUSED_ERROR',
    call: () =>
      write(new TenantRowScope({ scope: ['tenantId'] }), {
        operation: RowScopeOperation.UPDATE,
        value: {},
        target: { id: { nested: true }, tenantId: 'acme' },
      }),
  },
  {
    name: 'a write under a row scope with no scope columns',
    code: 'AUTHORITY_REFUSED_ERROR',
    call: () =>
      write(new TenantRowScope({ scope: [] }), {
        operation: RowScopeOperation.CREATE,
        value: { id: 'o-1' },
      }),
  },
  {
    name: 'a write of a row scoped elsewhere',
    code: 'AUTHORITY_REFUSED_ERROR',
    call: () =>
      write(new TenantRowScope({ scope: ['tenantId'] }), {
        operation: RowScopeOperation.CREATE,
        value: { id: 'o-1', tenantId: 'other' },
      }),
  },
  {
    name: 'a write naming no row by its key',
    code: 'ENTITY_NOT_FOUND_ERROR',
    call: () =>
      write(new TenantRowScope({ scope: ['tenantId'] }), {
        operation: RowScopeOperation.DELETE,
        value: { tenantId: 'acme' },
      }),
  },
  {
    name: 'a write naming a row its scope does not hold',
    code: 'ENTITY_NOT_FOUND_ERROR',
    call: () =>
      write(new TenantRowScope({ scope: ['tenantId'] }), {
        operation: RowScopeOperation.UPDATE,
        value: {},
        target: { id: 'o-2', tenantId: 'acme' },
      }),
  },
  // Internal faults.
  {
    name: 'a where node it does not know',
    code: 'REPOSITORY_INTERNAL_ERROR',
    call: () => employees().find(untyped('{"where":{"kind":"unknown"}}')),
  },
  {
    name: 'a compound operator it does not know',
    code: 'REPOSITORY_INTERNAL_ERROR',
    call: () =>
      employees().find(
        untyped(
          '{"where":{"operator":"XOR","conditions":[{"field":"name","operator":"eq","value":"a"}]}}',
        ),
      ),
  },
  {
    name: 'a transaction for a key with no factory',
    code: 'REPOSITORY_INTERNAL_ERROR',
    call: () =>
      new TransactionManager(new TransactionFactoryRegistry()).getOrStart(
        'unknown:key',
      ),
  },
  // Startup refusals.
  {
    name: 'a second DurableMessagingModule.forRoot()',
    code: 'REPOSITORY_BOOT_CHECK_FAILED_ERROR',
    call: async () => {
      const outbox = { relay: { enabled: false } };
      const durable = () =>
        DurableMessagingModule.forRoot({
          key: WIDGET_TOKEN,
          driver: DurableDriverFixture,
          outbox,
        });
      const app = await Test.createTestingModule({
        imports: [
          RepositoryModule.forRoot({
            adapters: [
              {
                adapter: DurableMemoryRepositoryModuleFixture,
                entities: [{ key: WIDGET_TOKEN, entity: WidgetEntityFixture }],
              },
            ],
          }),
          durable(),
          durable(),
        ],
      }).compile();
      try {
        await app.init();
      } finally {
        await app.close();
      }
    },
  },
];

describe('a refusal the repository throws', () => {
  it.for(ROWS)('for $name carries $code', ({ code, call }, ctx) =>
    covers('REPOSITORY-FEAT-037', async (_ctx: unknown) => {
      expect(await refusalOf(call)).toEqual(code);
    })(ctx),
  );
});

/** An implementer's row scope, refusing in its own words. */
class OwnRefusalRowScope extends RowScopeBase<{ tenantId: string }> {
  override async scopeWrite<
    Value extends PlainLiteralObject,
  >(): Promise<Value> {
    this.refuse(HttpStatus.FORBIDDEN, 'Order line must point at your order');
  }
}

describe('a refusal an implementer throws through refuse()', () => {
  it(
    'keeps what it carries',
    covers('REPOSITORY-FEAT-037', async () => {
      const refusal = await write(
        new OwnRefusalRowScope({ scope: ['tenantId'] }),
        {
          operation: RowScopeOperation.CREATE,
          value: { id: 'o-1' },
        },
      ).catch((error: unknown) => error);

      expect(
        refusal instanceof RuntimeException
          ? {
              errorCode: refusal.errorCode,
              status: refusal.httpStatus,
              message: refusal.message,
            }
          : refusal,
      ).toEqual({
        errorCode: 'RUNTIME_ERROR',
        status: HttpStatus.FORBIDDEN,
        message: 'Order line must point at your order',
      });
    }),
  );
});
