import { covers } from '@tsyche/assurance-ledger/covers';

import {
  type DynamicModule,
  Inject,
  Injectable,
  Module,
  Scope,
  type Type,
} from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import { type AuthorityInterface, CoreModule } from '@bitwild/nestjs-core';

import { AuthorityBootException } from '../authority/exceptions/authority-boot.exception.js';
import * as conformanceEntry from '../conformance-adapter.js';
import * as entry from '../index.js';
import { type RepositoryProviderOptions } from '../interfaces/repository-provider-options.interface.js';
import * as caslEntry from '../optional-casl.js';
import * as outboxEntry from '../optional-outbox.js';
import {
  attachAuthority,
  attachRowScope,
} from '../repository/repository-adapter.js';
import { RepositoryModule } from '../repository.module.js';
import { RowScopeBootException } from '../row-scope/exceptions/row-scope-boot.exception.js';
import * as testingEntry from '../testing.js';
import { getDynamicRepositoryToken } from '../utils/get-dynamic-repository-token.js';

import { AuthorityFixture } from '../__fixtures__/memory/authority.fixture.js';
import { type MemoryRepositoryFixture } from '../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../__fixtures__/memory/memory-repository.module.fixture.js';
import { OrderRowScopeFixture } from '../__fixtures__/memory/order-row-scope.fixture.js';
import {
  ORDER_TOKEN,
  OrderEntityFixture,
  type OrderFixture,
} from '../__fixtures__/memory/order.fixture.js';

const ORDERS = getDynamicRepositoryToken(ORDER_TOKEN);

/** A per-request value, which makes whatever injects it per-request too. */
@Injectable({ scope: Scope.REQUEST })
class PerRequestFixture {}

/** A resolver declared singleton, made per-request by its dependency. */
@Injectable()
class PerRequestRowScopeFixture extends OrderRowScopeFixture {
  constructor(readonly perRequest: PerRequestFixture) {
    super();
  }
}

/** An authority declared singleton, made per-request by its dependency. */
@Injectable()
class PerRequestAuthorityFixture extends AuthorityFixture {
  constructor(readonly perRequest: PerRequestFixture) {
    super();
  }
}

/** A resolver whose construction attaches another resolver first. */
@Injectable()
class EarlyRowScopeFixture extends OrderRowScopeFixture {
  constructor(@Inject(ORDERS) orders: MemoryRepositoryFixture<OrderFixture>) {
    super();
    attachRowScope(orders, new OrderRowScopeFixture());
  }
}

/** An authority whose construction attaches another authority first. */
@Injectable()
class EarlyAuthorityFixture extends AuthorityFixture {
  constructor(@Inject(ORDERS) orders: MemoryRepositoryFixture<OrderFixture>) {
    super();
    attachAuthority(orders, new AuthorityFixture());
  }
}

/** Provides the class an entry declares, and nothing else. */
@Module({})
class DeclaredModuleFixture {
  static providing(declared: Type): DynamicModule {
    const providers = [PerRequestFixture, declared];
    return {
      module: DeclaredModuleFixture,
      imports: [RepositoryModule.forFeature([ORDER_TOKEN])],
      providers,
      exports: providers,
    };
  }
}

/** Orders scoped by `resolver`, and the class it declares. */
const scopedBy = (
  resolver: Type<OrderRowScopeFixture>,
): [RepositoryProviderOptions, Type] => [
  {
    key: ORDER_TOKEN,
    entity: OrderEntityFixture,
    rowScope: { access: 'scoped', resolver },
  },
  resolver,
];

/** Orders governed by `authority`, and the class it declares. */
const governedBy = (
  authority: Type<AuthorityInterface>,
): [RepositoryProviderOptions, Type] => [
  {
    key: ORDER_TOKEN,
    entity: OrderEntityFixture,
    authority: { access: 'governed', authority },
  },
  authority,
];

/** The application, built but not yet initialized. */
const compile = ([entity, declared]: [
  RepositoryProviderOptions,
  Type,
]): Promise<TestingModule> =>
  Test.createTestingModule({
    imports: [
      CoreModule.forRoot({}),
      RepositoryModule.forRoot({
        imports: [DeclaredModuleFixture.providing(declared)],
        adapters: [
          { adapter: MemoryRepositoryModuleFixture, entities: [entity] },
        ],
      }),
    ],
  }).compile();

describe('what binds and attaches a repository', () => {
  it(
    'offers no way to bind or attach a repository from outside the package',
    covers('REPOSITORY-SEC-073', async () => {
      const moduleRef = await compile(scopedBy(OrderRowScopeFixture));
      const orders: entry.RepositoryAdapter<OrderFixture> =
        moduleRef.get(ORDERS);

      expect([
        // @ts-expect-error binding is not part of the public API
        orders.bind,
        // @ts-expect-error attaching a resolver is not part of the public API
        orders.setRowScopeResolver,
        // @ts-expect-error attaching an authority is not part of the public API
        orders.setAuthority,
      ]).toEqual([undefined, undefined, undefined]);
      expect(
        [entry, testingEntry, conformanceEntry, caslEntry, outboxEntry].flatMap(
          (exported) =>
            Object.keys(exported).filter((name) => /^(bind|attach)/.test(name)),
        ),
      ).toEqual([]);
      await moduleRef.close();
    }),
  );

  // A repository attached other than by forRoot, and the refusal at startup.
  const perRequest: [
    string,
    [RepositoryProviderOptions, Type],
    (orders: MemoryRepositoryFixture<OrderFixture>) => void,
    Type<Error>,
    string,
  ][] = [
    [
      'a resolver',
      scopedBy(PerRequestRowScopeFixture),
      (orders) => attachRowScope(orders, new OrderRowScopeFixture()),
      RowScopeBootException,
      '"orders" has a resolver that RepositoryModule.forRoot() did not ' +
        'attach from its declaration of PerRequestRowScopeFixture.',
    ],
    [
      'an authority',
      governedBy(PerRequestAuthorityFixture),
      (orders) => attachAuthority(orders, new AuthorityFixture()),
      AuthorityBootException,
      '"orders" has an authority that RepositoryModule.forRoot() did not ' +
        'attach from its declaration of PerRequestAuthorityFixture.',
    ],
  ];

  it.for(perRequest)(
    'refuses to start with %s attached before startup, where the declared one is request-scoped',
    ([_name, entity, attach, type, message], ctx) =>
      covers('REPOSITORY-SEC-073', async (_ctx: unknown) => {
        const moduleRef = await compile(entity);
        attach(moduleRef.get(ORDERS));

        const init = moduleRef.init();
        await expect(init).rejects.toThrow(type);
        await expect(init).rejects.toThrow(message);
      })(ctx),
  );

  const singleton: [
    string,
    [RepositoryProviderOptions, Type],
    Type<Error>,
    string,
  ][] = [
    [
      'a resolver',
      scopedBy(EarlyRowScopeFixture),
      RowScopeBootException,
      '"orders" already has a row scope resolver bound.',
    ],
    [
      'an authority',
      governedBy(EarlyAuthorityFixture),
      AuthorityBootException,
      '"orders" already has an authority attached.',
    ],
  ];

  it.for(singleton)(
    'refuses to start with %s attached before forRoot attaches the singleton it declares',
    ([_name, entity, type, message], ctx) =>
      covers('REPOSITORY-SEC-073', async (_ctx: unknown) => {
        const compiled = compile(entity);
        await expect(compiled).rejects.toThrow(type);
        await expect(compiled).rejects.toThrow(message);
      })(ctx),
  );

  it.for([
    ['a resolver', scopedBy(OrderRowScopeFixture)],
    ['an authority', governedBy(AuthorityFixture)],
  ] satisfies [string, [RepositoryProviderOptions, Type]][])(
    'starts with %s forRoot attached from its declaration',
    ([_name, entity], ctx) =>
      covers('REPOSITORY-SEC-073', async (_ctx: unknown) => {
        const moduleRef = await compile(entity);

        await expect(moduleRef.init()).resolves.toBe(moduleRef);
        await moduleRef.close();
      })(ctx),
  );
});
