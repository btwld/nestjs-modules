import { covers } from '@tsyche/assurance-ledger/covers';

import { Injectable, Module } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import { CoreModule } from '@concepta/nestjs-core';

import { MemoryRepositoryModuleFixture } from '../../__fixtures__/memory/memory-repository.module.fixture.js';
import {
  ORDER_LINE_METADATA,
  ORDER_LINE_TOKEN,
  ORDER_METADATA,
  ORDER_TOKEN,
  OrderEntityFixture,
  type OrderFixture,
  OrderLineEntityFixture,
  type OrderLineFixture,
} from '../../__fixtures__/memory/order.fixture.js';
import { InjectDynamicRepository } from '../../decorators/inject-dynamic-repository.decorator.js';
import { RepositoryModule } from '../../repository.module.js';
import { type RepositoryInterface } from '../interfaces/repository.interface.js';

/** An app's service, injecting the repositories it reads. */
@Injectable()
class OrderBookFixture {
  constructor(
    @InjectDynamicRepository(ORDER_TOKEN)
    readonly orders: RepositoryInterface<OrderFixture>,
    @InjectDynamicRepository(ORDER_LINE_TOKEN)
    readonly lines: RepositoryInterface<OrderLineFixture>,
  ) {}
}

@Module({
  imports: [RepositoryModule.forFeature([ORDER_TOKEN, ORDER_LINE_TOKEN])],
  providers: [OrderBookFixture],
})
class OrderBookModuleFixture {}

describe('a repository’s metadata', () => {
  let moduleRef: TestingModule;

  afterEach(async () => {
    await moduleRef.close();
  });

  it(
    'is what its adapter reports, as an app injects it',
    covers('REPOSITORY-FEAT-016.proposal', async () => {
      moduleRef = await Test.createTestingModule({
        imports: [
          CoreModule.forRoot(),
          RepositoryModule.forRoot({
            adapters: [
              {
                adapter: MemoryRepositoryModuleFixture,
                entities: [
                  { key: ORDER_TOKEN, entity: OrderEntityFixture },
                  { key: ORDER_LINE_TOKEN, entity: OrderLineEntityFixture },
                ],
              },
            ],
          }),
          OrderBookModuleFixture,
        ],
      }).compile();
      await moduleRef.init();
      const book = moduleRef.get(OrderBookFixture);

      expect([book.orders.metadata, book.lines.metadata]).toEqual([
        ORDER_METADATA,
        ORDER_LINE_METADATA,
      ]);
    }),
  );
});
