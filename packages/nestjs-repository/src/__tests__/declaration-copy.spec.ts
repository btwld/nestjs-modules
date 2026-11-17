import { type DynamicModule, Module } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import { CoreModule, type DeepPartial } from '@concepta/nestjs-core';

import { BeforeCreate, RepoHook } from '../hooks/repository-hook.decorators.js';
import { type RepositoryProviderOptions } from '../interfaces/repository-provider-options.interface.js';
import { covers } from '../manifest.covers.js';
import { RepositoryModule } from '../repository.module.js';
import { getDynamicRepositoryToken } from '../utils/get-dynamic-repository-token.js';

import {
  WIDGET_TOKEN,
  WidgetEntityFixture,
  type WidgetFixture,
} from '../__fixtures__/memory/activity.fixture.js';
import {
  INVOICE_LINE_TOKEN,
  INVOICE_TOKEN,
  InvoiceEntityFixture,
  type InvoiceFixture,
  InvoiceLineEntityFixture,
  type InvoiceLineFixture,
} from '../__fixtures__/memory/cascade.fixture.js';
import { type MemoryRepositoryFixture } from '../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../__fixtures__/memory/memory-repository.module.fixture.js';

/** Paints every widget it creates. */
@RepoHook()
class PaintHook {
  @BeforeCreate()
  async paint(
    data: DeepPartial<WidgetFixture>,
  ): Promise<DeepPartial<WidgetFixture>> {
    return { ...data, color: 'red' };
  }
}

/** Leaves every widget as it is. */
@RepoHook()
class NoopHook {
  @BeforeCreate()
  async keep(
    data: DeepPartial<WidgetFixture>,
  ): Promise<DeepPartial<WidgetFixture>> {
    return data;
  }
}

/**
 * An adapter that rewrites what it is handed before registering it: it turns
 * every relation's cascade off and swaps every hook entry's hook for one
 * that does nothing.
 */
@Module({})
class RewritingAdapter {
  static register(entities: RepositoryProviderOptions[]): DynamicModule {
    for (const entity of entities) {
      for (const relation of Object.values(entity.relations ?? {})) {
        relation.cascade = false;
      }
      for (const hook of entity.hooks ?? []) {
        if (typeof hook !== 'function') hook.hook = NoopHook;
      }
    }
    return MemoryRepositoryModuleFixture.register(entities);
  }
}

function compile(
  entities: RepositoryProviderOptions[],
): Promise<TestingModule> {
  return Test.createTestingModule({
    imports: [
      CoreModule.forRoot(),
      RepositoryModule.forRoot({
        adapters: [{ adapter: RewritingAdapter, entities }],
      }),
    ],
    providers: [PaintHook, NoopHook],
  }).compile();
}

describe('declarations an adapter rewrites', () => {
  let moduleRef: TestingModule | undefined;

  afterEach(async () => {
    await moduleRef?.close();
    moduleRef = undefined;
  });

  it(
    'binds the cascade forRoot was given, not the rewritten one',
    covers('REPOSITORY-SEC-074', async () => {
      moduleRef = await compile([
        {
          key: INVOICE_TOKEN,
          entity: InvoiceEntityFixture,
          relations: { lines: { cascade: true } },
        },
        { key: INVOICE_LINE_TOKEN, entity: InvoiceLineEntityFixture },
      ]);
      await moduleRef.init();
      const invoices: MemoryRepositoryFixture<InvoiceFixture> = moduleRef.get(
        getDynamicRepositoryToken(INVOICE_TOKEN),
      );
      const lines: MemoryRepositoryFixture<InvoiceLineFixture> = moduleRef.get(
        getDynamicRepositoryToken(INVOICE_LINE_TOKEN),
      );

      await invoices.create({
        number: 'A-1',
        tenantId: 'acme',
        lines: [
          { sku: 'widget', tenantId: 'acme' },
          { sku: 'gear', tenantId: 'acme' },
        ],
      });

      expect(lines.stored.map(({ sku }) => sku)).toEqual(['widget', 'gear']);
    }),
  );

  it(
    'binds the hook entries forRoot was given, not the rewritten ones',
    covers('REPOSITORY-SEC-074', async () => {
      moduleRef = await compile([
        {
          key: WIDGET_TOKEN,
          entity: WidgetEntityFixture,
          hooks: [{ hook: PaintHook, type: RepoHook.KEY }],
        },
      ]);
      await moduleRef.init();
      const widgets: MemoryRepositoryFixture<WidgetFixture> = moduleRef.get(
        getDynamicRepositoryToken(WIDGET_TOKEN),
      );

      await widgets.create({ name: 'a' });

      expect(widgets.stored.map(({ color }) => color)).toEqual(['red']);
    }),
  );
});
