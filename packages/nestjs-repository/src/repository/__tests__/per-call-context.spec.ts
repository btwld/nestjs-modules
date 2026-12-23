import { covers } from '@tsyche/assurance-ledger/covers';

import { Module } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import {
  type Actor,
  ActorCtx,
  AppContextHost,
  type AuthorityDecision,
  CoreModule,
  HooksCtx,
} from '@concepta/nestjs-core';

import {
  allow,
  AuthorityFixture,
} from '../../__fixtures__/memory/authority.fixture.js';
import { type MemoryRepositoryFixture } from '../../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../../__fixtures__/memory/memory-repository.module.fixture.js';
import { JoinableTenantRowScopeFixture } from '../../__fixtures__/memory/order-row-scope.fixture.js';
import {
  ORDER_TOKEN,
  OrderEntityFixture,
  type OrderFixture,
} from '../../__fixtures__/memory/order.fixture.js';
import {
  BeforeFind,
  RepoHook,
} from '../../hooks/repository-hook.decorators.js';
import { RepositoryModule } from '../../repository.module.js';
import { RowScopeCtx } from '../../row-scope/interfaces/row-scope-context.interface.js';
import { TrxCtx } from '../../transaction/interfaces/transaction-context.interface.js';
import { TransactionFactoryRegistry } from '../../transaction/transaction-factory-registry.js';
import { TransactionManager } from '../../transaction/transaction-manager.js';
import { getDynamicRepositoryToken } from '../../utils/get-dynamic-repository-token.js';
import { type RepositoryFindOptions } from '../interfaces/repository-options.interface.js';
import { Where } from '../where.helpers.js';

const ADMIN: Actor = { kind: 'role', roles: ['admin'] };
const CLERK: Actor = { kind: 'role', roles: ['clerk'] };

/** The clerk may read orders, on `id` and `description` only. */
const CLERK_READS: AuthorityDecision = {
  effect: 'allow',
  columns: ['id', 'description'],
};

/** A route-declared hook that narrows a read to the first orders. */
@RepoHook()
class FirstOrdersHook {
  @BeforeFind()
  narrow(
    options: RepositoryFindOptions<OrderFixture>,
  ): RepositoryFindOptions<OrderFixture> {
    return { ...options, where: Where.eq('description', 'first') };
  }
}

@Module({
  providers: [
    {
      provide: AuthorityFixture,
      useFactory: () =>
        new AuthorityFixture({
          ...allow('role:admin', ORDER_TOKEN, ['create', 'read']),
          [`role:clerk ${ORDER_TOKEN} read`]: CLERK_READS,
        }),
    },
    JoinableTenantRowScopeFixture,
  ],
  exports: [AuthorityFixture, JoinableTenantRowScopeFixture],
})
class DecidersModule {}

/** A ctx carrying a tenant and an actor, as a request would. */
function tenantCtx(tenantId: string, actor: Actor): AppContextHost {
  const ctx = new AppContextHost();
  ctx.defineOverlay(RowScopeCtx, { tenantId }, { immutable: true });
  ctx.defineOverlay(ActorCtx, actor, { immutable: true });
  return ctx;
}

describe('a call on the caller’s ctx', () => {
  let moduleRef: TestingModule;
  let orders: MemoryRepositoryFixture<OrderFixture>;
  let authority: AuthorityFixture;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        CoreModule.forRoot(),
        RepositoryModule.forRoot({
          imports: [DecidersModule],
          adapters: [
            {
              adapter: MemoryRepositoryModuleFixture,
              entities: [
                {
                  key: ORDER_TOKEN,
                  entity: OrderEntityFixture,
                  authority: {
                    access: 'governed',
                    authority: AuthorityFixture,
                  },
                  rowScope: {
                    access: 'scoped',
                    resolver: JoinableTenantRowScopeFixture,
                  },
                },
              ],
            },
          ],
        }),
      ],
      providers: [FirstOrdersHook],
    }).compile();
    await moduleRef.init();
    orders = moduleRef.get(getDynamicRepositoryToken(ORDER_TOKEN));
    authority = moduleRef.get(AuthorityFixture, { strict: false });

    for (const [id, tenantId, description] of [
      ['order-1', 'acme', 'first'],
      ['order-2', 'acme', 'second'],
      ['order-3', 'globex', 'first'],
    ]) {
      await orders.create(
        { id, tenantId, description, dateDeleted: null },
        { ctx: tenantCtx(tenantId, ADMIN) },
      );
    }
    orders.queries.length = 0;
    authority.requests.length = 0;
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it(
    'is decided for its actor, scoped to its tenant, run in its transaction and through its hooks',
    covers('REPOSITORY-FEAT-035', async () => {
      const trx = new TransactionManager(new TransactionFactoryRegistry());
      const ctx = tenantCtx('acme', CLERK);
      ctx.defineOverlay(TrxCtx, { trx });
      ctx.defineOverlay(HooksCtx, {
        hooks: [{ hook: FirstOrdersHook, type: RepoHook.KEY }],
      });

      const rows = await orders.find({ ctx });

      // The actor's readable columns, the tenant's rows, the hook's filter.
      expect(rows).toEqual([{ id: 'order-1', description: 'first' }]);
      expect(authority.requests.map(({ actor }) => actor)).toEqual([CLERK]);
      // The adapter runs under the caller's transaction.
      const received = orders.queries[0]?.ctx;
      expect(
        received instanceof AppContextHost && received.with(TrxCtx).trx,
      ).toBe(trx);
    }),
  );
});
