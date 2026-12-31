import { covers } from '@tsyche/assurance-ledger/covers';

import {
  Controller,
  type DynamicModule,
  Get,
  type INestApplication,
  Module,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { type AppContextHost, CoreModule, Ctx } from '@bitwild/nestjs-core';

import { MemoryRepositoryModuleFixture } from '../../__fixtures__/memory/memory-repository.module.fixture.js';
import { type RepositoryProviderOptions } from '../../interfaces/repository-provider-options.interface.js';
import { RepositoryModule } from '../../repository.module.js';
import { TrxCtx } from '../interfaces/transaction-context.interface.js';
import { Transactional } from '../transactional.decorator.js';

/** What the database was asked to do, in order. */
const events: string[] = [];

/** The memory adapter, with a transaction factory that records its calls. */
@Module({})
class RecordingAdapterFixture {
  static register(entities: RepositoryProviderOptions[]) {
    const memory: DynamicModule =
      MemoryRepositoryModuleFixture.register(entities);
    return {
      ...memory,
      module: RecordingAdapterFixture,
      transactionFactories: [
        {
          key: 'memory:default',
          inject: [],
          useFactory: () => ({
            create: () => {
              let isActive = false;
              return {
                get isActive() {
                  return isActive;
                },
                start: async () => {
                  isActive = true;
                  events.push('start');
                },
                commit: async () => {
                  isActive = false;
                  events.push('commit');
                },
                rollback: async () => {
                  isActive = false;
                  events.push('rollback');
                },
                getClient: () => undefined,
              };
            },
          }),
        },
      ],
    };
  }
}

/** Use the database in the request's transaction, when it has one. */
async function use(ctx: AppContextHost): Promise<string> {
  if (!ctx.supports(TrxCtx)) return 'no transaction';
  await ctx.with(TrxCtx).trx.getOrStart('memory:default');
  return 'in a transaction';
}

/** Ends the work of the route that outlasts its timeout. */
let endWork: () => void = () => undefined;

/** Work that outlasts any timeout: it lasts until `endWork` is called. */
const tooLong = () =>
  new Promise<void>((resolve) => {
    endWork = resolve;
  });

@Controller('method')
class MethodController {
  @Get('plain')
  plain(@Ctx() ctx: AppContextHost) {
    return use(ctx);
  }

  @Get('decorated')
  @Transactional()
  decorated(@Ctx() ctx: AppContextHost) {
    return use(ctx);
  }

  @Get('read-only')
  @Transactional({ readOnly: true })
  readOnly(@Ctx() ctx: AppContextHost) {
    return use(ctx);
  }

  @Get('timeout')
  @Transactional({ timeout: 20 })
  async timeout(@Ctx() ctx: AppContextHost) {
    await use(ctx);
    await tooLong();
  }
}

// Read-only, so whether the class's settings applied shows as a rollback.
@Controller('class')
@Transactional({ readOnly: true })
class ClassController {
  @Get('inherits')
  inherits(@Ctx() ctx: AppContextHost) {
    return use(ctx);
  }

  @Get('own')
  @Transactional()
  own(@Ctx() ctx: AppContextHost) {
    return use(ctx);
  }

  @Get('own-timeout')
  @Transactional({ timeout: 20 })
  async ownTimeout(@Ctx() ctx: AppContextHost) {
    await use(ctx);
    await tooLong();
  }

  @Get('opted-out')
  @Transactional(false)
  optedOut(@Ctx() ctx: AppContextHost) {
    return use(ctx);
  }
}

@Controller('class-timeout')
@Transactional({ timeout: 20 })
class ClassTimeoutController {
  @Get('inherits')
  async inherits(@Ctx() ctx: AppContextHost) {
    await use(ctx);
    await tooLong();
  }

  /** Outlasts the class's timeout, which its own settings replace. */
  @Get('own')
  @Transactional()
  async own(@Ctx() ctx: AppContextHost) {
    const answer = await use(ctx);
    await new Promise((resolve) => setTimeout(resolve, 60));
    return answer;
  }
}

describe('@Transactional() on a route', () => {
  let app: INestApplication;
  let url: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        CoreModule.forRoot({}),
        RepositoryModule.forRoot({
          adapters: [{ adapter: RecordingAdapterFixture, entities: [] }],
        }),
      ],
      controllers: [MethodController, ClassController, ClassTimeoutController],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    await app.listen(0, '127.0.0.1');
    url = await app.getUrl();
  });

  beforeEach(() => {
    events.length = 0;
  });

  afterAll(async () => {
    await app.close();
  });

  // Both decorated, Nest runs the interceptor once for each: the second run
  // joins the first's transaction, so there is still one, ended once.
  it.for<[string, string, string, string[]]>([
    ['no decorator', '/method/plain', 'no transaction', []],
    [
      'its method decorated',
      '/method/decorated',
      'in a transaction',
      ['start', 'commit'],
    ],
    [
      'its method read-only',
      '/method/read-only',
      'in a transaction',
      ['start', 'rollback'],
    ],
    [
      'its class decorated',
      '/class/inherits',
      'in a transaction',
      ['start', 'rollback'],
    ],
    [
      'both decorated, by the method’s settings',
      '/class/own',
      'in a transaction',
      ['start', 'commit'],
    ],
    [
      'both decorated, without the class’s timeout',
      '/class-timeout/own',
      'in a transaction',
      ['start', 'commit'],
    ],
    [
      'its class decorated and its method opted out',
      '/class/opted-out',
      'no transaction',
      [],
    ],
  ])(
    'runs a route with %s',
    covers('REPOSITORY-FEAT-003', async ([, path, answer, ended]) => {
      const response = await fetch(`${url}${path}`);
      const { status } = response;

      expect({ status, text: await response.text(), events }).toEqual({
        status: 200,
        text: answer,
        events: ended,
      });
    }),
  );

  it.for<[string, string]>([
    ['its method decorated', '/method/timeout'],
    ['its class decorated', '/class-timeout/inherits'],
    ['both decorated', '/class/own-timeout'],
  ])(
    'ends a route that outlasts its timeout, with %s',
    covers('REPOSITORY-FEAT-003', async ([, path]) => {
      const { status } = await fetch(`${url}${path}`);

      // Answered at the timeout; rolled back once the work it left has ended.
      expect({ status, events }).toEqual({ status: 500, events: ['start'] });
      endWork();
      await vi.waitFor(() => expect(events).toEqual(['start', 'rollback']));
    }),
  );
});
