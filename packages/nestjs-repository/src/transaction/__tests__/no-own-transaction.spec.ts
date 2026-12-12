import { covers } from '@tsyche/assurance-ledger/covers';
import { type MockInstance } from 'vitest';

import { type DynamicModule, Module } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import { AppContextHost, CoreModule } from '@concepta/nestjs-core';

import {
  WIDGET_TOKEN,
  WidgetEntityFixture,
  type WidgetFixture,
} from '../../__fixtures__/memory/activity.fixture.js';
import { type MemoryRepositoryFixture } from '../../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../../__fixtures__/memory/memory-repository.module.fixture.js';
import { type RepositoryProviderOptions } from '../../interfaces/repository-provider-options.interface.js';
import { RepositoryModule } from '../../repository.module.js';
import { getDynamicRepositoryToken } from '../../utils/get-dynamic-repository-token.js';
import { TrxCtx } from '../interfaces/transaction-context.interface.js';
import { TransactionScope } from '../transaction-scope.js';

/** Each transaction the registered factory was asked to create. */
const created: string[] = [];

/** The memory adapter, with a transaction factory that records each create. */
@Module({})
class RecordingTransactionAdapterFixture {
  static register(entities: RepositoryProviderOptions[]) {
    const memory: DynamicModule =
      MemoryRepositoryModuleFixture.register(entities);
    return {
      ...memory,
      module: RecordingTransactionAdapterFixture,
      transactionFactories: [
        {
          key: 'memory:default',
          inject: [],
          useFactory: () => ({
            create: () => {
              created.push('memory:default');
              return {
                isActive: true,
                start: async () => undefined,
                commit: async () => undefined,
                rollback: async () => undefined,
                getClient: () => undefined,
              };
            },
          }),
        },
      ],
    };
  }
}

describe('the repository and transactions', () => {
  let moduleRef: TestingModule;
  let widgets: MemoryRepositoryFixture<WidgetFixture>;
  let scopes: MockInstance<TransactionScope['run']>;

  beforeEach(async () => {
    created.length = 0;
    moduleRef = await Test.createTestingModule({
      imports: [
        CoreModule.forRoot(),
        RepositoryModule.forRoot({
          adapters: [
            {
              adapter: RecordingTransactionAdapterFixture,
              entities: [{ key: WIDGET_TOKEN, entity: WidgetEntityFixture }],
            },
          ],
        }),
      ],
    }).compile();
    await moduleRef.init();
    widgets = moduleRef.get(getDynamicRepositoryToken(WIDGET_TOKEN));
    // Watches the real scope; every call still runs.
    scopes = vi.spyOn(TransactionScope.prototype, 'run');
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await moduleRef.close();
  });

  it(
    'opens no transaction and defines no transaction context for a call outside one',
    covers('REPOSITORY-FEAT-002', async () => {
      const ctx = new AppContextHost();

      await widgets.create({ id: 'w-1', name: 'a' }, { ctx });

      expect({
        scopes: scopes.mock.calls.length,
        created,
        context: ctx.supports(TrxCtx),
      }).toEqual({ scopes: 0, created: [], context: false });
    }),
  );

  it(
    'opens none of its own for a call inside the caller’s',
    covers('REPOSITORY-FEAT-002', async () => {
      const transaction = moduleRef.get(TransactionScope);

      await transaction.run(new AppContextHost(), (txCtx) =>
        widgets.create({ id: 'w-1', name: 'a' }, { ctx: txCtx }),
      );

      // The one scope is the caller's.
      expect({ scopes: scopes.mock.calls.length, created }).toEqual({
        scopes: 1,
        created: [],
      });
    }),
  );
});
