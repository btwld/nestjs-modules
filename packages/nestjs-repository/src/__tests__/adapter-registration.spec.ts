import { covers } from '@tsyche/assurance-ledger/covers';

import { type DynamicModule, Module } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import { AppContextHost, CoreModule } from '@concepta/nestjs-core';

import { type RepositoryProviderOptions } from '../interfaces/repository-provider-options.interface.js';
import { RepositoryAdapter } from '../repository/repository-adapter.js';
import { RepositoryModule } from '../repository.module.js';
import { TransactionScope } from '../transaction/transaction-scope.js';
import { getDynamicRepositoryToken } from '../utils/get-dynamic-repository-token.js';

import {
  WIDGET_TOKEN,
  WidgetEntityFixture,
} from '../__fixtures__/memory/activity.fixture.js';
import { MemoryRepositoryModuleFixture } from '../__fixtures__/memory/memory-repository.module.fixture.js';
import {
  ORDER_TOKEN,
  OrderEntityFixture,
} from '../__fixtures__/memory/order.fixture.js';

/** Each transaction the registered factory was asked to create. */
const created: string[] = [];

/** The memory adapter, with a transaction factory that records each create. */
@Module({})
class FactoryAdapterFixture {
  static register(entities: RepositoryProviderOptions[]) {
    const memory: DynamicModule =
      MemoryRepositoryModuleFixture.register(entities);
    return {
      ...memory,
      module: FactoryAdapterFixture,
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

describe('what forRoot registers from an adapter', () => {
  let moduleRef: TestingModule;

  beforeEach(async () => {
    created.length = 0;
    moduleRef = await Test.createTestingModule({
      imports: [
        CoreModule.forRoot(),
        RepositoryModule.forRoot({
          adapters: [
            {
              adapter: FactoryAdapterFixture,
              entities: [
                { key: WIDGET_TOKEN, entity: WidgetEntityFixture },
                { key: ORDER_TOKEN, entity: OrderEntityFixture },
              ],
            },
          ],
        }),
      ],
    }).compile();
    await moduleRef.init();
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it(
    'binds each entity’s repository under its token',
    covers('REPOSITORY-INV-032', async () => {
      const repositories = [WIDGET_TOKEN, ORDER_TOKEN].map((key) =>
        moduleRef.get(getDynamicRepositoryToken(key)),
      );

      expect(
        repositories.map((repository) =>
          repository instanceof RepositoryAdapter
            ? repository.entityKey
            : 'not a repository',
        ),
      ).toEqual([WIDGET_TOKEN, ORDER_TOKEN]);
    }),
  );

  it(
    'registers the transaction factories the adapter returns',
    covers('REPOSITORY-INV-032', async () => {
      await moduleRef
        .get(TransactionScope)
        .run(new AppContextHost(), (txCtx) =>
          txCtx.trx.getOrStart('memory:default'),
        );

      expect(created).toEqual(['memory:default']);
    }),
  );
});
