import { covers } from '@tsyche/assurance-ledger/covers';

import { type Type } from '@nestjs/common';
import {
  type NewOutboxMessage,
  InMemoryOutboxStore,
  Outbox,
  OutboxModule,
  OutboxRelay,
} from '@nestjs/outbox';
import { Test, type TestingModule } from '@nestjs/testing';

import { AppContextHost, RuntimeException } from '@bitwild/nestjs-core';

import {
  WIDGET_TOKEN,
  WidgetEntityFixture,
} from '../../__fixtures__/memory/activity.fixture.js';
import { TransactionScopeFailedException } from '../../exceptions/transaction-scope-failed.exception.js';
import { RepositoryModule } from '../../repository.module.js';
import { TransactionScope } from '../../transaction/transaction-scope.js';
import { DurableMessagingModule } from '../durable-messaging.module.js';
import { DurableMessaging } from '../durable-messaging.service.js';
import { UnsupportedDurableDriverException } from '../exceptions/unsupported-durable-driver.exception.js';
import { type DurableDriverInterface } from '../interfaces/durable-driver.interface.js';

import {
  DurableDriverFixture,
  DurableFeatureModuleFixture,
  DurableHandlerFixture,
  DurableMemoryRepositoryModuleFixture,
  durableStoreFixture,
  RefusingDurableDriverFixture,
} from '../__fixtures__/durable.fixture.js';

const message = (topic: string): NewOutboxMessage => ({
  topic,
  payload: { topic },
});

async function createApp(
  options: {
    key?: string;
    driver?: Type<DurableDriverInterface>;
    twice?: 'other-outbox-options' | 'same-outbox-options';
    feature?: Type;
    withoutOutbox?: boolean;
  } = {},
): Promise<TestingModule> {
  const outbox = { relay: { enabled: false } };
  const durable = DurableMessagingModule.forRoot({
    key: options.key ?? WIDGET_TOKEN,
    driver: options.driver ?? DurableDriverFixture,
    ...(options.withoutOutbox ? {} : { outbox }),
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
      durable,
      ...(options.twice
        ? [
            DurableMessagingModule.forRoot({
              key: WIDGET_TOKEN,
              driver: DurableDriverFixture,
              outbox:
                options.twice === 'same-outbox-options' ? outbox : undefined,
            }),
          ]
        : []),
      ...(options.feature ? [options.feature] : []),
    ],
  }).compile();

  await app.init();

  return app;
}

describe(DurableMessaging.name, () => {
  let store: InMemoryOutboxStore;

  beforeEach(() => {
    store = new InMemoryOutboxStore();
    durableStoreFixture.store = store;
  });

  describe('publish', () => {
    let app: TestingModule;
    let durable: DurableMessaging;
    let txScope: TransactionScope;

    beforeEach(async () => {
      app = await createApp();
      durable = app.get(DurableMessaging);
      txScope = app.get(TransactionScope);
    });

    afterEach(async () => {
      await app.close();
    });

    it(
      'refuses a call outside a run, writing nothing',
      covers('REPOSITORY-INV-024', async () => {
        await expect(
          durable.publish(new AppContextHost(), [message('a')]),
        ).rejects.toThrow(RuntimeException);

        expect(store.stats(Date.now()).pending).toBe(0);
      }),
    );

    it(
      'writes the messages in the scope, and they commit with it',
      covers(['REPOSITORY-INV-023', 'REPOSITORY-FEAT-006'], async () => {
        await txScope.run(new AppContextHost(), async (txCtx) => {
          await durable.publish(txCtx, [message('a'), message('b')]);
        });

        expect(store.stats(Date.now()).pending).toBe(2);
      }),
    );

    it(
      'leaves nothing behind when the scope rolls back',
      covers('REPOSITORY-INV-025', async () => {
        await expect(
          txScope.run(new AppContextHost(), async (txCtx) => {
            await durable.publish(txCtx, [message('a')]);
            throw new Error('payment declined');
          }),
        ).rejects.toThrow('payment declined');

        expect(store.stats(Date.now()).pending).toBe(0);
      }),
    );

    it(
      'fails the scope when its write fails, even if the caller catches it',
      covers('REPOSITORY-INV-027', async () => {
        const refused = new Error('duplicate message id');
        vi.spyOn(app.get(Outbox), 'add').mockRejectedValueOnce(refused);
        const notify = vi.spyOn(app.get(Outbox), 'notify');

        await expect(
          txScope.run(new AppContextHost(), async (txCtx) => {
            await durable.publish(txCtx, [message('a')]).catch(() => undefined);
          }),
        ).rejects.toThrow(TransactionScopeFailedException);

        expect(notify).not.toHaveBeenCalled();
      }),
    );

    it(
      'fails the scope when its transaction cannot start, even if the caller catches it',
      covers('REPOSITORY-INV-027', async () => {
        const notify = vi.spyOn(app.get(Outbox), 'notify');

        await expect(
          txScope.run(new AppContextHost(), async (txCtx) => {
            vi.spyOn(txCtx.trx, 'getOrStart').mockRejectedValueOnce(
              new Error('BEGIN refused'),
            );
            await durable.publish(txCtx, [message('a')]).catch(() => undefined);
          }),
        ).rejects.toThrow(TransactionScopeFailedException);

        expect(store.stats(Date.now()).pending).toBe(0);
        expect(notify).not.toHaveBeenCalled();
      }),
    );

    it(
      'wakes the relay only after the scope commits',
      covers('REPOSITORY-INV-026', async () => {
        const notify = vi.spyOn(app.get(Outbox), 'notify');

        await txScope.run(new AppContextHost(), async (txCtx) => {
          await durable.publish(txCtx, [message('a')]);
          expect(notify).not.toHaveBeenCalled();
        });

        expect(notify).toHaveBeenCalledTimes(1);
      }),
    );

    it(
      'does not wake the relay when the scope rolls back',
      covers('REPOSITORY-INV-026', async () => {
        const notify = vi.spyOn(app.get(Outbox), 'notify');

        await expect(
          txScope.run(new AppContextHost(), async (txCtx) => {
            await durable.publish(txCtx, [message('a')]);
            throw new Error('payment declined');
          }),
        ).rejects.toThrow('payment declined');

        expect(notify).not.toHaveBeenCalled();
      }),
    );
  });

  describe('once', () => {
    let app: TestingModule;
    let durable: DurableMessaging;
    let txScope: TransactionScope;

    beforeEach(async () => {
      app = await createApp();
      durable = app.get(DurableMessaging);
      txScope = app.get(TransactionScope);
    });

    afterEach(async () => {
      await app.close();
    });

    it(
      'refuses a call outside a run, without running the work',
      covers('REPOSITORY-INV-024', async () => {
        const work = vi.fn(async () => 'done');

        await expect(
          durable.once(new AppContextHost(), 'billing', 'm1', work),
        ).rejects.toThrow(RuntimeException);

        expect(work).not.toHaveBeenCalled();
        expect(store.hasInbox('billing', 'm1')).toBe(false);
      }),
    );

    it(
      'records the message and runs the work once',
      covers(['REPOSITORY-INV-028', 'REPOSITORY-FEAT-006'], async () => {
        const work = vi.fn(async () => 'done');
        const deliver = () =>
          txScope.run(new AppContextHost(), (txCtx) =>
            durable.once(txCtx, 'billing', 'm1', work),
          );

        const first = await deliver();
        const second = await deliver();

        expect(first).toEqual({ duplicate: false, result: 'done' });
        expect(second).toEqual({ duplicate: true });
        expect(work).toHaveBeenCalledTimes(1);
        expect(store.hasInbox('billing', 'm1')).toBe(true);
      }),
    );

    it('hands the work the scope it runs in', async () => {
      await txScope.run(new AppContextHost(), (txCtx) =>
        durable.once(txCtx, 'billing', 'm1', async (workCtx) => {
          await durable.publish(workCtx, [message('reply')]);
        }),
      );

      expect(store.stats(Date.now()).pending).toBe(1);
    });

    it(
      'drops the inbox record when the work throws',
      covers('REPOSITORY-INV-025', async () => {
        await expect(
          txScope.run(new AppContextHost(), (txCtx) =>
            durable.once(txCtx, 'billing', 'm1', async () => {
              throw new Error('handler failed');
            }),
          ),
        ).rejects.toThrow('handler failed');

        expect(store.hasInbox('billing', 'm1')).toBe(false);
      }),
    );

    it(
      'fails the run when its transaction cannot start, even if the caller catches it',
      covers('REPOSITORY-INV-027', async () => {
        const work = vi.fn(async () => 'done');

        await expect(
          txScope.run(new AppContextHost(), async (txCtx) => {
            vi.spyOn(txCtx.trx, 'getOrStart').mockRejectedValueOnce(
              new Error('BEGIN refused'),
            );
            await durable
              .once(txCtx, 'billing', 'm1', work)
              .catch(() => undefined);
          }),
        ).rejects.toThrow(TransactionScopeFailedException);

        expect(work).not.toHaveBeenCalled();
        expect(store.hasInbox('billing', 'm1')).toBe(false);
      }),
    );

    it(
      'fails the run when the work throws, even if the caller catches it',
      covers('REPOSITORY-INV-027', async () => {
        await expect(
          txScope.run(new AppContextHost(), async (txCtx) => {
            await durable
              .once(txCtx, 'billing', 'm1', async () => {
                throw new Error('handler failed');
              })
              .catch(() => undefined);
          }),
        ).rejects.toThrow(TransactionScopeFailedException);

        expect(store.hasInbox('billing', 'm1')).toBe(false);
      }),
    );

    it("fails a joined caller's whole scope when the work throws", async () => {
      await expect(
        txScope.run(new AppContextHost(), async (txCtx) => {
          await durable.publish(txCtx, [message('earlier')]);
          await durable
            .once(txCtx, 'billing', 'm1', async () => {
              throw new Error('handler failed');
            })
            .catch(() => undefined);
        }),
      ).rejects.toThrow(TransactionScopeFailedException);

      expect(store.hasInbox('billing', 'm1')).toBe(false);
      expect(store.stats(Date.now()).pending).toBe(0);
    });
  });

  describe('startup', () => {
    it(
      "runs the outbox with its own defaults when given no 'outbox'",
      covers('REPOSITORY-OPT-027', async () => {
        const forRoot = vi.spyOn(OutboxModule, 'forRoot');
        const app = await createApp({ withoutOutbox: true });

        // No option of ours, and the relay on, as @nestjs/outbox has it.
        expect(forRoot.mock.calls).toEqual([[undefined]]);
        expect(app.get(OutboxRelay, { strict: false }).running).toBe(true);

        forRoot.mockRestore();
        await app.close();
      }),
    );

    it('is injectable in a feature module that does not import it', async () => {
      const app = await createApp({ feature: DurableFeatureModuleFixture });

      expect(app.get(DurableHandlerFixture).durable).toBe(
        app.get(DurableMessaging),
      );
      await app.close();
    });

    it(
      'refuses a registration its driver cannot bind',
      covers('REPOSITORY-INV-029', async () => {
        await expect(
          createApp({ driver: RefusingDurableDriverFixture }),
        ).rejects.toThrow(UnsupportedDurableDriverException);
      }),
    );

    it(
      'refuses a key nothing is registered under',
      covers('REPOSITORY-INV-030', async () => {
        const refused = createApp({ key: 'missing' });

        await expect(refused).rejects.toThrow(
          UnsupportedDurableDriverException,
        );
        await expect(refused).rejects.toThrow(
          'no repository is registered under this key',
        );
      }),
    );

    it(
      'refuses a second forRoot() in the same application',
      covers('REPOSITORY-INV-031', async () => {
        const refused = createApp({ twice: 'other-outbox-options' });

        await expect(refused).rejects.toThrow(RuntimeException);
        await expect(refused).rejects.toThrow(
          'DurableMessagingModule.forRoot() is imported 2 times',
        );
      }),
    );

    it(
      'fails startup on a second forRoot() with the same outbox options too',
      covers('REPOSITORY-INV-031', async () => {
        // Nest dedupes the identical OutboxModule, so @nestjs/outbox refuses
        // the second store registration before DurableMessaging's own check.
        await expect(
          createApp({ twice: 'same-outbox-options' }),
        ).rejects.toThrow();
      }),
    );
  });
});
