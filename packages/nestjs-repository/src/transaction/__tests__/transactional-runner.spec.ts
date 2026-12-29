import { covers } from '@tsyche/assurance-ledger/covers';
import { from, lastValueFrom, NEVER, of, throwError } from 'rxjs';
import { type Mocked } from 'vitest';

import { type ContextType, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host.js';
import { Test, TestingModule } from '@nestjs/testing';

import {
  AppContextHost,
  AppContextUnavailableException,
  requireAppContext,
} from '@bitwild/nestjs-core';

import { TransactionTimeoutException } from '../../exceptions/transaction-timeout.exception.js';
import { TransactionFactoryInterface } from '../../interfaces/transaction-factory.interface.js';
import { REPOSITORY_MODULE_OPTIONS } from '../../repository.constants.js';
import { TrxCtx } from '../interfaces/transaction-context.interface.js';
import { TransactionInterface } from '../interfaces/transaction.interface.js';
import {
  TransactionFactoryRegistry,
  TRANSACTION_FACTORY_REGISTRY,
} from '../transaction-factory-registry.js';
import { TransactionManager } from '../transaction-manager.js';
import { TransactionScope } from '../transaction-scope.js';
import { TransactionalRunner } from '../transactional-runner.js';
import { Transactional } from '../transactional.decorator.js';

describe(TransactionalRunner.name, () => {
  let runner: TransactionalRunner;
  let mockRegistry: TransactionFactoryRegistry;
  let mockFactory: Mocked<TransactionFactoryInterface>;
  let mockTransaction: TransactionInterface;

  const createMockTransaction = (): TransactionInterface => {
    let isActive = false;

    return {
      get isActive() {
        return isActive;
      },
      start: vi.fn().mockImplementation(async () => {
        isActive = true;
      }),
      commit: vi.fn().mockImplementation(async () => {
        isActive = false;
      }),
      rollback: vi.fn().mockImplementation(async () => {
        isActive = false;
      }),
      getClient: vi.fn(),
    };
  };

  function createMockExecutionContext(
    // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
    handler: Function,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
    controller: Function,
  ): ExecutionContext {
    const ctx = new AppContextHost();
    return {
      getHandler: () => handler,
      getClass: () => controller,
      switchToHttp: () => ({
        getRequest: () => ({ [Symbol.for('APP_CONTEXT_KEY')]: ctx }),
      }),
      getArgs: vi.fn(),
      getArgByIndex: vi.fn(),
      switchToRpc: vi.fn(),
      switchToWs: vi.fn(),
      getType: () => 'http',
    } as unknown as ExecutionContext;
  }

  /** A runner in a module with this `defaultTimeout`. */
  async function runnerWith(
    defaultTimeout: number,
  ): Promise<TransactionalRunner> {
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionalRunner,
        TransactionScope,
        Reflector,
        {
          provide: TRANSACTION_FACTORY_REGISTRY,
          useValue: mockRegistry,
        },
        {
          provide: REPOSITORY_MODULE_OPTIONS,
          useValue: { defaultTimeout },
        },
      ],
    }).compile();

    return moduleRef.get<TransactionalRunner>(TransactionalRunner);
  }

  beforeEach(async () => {
    mockTransaction = createMockTransaction();

    mockFactory = {
      create: vi.fn().mockReturnValue(mockTransaction),
    };

    mockRegistry = new TransactionFactoryRegistry();
    mockRegistry.register('typeorm:default', mockFactory);

    runner = await runnerWith(30000);
  });

  describe('run', () => {
    it('should call operation without transaction when no @Transactional', async () => {
      class PlainController {}

      function handlerWithoutDecorator() {
        return 'result';
      }

      const context = createMockExecutionContext(
        handlerWithoutDecorator,
        PlainController,
      );
      const operation = vi.fn().mockReturnValue(of('result'));

      const result = await lastValueFrom(runner.run(context, operation));
      expect(result).toBe('result');
    });

    it(
      'should wrap operation in transaction when @Transactional present',
      covers('REPOSITORY-FEAT-003', async () => {
        class TestHandler {
          @Transactional()
          handle() {
            return 'result';
          }
        }

        const handler = new TestHandler();
        const context = createMockExecutionContext(handler.handle, TestHandler);
        const operation = vi.fn().mockReturnValue(of('result'));

        const result = await lastValueFrom(runner.run(context, operation));
        expect(result).toBe('result');
      }),
    );

    it('should handle errors from operation', async () => {
      class TestHandler {
        @Transactional()
        handle() {
          return 'result';
        }
      }

      const handler = new TestHandler();
      const context = createMockExecutionContext(handler.handle, TestHandler);
      const error = new Error('Operation failed');
      const operation = vi.fn().mockReturnValue(throwError(() => error));

      await expect(lastValueFrom(runner.run(context, operation))).rejects.toBe(
        error,
      );
    });

    it('should use class-level @Transactional for methods without decorator', async () => {
      @Transactional()
      class TransactionalController {
        handle() {
          return 'result';
        }
      }

      const ctrl = new TransactionalController();
      const context = createMockExecutionContext(
        ctrl.handle,
        TransactionalController,
      );
      const operation = vi.fn().mockReturnValue(of('result'));

      const result = await lastValueFrom(runner.run(context, operation));
      expect(result).toBe('result');
    });

    it('should respect @Transactional(false) override on method when class has @Transactional', async () => {
      @Transactional()
      class TransactionalController {
        @Transactional(false)
        handle() {
          return 'result';
        }
      }

      const ctrl = new TransactionalController();
      const context = createMockExecutionContext(
        ctrl.handle,
        TransactionalController,
      );
      const operation = vi.fn().mockReturnValue(of('result'));

      const result = await lastValueFrom(runner.run(context, operation));
      expect(result).toBe('result');
    });

    it(
      'should commit when the operation succeeds and @Transactional sets no readOnly',
      covers('REPOSITORY-OPT-023', async () => {
        class TestHandler {
          @Transactional()
          handle() {
            return 'result';
          }
        }
        // One request throughout, so the operation reads the scope it runs in.
        const context = new ExecutionContextHost(
          [{}, {}],
          TestHandler,
          TestHandler.prototype.handle,
        );

        await lastValueFrom(
          runner.run(context, () =>
            from(
              requireAppContext(context)
                .with(TrxCtx)
                .trx.getOrStart('typeorm:default'),
            ),
          ),
        );

        expect(mockTransaction.start).toHaveBeenCalledTimes(1);
        expect(mockTransaction.commit).toHaveBeenCalledTimes(1);
        expect(mockTransaction.rollback).not.toHaveBeenCalled();
      }),
    );

    it(
      "should time out after the module's defaultTimeout when @Transactional sets no timeout",
      covers('REPOSITORY-OPT-024', async () => {
        class TestHandler {
          @Transactional()
          handle() {
            return 'result';
          }
        }
        const context = createMockExecutionContext(
          TestHandler.prototype.handle,
          TestHandler,
        );
        const impatient = await runnerWith(50);

        await expect(
          lastValueFrom(impatient.run(context, () => NEVER)),
        ).rejects.toThrow(new TransactionTimeoutException(50));
      }),
    );

    it('should use readOnly option from decorator', async () => {
      class TestHandler {
        @Transactional({ readOnly: true })
        handle() {
          return 'result';
        }
      }

      const handler = new TestHandler();
      const context = createMockExecutionContext(handler.handle, TestHandler);
      const operation = vi.fn().mockReturnValue(of('result'));

      // Spy at the TransactionManager level — rollbackAll() is called even
      // when no transactions were started (it iterates an empty map).
      const rollbackAllSpy = vi.spyOn(
        TransactionManager.prototype,
        'rollbackAll',
      );
      await lastValueFrom(runner.run(context, operation));
      expect(rollbackAllSpy).toHaveBeenCalled();
      rollbackAllSpy.mockRestore();
    });
  });

  describe('run outside HTTP', () => {
    class MessageHandler {
      @Transactional()
      handle() {
        return 'result';
      }
    }

    const makeContext = (type: ContextType, args: unknown[]) => {
      const host = new ExecutionContextHost(
        args,
        MessageHandler,
        MessageHandler.prototype.handle,
      );
      host.setType(type);
      return host;
    };

    it("should open the transaction on the RPC call's own context", async () => {
      const context = makeContext('rpc', [0, {}]);
      let inTransaction = false;

      await lastValueFrom(
        runner.run(context, () => {
          inTransaction = requireAppContext(context).supports(TrxCtx);
          return of('result');
        }),
      );

      expect(inTransaction).toBe(true);
    });

    it('should refuse on WebSocket and leave the client untouched', () => {
      const client = {};

      expect(() =>
        runner.run(makeContext('ws', [client, {}]), () => of('result')),
      ).toThrow(AppContextUnavailableException);
      expect(Reflect.ownKeys(client)).toEqual([]);
    });
  });
});
