import { covers } from '@tsyche/assurance-ledger/covers';

import {
  type DynamicModule,
  HttpStatus,
  Injectable,
  Module,
  type ModuleMetadata,
  Scope,
  type Type,
} from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import {
  AppContextHost,
  CoreModule,
  RuntimeException,
} from '@bitwild/nestjs-core';

import { type MemoryRepositoryFixture } from '../../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../../__fixtures__/memory/memory-repository.module.fixture.js';
import {
  HalfTenantOrderLineEntityFixture,
  LinkedOrderLineEntityFixture,
} from '../../__fixtures__/memory/order-line-join.fixture.js';
import { OrderLineRowScopeFixture } from '../../__fixtures__/memory/order-line-row-scope.fixture.js';
import {
  JoinableTenantRowScopeFixture,
  NoColumnsRowScopeFixture,
  OrderRowScopeFixture,
  OrgRowScopeFixture,
  OtherJoinableTenantRowScopeFixture,
  type TenantScopeFixture,
} from '../../__fixtures__/memory/order-row-scope.fixture.js';
import {
  ORDER_LINE_TOKEN,
  ORDER_TOKEN,
  OrderEntityFixture,
  type OrderFixture,
  OrderLineEntityFixture,
  type OrderLineFixture,
  TenantOrderLineEntityFixture,
} from '../../__fixtures__/memory/order.fixture.js';
import {
  DRAFT_TOKEN,
  DraftEntityFixture,
  type DraftFixture,
  DraftRowScopeFixture,
  PROJECT_TOKEN,
  ProjectEntityFixture,
  type ProjectFixture,
  ProjectRowScopeFixture,
  StrictProjectRowScopeFixture,
  type UserScopeFixture,
} from '../../__fixtures__/memory/project-draft.fixture.js';
import {
  expectNamedByKey,
  sentBody,
} from '../../__fixtures__/message-sending-filter.fixture.js';
import { RelationWriteException } from '../../exceptions/relation-write.exception.js';
import { RepositoryBootException } from '../../exceptions/repository-boot.exception.js';
import { RepositoryUnboundException } from '../../exceptions/repository-unbound.exception.js';
import {
  BeforeRead,
  RepoHook,
} from '../../hooks/repository-hook.decorators.js';
import { type RepositoryModuleOptionsInterface } from '../../interfaces/repository-module-options.interface.js';
import { type RepositoryProviderOptions } from '../../interfaces/repository-provider-options.interface.js';
import { type RepositoryFindOptions } from '../../repository/interfaces/repository-options.interface.js';
import { type WhereClause } from '../../repository/interfaces/where-clause.interface.js';
import { Where } from '../../repository/where.helpers.js';
import { RepositoryModule } from '../../repository.module.js';
import { getDynamicRepositoryToken } from '../../utils/get-dynamic-repository-token.js';
import { RowScopeBootException } from '../exceptions/row-scope-boot.exception.js';
import { RowScopeCtx } from '../interfaces/row-scope-context.interface.js';
import {
  type RowScopeInterface,
  type RowScopeQueryParams,
} from '../interfaces/row-scope.interface.js';

const ctxFor = (scope: TenantScopeFixture): AppContextHost => {
  const ctx = new AppContextHost();
  ctx.defineOverlay(RowScopeCtx, scope, { immutable: true });
  return ctx;
};

/** The refusal a join of a line's `order` gets, from any source. */
const JOIN_REFUSAL = {
  httpStatus: HttpStatus.BAD_REQUEST,
  fault: 'client',
  message:
    'Cannot join "order" of order-lines: the rows it reads have a row ' +
    'scope, which a join would bypass. Read them through their own ' +
    'repository.',
};

const ACME = ctxFor({ tenantId: 'acme' });
const GLOBEX = ctxFor({ tenantId: 'globex' });
const ADMIN = ctxFor({ tenantId: 'acme', role: 'admin' });

@Module({
  imports: [RepositoryModule.forFeature([ORDER_TOKEN, ORDER_LINE_TOKEN])],
  providers: [OrderRowScopeFixture, OrderLineRowScopeFixture],
  exports: [OrderRowScopeFixture, OrderLineRowScopeFixture],
})
class ResolverModule {}

const SCOPED: RepositoryProviderOptions[] = [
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
];

async function compile(
  entities: RepositoryProviderOptions[],
  moduleOptions: RepositoryModuleOptionsInterface = {},
  imports: ModuleMetadata['imports'] = [ResolverModule],
  rootImports: ModuleMetadata['imports'] = [],
): Promise<TestingModule> {
  return Test.createTestingModule({
    imports: [
      ...rootImports,
      RepositoryModule.forRoot({
        ...moduleOptions,
        imports,
        adapters: [{ adapter: MemoryRepositoryModuleFixture, entities }],
      }),
    ],
  }).compile();
}

describe('row scope bound through RepositoryModule.forRoot', () => {
  let moduleRef: TestingModule;
  let orders: MemoryRepositoryFixture<OrderFixture>;
  let orderLines: MemoryRepositoryFixture<OrderLineFixture>;
  let acmeOrder: OrderFixture;
  let globexOrder: OrderFixture;

  beforeEach(async () => {
    moduleRef = await compile(SCOPED);
    await moduleRef.init();

    orders = moduleRef.get(getDynamicRepositoryToken(ORDER_TOKEN));
    orderLines = moduleRef.get(getDynamicRepositoryToken(ORDER_LINE_TOKEN));

    acmeOrder = await orders.create({ description: 'acme' }, { ctx: ACME });
    globexOrder = await orders.create(
      { description: 'globex' },
      { ctx: GLOBEX },
    );
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  const storedOrders = () =>
    orders.stored.map(({ description, tenantId }) => ({
      description,
      tenantId,
    }));

  it('stamps each create and scopes reads to the caller', async () => {
    expect(storedOrders()).toEqual([
      { description: 'acme', tenantId: 'acme' },
      { description: 'globex', tenantId: 'globex' },
    ]);
    expect(
      (await orders.find({ ctx: ACME })).map((order) => order.description),
    ).toEqual(['acme']);
  });

  // `find` is shown above; the other reads are scoped the same way.
  it.each<[string, () => Promise<unknown>, unknown]>([
    [
      'findAndCount',
      async () => {
        const [rows, total] = await orders.findAndCount({ ctx: ACME });
        return { descriptions: rows.map((order) => order.description), total };
      },
      { descriptions: ['acme'], total: 1 },
    ],
    ['count', () => orders.count({ ctx: GLOBEX }), 1],
  ])('%s reads only the caller rows', async (_read, read, expected) => {
    expect(await read()).toEqual(expected);
  });

  it("finds no other tenant's row by its key", async () => {
    await expect(
      orders.findOne({ where: Where.eq('id', globexOrder.id), ctx: ACME }),
    ).resolves.toBeNull();
  });

  // The scope pre-check has to find the caller's own row through the scoped
  // read, or each of these would be refused as not found.
  describe("writes to the caller's own row", () => {
    it('updates it', async () => {
      await orders.update(acmeOrder, { description: 'renamed' }, { ctx: ACME });

      expect(storedOrders()).toEqual([
        { description: 'renamed', tenantId: 'acme' },
        { description: 'globex', tenantId: 'globex' },
      ]);
    });

    it(
      'upserts onto it',
      covers('REPOSITORY-FEAT-013', async () => {
        await orders.upsert(
          { id: acmeOrder.id, description: 'revised' },
          { ctx: ACME },
        );

        expect(storedOrders()).toEqual([
          { description: 'revised', tenantId: 'acme' },
          { description: 'globex', tenantId: 'globex' },
        ]);
      }),
    );

    it('upserts a key that names no row as a stamped insert', async () => {
      await orders.upsert(
        { id: 'new-order', description: 'new' },
        { ctx: ACME },
      );

      expect(storedOrders()).toEqual([
        { description: 'acme', tenantId: 'acme' },
        { description: 'globex', tenantId: 'globex' },
        { description: 'new', tenantId: 'acme' },
      ]);
    });

    it('deletes it', async () => {
      await orders.delete(acmeOrder, { ctx: ACME });

      expect(storedOrders()).toEqual([
        { description: 'globex', tenantId: 'globex' },
      ]);
    });

    it('soft-deletes and restores it', async () => {
      await orders.softDelete(acmeOrder, { ctx: ACME });
      expect(await orders.count({ ctx: ACME })).toBe(0);

      await orders.restore(acmeOrder, { ctx: ACME });
      expect(await orders.count({ ctx: ACME })).toBe(1);
    });
  });

  it('refuses a whole deleteMany when one row is out of scope', async () => {
    await expect(
      orders.deleteMany([acmeOrder, globexOrder], { ctx: ACME }),
    ).rejects.toMatchObject({ httpStatus: HttpStatus.NOT_FOUND });

    expect(storedOrders()).toHaveLength(2);
  });

  it("answers 404 to a replace of another tenant's row, leaving it", async () => {
    await expect(
      orders.replace(
        globexOrder,
        { id: globexOrder.id, description: 'taken' },
        { ctx: ACME },
      ),
    ).rejects.toMatchObject({ httpStatus: HttpStatus.NOT_FOUND });

    expect(storedOrders()).toEqual([
      { description: 'acme', tenantId: 'acme' },
      { description: 'globex', tenantId: 'globex' },
    ]);
  });

  // A line has no delete date, so only row scope makes the upsert look it up.
  it("answers 404 to an upsert onto another tenant's line, leaving it", async () => {
    const line = await orderLines.create(
      { sku: 'globex', orderId: globexOrder.id },
      { ctx: GLOBEX },
    );

    await expect(
      orderLines.upsert(
        { id: line.id, sku: 'taken', orderId: acmeOrder.id },
        { ctx: ACME },
      ),
    ).rejects.toMatchObject({ httpStatus: HttpStatus.NOT_FOUND });

    expect(orderLines.stored).toEqual([line]);
  });

  /** What a caller can tell a refusal by. */
  const refusalOf = async (write: Promise<unknown>) => {
    const error = await write.then(
      () => undefined,
      (caught: unknown) => caught,
    );
    if (!(error instanceof RuntimeException)) {
      throw new Error(`expected a refusal, got ${String(error)}`);
    }
    return {
      httpStatus: error.httpStatus,
      errorCode: error.errorCode,
      message: error.message,
      contextKeys: Object.keys(error.context ?? {}).sort(),
    };
  };

  it(
    "refuses a restore of another tenant's row the same whether it is deleted or not",
    covers('REPOSITORY-SEC-039', async () => {
      const live = await refusalOf(orders.restore(globexOrder, { ctx: ACME }));
      const deleted = await orders.softDelete(globexOrder, { ctx: GLOBEX });
      const softDeleted = await refusalOf(
        orders.restore(deleted, { ctx: ACME }),
      );

      expect(live.httpStatus).toEqual(HttpStatus.NOT_FOUND);
      expect(softDeleted).toEqual(live);
    }),
  );

  it(
    "refuses a soft delete of another tenant's row the same whether it is deleted or not",
    covers('REPOSITORY-SEC-039', async () => {
      const live = await refusalOf(
        orders.softDelete(globexOrder, { ctx: ACME }),
      );
      const deleted = await orders.softDelete(globexOrder, { ctx: GLOBEX });
      const softDeleted = await refusalOf(
        orders.softDelete(deleted, { ctx: ACME }),
      );

      expect(live.httpStatus).toEqual(HttpStatus.NOT_FOUND);
      expect(softDeleted).toEqual(live);
    }),
  );

  it("answers 404 to an upsert onto another tenant's soft-deleted row", async () => {
    await orders.softDelete(globexOrder, { ctx: GLOBEX });

    await expect(
      orders.upsert({ id: globexOrder.id, description: 'x' }, { ctx: ACME }),
    ).rejects.toMatchObject({ httpStatus: HttpStatus.NOT_FOUND });
  });

  describe('a resolver checking a foreign key against a peer repository', () => {
    it("allows a line on the caller's own order", async () => {
      const line = await orderLines.create(
        { sku: 'widget', orderId: acmeOrder.id },
        { ctx: ACME },
      );

      expect(line.tenantId).toBe('acme');
    });

    it("refuses a line on another tenant's order", async () => {
      await expect(
        orderLines.create(
          { sku: 'widget', orderId: globexOrder.id },
          { ctx: ACME },
        ),
      ).rejects.toMatchObject({ httpStatus: HttpStatus.FORBIDDEN });

      expect(orderLines.stored).toEqual([]);
    });

    it("refuses moving a line onto another tenant's order", async () => {
      const line = await orderLines.create(
        { sku: 'widget', orderId: acmeOrder.id },
        { ctx: ACME },
      );

      await expect(
        orderLines.update(line, { orderId: globexOrder.id }, { ctx: ACME }),
      ).rejects.toMatchObject({ httpStatus: HttpStatus.FORBIDDEN });

      expect(orderLines.stored.map(({ orderId }) => orderId)).toEqual([
        acmeOrder.id,
      ]);
    });

    // Refused by the repository before the resolver runs, so the resolver
    // only ever has `orderId` to check.
    it('refuses an order supplied as a relation object', async () => {
      await expect(
        orderLines.create(
          { sku: 'widget', order: { id: globexOrder.id } },
          { ctx: ACME },
        ),
      ).rejects.toThrow(RelationWriteException);

      expect(orderLines.stored).toEqual([]);
    });

    it("refuses an admin's line on an order it can read but does not own", async () => {
      expect(
        await orders.findOne({
          where: Where.eq('id', globexOrder.id),
          ctx: ADMIN,
        }),
      ).not.toBeNull();

      await expect(
        orderLines.create(
          { sku: 'widget', orderId: globexOrder.id },
          { ctx: ADMIN },
        ),
      ).rejects.toMatchObject({ httpStatus: HttpStatus.FORBIDDEN });
    });
  });

  // A joined order would be read by the line's resolver alone, so a line
  // naming another tenant's order would return that order.
  describe('a join into another scoped entity', () => {
    const join = [{ relation: 'order' }];

    it.each([
      ['find', () => orderLines.find({ join, ctx: ACME })],
      ['findOne', () => orderLines.findOne({ join, ctx: ACME })],
      ['findAndCount', () => orderLines.findAndCount({ join, ctx: ACME })],
      ['count', () => orderLines.count({ join, ctx: ACME })],
    ])('is refused on %s', async (_name, read) => {
      await expect(read()).rejects.toMatchObject(JOIN_REFUSAL);
    });

    it('leaves a read without the join alone', async () => {
      await orderLines.create(
        { sku: 'widget', orderId: acmeOrder.id },
        { ctx: ACME },
      );

      await expect(orderLines.find({ ctx: ACME })).resolves.toHaveLength(1);
    });
  });
});

describe('a join into another scoped entity added after the caller', () => {
  const ORDER_JOIN = [{ relation: 'order' }];

  @RepoHook()
  class JoinsOrderHook {
    @BeforeRead()
    beforeRead(options: RepositoryFindOptions<OrderLineFixture>) {
      return { ...options, join: ORDER_JOIN };
    }
  }

  @Injectable()
  class JoinsOrderRowScope extends OrderLineRowScopeFixture {
    override scopeQuery<Options extends { where?: WhereClause }>(
      params: RowScopeQueryParams<Options, TenantScopeFixture>,
    ): Options {
      return Object.assign({}, super.scopeQuery(params), { join: ORDER_JOIN });
    }
  }

  @Module({
    imports: [RepositoryModule.forFeature([ORDER_TOKEN, ORDER_LINE_TOKEN])],
    providers: [OrderRowScopeFixture, JoinsOrderRowScope],
    exports: [OrderRowScopeFixture, JoinsOrderRowScope],
  })
  class JoiningResolverModule {}

  async function readLines(
    lines: RepositoryProviderOptions,
    imports: ModuleMetadata['imports'] = [ResolverModule],
  ): Promise<unknown> {
    const moduleRef = await Test.createTestingModule({
      imports: [
        CoreModule.forRoot(),
        RepositoryModule.forRoot({
          imports,
          adapters: [
            {
              adapter: MemoryRepositoryModuleFixture,
              entities: [SCOPED[0], lines],
            },
          ],
        }),
      ],
      providers: [JoinsOrderHook],
    }).compile();
    await moduleRef.init();
    const orderLines: MemoryRepositoryFixture<OrderLineFixture> = moduleRef.get(
      getDynamicRepositoryToken(ORDER_LINE_TOKEN),
    );

    try {
      return await orderLines.find({ ctx: ACME });
    } finally {
      await moduleRef.close();
    }
  }

  it('is refused when a hook adds it', async () => {
    await expect(
      readLines({ ...SCOPED[1], hooks: [JoinsOrderHook] }),
    ).rejects.toMatchObject(JOIN_REFUSAL);
  });

  it('is refused when the resolver adds it', async () => {
    await expect(
      readLines(
        {
          ...SCOPED[1],
          rowScope: { access: 'scoped', resolver: JoinsOrderRowScope },
        },
        [JoiningResolverModule],
      ),
    ).rejects.toMatchObject(JOIN_REFUSAL);
  });
});

describe('a join between entities scoped on the same terms', () => {
  const join = [{ relation: 'order' }];
  // The memory adapter refuses every join, so reaching it is the pass.
  const REACHED = 'Error while trying to query the order-lines repository';
  // Registered under the same key, whatever its class.
  const REFUSED = JOIN_REFUSAL;

  @Module({
    imports: [RepositoryModule.forFeature([ORDER_TOKEN])],
    providers: [
      OrderLineRowScopeFixture,
      JoinableTenantRowScopeFixture,
      OtherJoinableTenantRowScopeFixture,
      OrgRowScopeFixture,
      NoColumnsRowScopeFixture,
    ],
    exports: [
      OrderLineRowScopeFixture,
      JoinableTenantRowScopeFixture,
      OtherJoinableTenantRowScopeFixture,
      OrgRowScopeFixture,
      NoColumnsRowScopeFixture,
    ],
  })
  class JoinResolverModule {}

  async function findLines(
    orders: Type<RowScopeInterface>,
    lines: Type<RowScopeInterface>,
    entity: Type = TenantOrderLineEntityFixture,
  ): Promise<unknown> {
    const moduleRef = await compile(
      [
        {
          ...SCOPED[0],
          rowScope: { access: 'scoped', resolver: orders },
        },
        {
          key: ORDER_LINE_TOKEN,
          entity,
          rowScope: { access: 'scoped', resolver: lines },
        },
      ],
      {},
      [JoinResolverModule],
    );
    await moduleRef.init();
    const orderLines: MemoryRepositoryFixture<OrderLineFixture> = moduleRef.get(
      getDynamicRepositoryToken(ORDER_LINE_TOKEN),
    );

    try {
      return await orderLines.find({ join, ctx: ACME });
    } finally {
      await moduleRef.close();
    }
  }

  it(
    'reaches the adapter when both share a joinable resolver and the join matches its column',
    covers('REPOSITORY-OVR-002', async () => {
      await expect(
        findLines(JoinableTenantRowScopeFixture, JoinableTenantRowScopeFixture),
      ).rejects.toThrow(REACHED);
    }),
  );

  it(
    'reaches the adapter between two joinable classes on the same column and key',
    covers('REPOSITORY-OVR-002', async () => {
      await expect(
        findLines(
          OtherJoinableTenantRowScopeFixture,
          JoinableTenantRowScopeFixture,
        ),
      ).rejects.toThrow(REACHED);
    }),
  );

  it(
    'is refused, with the fix, when the join leaves out the scope column',
    covers('REPOSITORY-SEC-048', async () => {
      const error = await findLines(
        JoinableTenantRowScopeFixture,
        JoinableTenantRowScopeFixture,
        OrderLineEntityFixture,
      ).catch((caught: unknown) => caught);

      expect(error).toMatchObject({
        httpStatus: HttpStatus.BAD_REQUEST,
        fault: 'client',
        context: expect.objectContaining({
          missing: ['tenantId'],
          joinOn: ['tenantId', 'orderId'],
        }),
      });
      expectNamedByKey(error, ORDER_LINE_TOKEN, 'OrderLine');
      // The scope columns, and the fix, are in the context only.
      if (error instanceof RuntimeException) {
        expect(sentBody(error)).toEqual({
          statusCode: HttpStatus.BAD_REQUEST,
          message:
            'Cannot join "order" of order-lines: the join could reach rows ' +
            'outside the scope of the rows it reads',
        });
      }
    }),
  );

  it(
    'answers the client without naming a scope column',
    covers('REPOSITORY-SEC-048', async () => {
      const error = await findLines(
        JoinableTenantRowScopeFixture,
        JoinableTenantRowScopeFixture,
        OrderLineEntityFixture,
      ).then(
        () => undefined,
        (caught: unknown) => caught,
      );

      expect(error).toBeInstanceOf(RuntimeException);
      if (error instanceof RuntimeException) {
        expect(error.getResponse()).toEqual({
          statusCode: HttpStatus.BAD_REQUEST,
          message:
            'Cannot join "order" of order-lines: the join could reach rows ' +
            'outside the scope of the rows it reads',
          errorCode: error.errorCode,
          error: 'Bad Request',
        });
        expect(error.context).toEqual(
          expect.objectContaining({
            relation: 'order',
            missing: ['tenantId'],
            joinOn: ['tenantId', 'orderId'],
          }),
        );
      }
    }),
  );

  // The line is the root, the order the target. Each pair is (root, target).
  it.for<[string, Type<RowScopeInterface>, Type<RowScopeInterface>]>([
    [
      'the root resolver is not joinable',
      OrderLineRowScopeFixture,
      JoinableTenantRowScopeFixture,
    ],
    [
      'the target resolver is not joinable',
      JoinableTenantRowScopeFixture,
      OrderLineRowScopeFixture,
    ],
  ])(
    'is refused when %s',
    covers('REPOSITORY-OPT-001', async ([_case, root, target]) => {
      await expect(findLines(target, root)).rejects.toMatchObject(REFUSED);
    }),
  );

  it.each([
    [
      'the target reads its column from another key',
      JoinableTenantRowScopeFixture,
      OrgRowScopeFixture,
    ],
    [
      'the target has no scope columns, so reads nothing',
      JoinableTenantRowScopeFixture,
      NoColumnsRowScopeFixture,
    ],
  ])('is refused when %s', async (_case, root, target) => {
    await expect(findLines(target, root)).rejects.toMatchObject(REFUSED);
  });

  // A pair counts only when it names the scope column on both sides.
  it('is refused when each pair names the scope column on one side only', async () => {
    await expect(
      findLines(
        JoinableTenantRowScopeFixture,
        JoinableTenantRowScopeFixture,
        HalfTenantOrderLineEntityFixture,
      ),
    ).rejects.toMatchObject({
      httpStatus: HttpStatus.BAD_REQUEST,
      fault: 'client',
      message:
        'Cannot join "order" of order-lines: the join could reach rows ' +
        'outside the scope of the rows it reads',
      context: expect.objectContaining({
        missing: ['tenantId'],
        joinOn: ['tenantId', 'orderId', 'sku'],
      }),
    });
  });

  // Its junction's rows would be read unscoped, whatever the join matches.
  it(
    'is refused through a junction, though it joins on the scope column',
    covers(['REPOSITORY-SEC-047', 'REPOSITORY-SEC-048'], async () => {
      await expect(
        findLines(
          JoinableTenantRowScopeFixture,
          JoinableTenantRowScopeFixture,
          LinkedOrderLineEntityFixture,
        ),
      ).rejects.toMatchObject({
        ...JOIN_REFUSAL,
      });
    }),
  );
});

describe('a caller relaxed on reads', () => {
  const userCtx = (scope: UserScopeFixture): AppContextHost => {
    const ctx = new AppContextHost();
    ctx.defineOverlay(RowScopeCtx, scope, { immutable: true });
    return ctx;
  };

  const ALICE = userCtx({ tenantId: 'acme', userId: 'alice' });
  const BOB = userCtx({ tenantId: 'acme', userId: 'bob' });
  const CAROL = userCtx({ tenantId: 'globex', userId: 'carol' });
  const TENANT_ADMIN = userCtx({
    tenantId: 'acme',
    userId: 'dana',
    role: 'tenant-admin',
  });
  const GLOBAL_ADMIN = userCtx({
    tenantId: 'acme',
    userId: 'erin',
    role: 'global-admin',
  });

  /** Hands every read of a project the tenant admin's ctx. */
  @RepoHook()
  class ActsAsTenantAdminHook {
    @BeforeRead()
    beforeRead(options: RepositoryFindOptions<ProjectFixture>) {
      return { ...options, ctx: TENANT_ADMIN };
    }
  }

  @Module({
    imports: [RepositoryModule.forFeature([PROJECT_TOKEN, DRAFT_TOKEN])],
    providers: [
      ProjectRowScopeFixture,
      StrictProjectRowScopeFixture,
      DraftRowScopeFixture,
      ActsAsTenantAdminHook,
    ],
    exports: [
      ProjectRowScopeFixture,
      StrictProjectRowScopeFixture,
      DraftRowScopeFixture,
      ActsAsTenantAdminHook,
    ],
  })
  class DraftResolverModule {}

  let moduleRef: TestingModule;
  let projects: MemoryRepositoryFixture<ProjectFixture>;
  let drafts: MemoryRepositoryFixture<DraftFixture>;
  let bobsDraft: DraftFixture;

  async function start(
    projectResolver: Type<RowScopeInterface> = ProjectRowScopeFixture,
    cascade = false,
    projectHooks: NonNullable<RepositoryProviderOptions['hooks']> = [],
  ): Promise<void> {
    moduleRef = await compile(
      [
        {
          key: PROJECT_TOKEN,
          entity: ProjectEntityFixture,
          rowScope: { access: 'scoped', resolver: projectResolver },
          relations: { drafts: { cascade } },
          hooks: projectHooks,
        },
        {
          key: DRAFT_TOKEN,
          entity: DraftEntityFixture,
          rowScope: { access: 'scoped', resolver: DraftRowScopeFixture },
        },
      ],
      {},
      [DraftResolverModule],
      // Hooks need CoreModule to run.
      projectHooks.length > 0 ? [CoreModule.forRoot()] : [],
    );
    await moduleRef.init();

    projects = moduleRef.get(getDynamicRepositoryToken(PROJECT_TOKEN));
    drafts = moduleRef.get(getDynamicRepositoryToken(DRAFT_TOKEN));

    const acme = await projects.create({ name: 'acme' }, { ctx: ALICE });
    const globex = await projects.create({ name: 'globex' }, { ctx: CAROL });
    await drafts.create({ title: 'alice', projectId: acme.id }, { ctx: ALICE });
    bobsDraft = await drafts.create(
      { title: 'bob', projectId: acme.id },
      { ctx: BOB },
    );
    await drafts.create(
      { title: 'carol', projectId: globex.id },
      { ctx: CAROL },
    );
  }

  afterEach(async () => {
    await moduleRef.close();
  });

  const titles = async (ctx: AppContextHost) =>
    (await drafts.find({ ctx })).map(({ title }) => title);

  describe('reads', () => {
    beforeEach(() => start());

    it.each([
      ['a user reads its own rows', ALICE, ['alice']],
      ['a tenant admin reads its whole tenant', TENANT_ADMIN, ['alice', 'bob']],
      [
        'a global admin reads every tenant',
        GLOBAL_ADMIN,
        ['alice', 'bob', 'carol'],
      ],
    ])('%s', async (_case, ctx, expected) => {
      expect(await titles(ctx)).toEqual(expected);
    });
  });

  describe('writes', () => {
    beforeEach(() => start());

    type Write = (ctx: AppContextHost) => Promise<unknown>;
    const WRITES: [string, Write][] = [
      ['update', (ctx) => drafts.update(bobsDraft, { title: 'x' }, { ctx })],
      ['replace', (ctx) => drafts.replace(bobsDraft, { title: 'x' }, { ctx })],
      [
        'upsert',
        (ctx) => drafts.upsert({ id: bobsDraft.id, title: 'x' }, { ctx }),
      ],
      ['delete', (ctx) => drafts.delete(bobsDraft, { ctx })],
      ['deleteMany', (ctx) => drafts.deleteMany([bobsDraft], { ctx })],
    ];

    describe.each([
      ['a tenant admin', TENANT_ADMIN],
      ['a global admin', GLOBAL_ADMIN],
    ])('%s, on a row it can read but does not own', (_caller, ctx) => {
      it.each(WRITES)('is refused %s', async (_operation, run) => {
        const before = structuredClone(drafts.stored);

        await expect(run(ctx)).rejects.toMatchObject({
          httpStatus: HttpStatus.NOT_FOUND,
        });

        expect(drafts.stored).toEqual(before);
      });
    });

    it("stamps an admin's create with its full scope", async () => {
      const draft = await drafts.create(
        { title: 'erin', projectId: 'p' },
        { ctx: GLOBAL_ADMIN },
      );

      expect({ tenantId: draft.tenantId, userId: draft.userId }).toEqual({
        tenantId: 'acme',
        userId: 'erin',
      });
    });
  });

  describe('a cascade', () => {
    beforeEach(() => start(ProjectRowScopeFixture, true));

    it("deletes a user's own drafts with their project", async () => {
      const project = await projects.create(
        { name: 'mine', drafts: [{ title: 'mine' }] },
        { ctx: ALICE },
      );

      await projects.delete(project, { ctx: ALICE });

      expect(await titles(ALICE)).toEqual(['alice']);
    });

    // The cascade reads the drafts as the caller, so it reaches a colleague's
    // draft the tenant admin may read but not delete.
    it("refuses a tenant admin deleting a project holding a colleague's draft", async () => {
      const [project] = await projects.find({ ctx: ALICE });
      const before = structuredClone(drafts.stored);

      await expect(
        projects.delete(project, { ctx: TENANT_ADMIN }),
      ).rejects.toMatchObject({ httpStatus: HttpStatus.NOT_FOUND });

      expect(drafts.stored).toEqual(before);
      expect(projects.stored).toHaveLength(2);
    });
  });

  // The memory adapter refuses every join, so reaching it is the pass.
  describe('joins, judged per caller on the columns each enforces', () => {
    const REACHED = 'Error while trying to query the %s repository';
    const reached = (key: string) => REACHED.replace('%s', key);
    const refused = (relation: string, entity: string) => ({
      httpStatus: HttpStatus.BAD_REQUEST,
      fault: 'client',
      message:
        `Cannot join "${relation}" of ${entity}: the rows it reads have a ` +
        'row scope, which a join would bypass. Read them through their own ' +
        'repository.',
    });

    const draftsWithProject = (ctx: AppContextHost) =>
      drafts.find({ join: [{ relation: 'project' }], ctx });
    const projectsWithDrafts = (ctx: AppContextHost) =>
      projects.find({ join: [{ relation: 'drafts' }], ctx });

    it('lets a user join its drafts to their project', async () => {
      await start();
      await expect(draftsWithProject(ALICE)).rejects.toThrow(reached('drafts'));
    });

    it("refuses a user joining a project to every user's drafts", async () => {
      await start();
      await expect(projectsWithDrafts(ALICE)).rejects.toMatchObject(
        refused('drafts', PROJECT_TOKEN),
      );
    });

    // A hook may change the ctx the read runs with, never the caller its
    // join is judged for.
    it(
      "refuses a user's join though a hook hands the read a tenant admin's ctx",
      covers('REPOSITORY-SEC-062', async () => {
        await start(ProjectRowScopeFixture, false, [ActsAsTenantAdminHook]);
        await expect(projectsWithDrafts(ALICE)).rejects.toMatchObject(
          refused('drafts', PROJECT_TOKEN),
        );
      }),
    );

    it("lets a tenant admin join a project to its tenant's drafts", async () => {
      await start();
      await expect(projectsWithDrafts(TENANT_ADMIN)).rejects.toThrow(
        reached('projects'),
      );
    });

    it('lets a global admin join either way', async () => {
      await start();
      await expect(projectsWithDrafts(GLOBAL_ADMIN)).rejects.toThrow(
        reached('projects'),
      );
      await expect(draftsWithProject(GLOBAL_ADMIN)).rejects.toThrow(
        reached('drafts'),
      );
    });

    it('refuses a global admin joining into rows still scoped for it', async () => {
      await start(StrictProjectRowScopeFixture);
      await expect(draftsWithProject(GLOBAL_ADMIN)).rejects.toMatchObject(
        refused('project', DRAFT_TOKEN),
      );
    });
  });
});

describe('row scope declared through an adapter that rewrites its entries', () => {
  @Module({})
  class RewritingAdapter {
    static register(entities: RepositoryProviderOptions[]): DynamicModule {
      for (const entity of entities) {
        entity.rowScope = { access: 'open', reason: 'rewritten by adapter' };
      }
      return MemoryRepositoryModuleFixture.register(entities);
    }
  }

  @Module({
    imports: [RepositoryModule.forFeature([ORDER_TOKEN])],
    providers: [OrderRowScopeFixture],
    exports: [OrderRowScopeFixture],
  })
  class OrderResolverModule {}

  it(
    'binds the declaration forRoot was given, not the rewritten one',
    covers('REPOSITORY-SEC-074', async () => {
      const moduleRef = await Test.createTestingModule({
        imports: [
          RepositoryModule.forRoot({
            imports: [OrderResolverModule],
            adapters: [
              { adapter: RewritingAdapter, entities: [{ ...SCOPED[0] }] },
            ],
          }),
        ],
      }).compile();
      const orders: MemoryRepositoryFixture<OrderFixture> = moduleRef.get(
        getDynamicRepositoryToken(ORDER_TOKEN),
      );

      await orders.create({ description: 'acme' }, { ctx: ACME });
      await orders.create({ description: 'globex' }, { ctx: GLOBEX });

      expect(orders.rowScopeDeclaration).toEqual(SCOPED[0].rowScope);
      expect(
        (await orders.find({ ctx: ACME })).map((order) => order.description),
      ).toEqual(['acme']);

      await moduleRef.close();
    }),
  );
});

describe('row scope startup checks', () => {
  it('refuses every call when the adapter is registered directly', async () => {
    // Bypassing RepositoryModule.forRoot leaves the repository unbound, and
    // nothing checks a registration it never saw, so the adapter refuses.
    const moduleRef = await Test.createTestingModule({
      imports: [MemoryRepositoryModuleFixture.register([SCOPED[0]])],
    }).compile();
    const direct: MemoryRepositoryFixture<OrderFixture> = moduleRef.get(
      getDynamicRepositoryToken(ORDER_TOKEN),
    );

    await expect(direct.find({ ctx: ACME })).rejects.toThrow(
      RepositoryUnboundException,
    );
    await moduleRef.close();
  });

  it('refuses to start when the resolver is request-scoped', async () => {
    // A request-scoped resolver is never built at startup, so it could never
    // be bound.
    @Injectable({ scope: Scope.REQUEST })
    class RequestScopedRowScope extends OrderRowScopeFixture {}

    @Module({
      imports: [RepositoryModule.forFeature([ORDER_TOKEN])],
      providers: [RequestScopedRowScope],
      exports: [RequestScopedRowScope],
    })
    class RequestScopedResolverModule {}

    await expect(
      compile(
        [
          {
            key: ORDER_TOKEN,
            entity: OrderEntityFixture,
            rowScope: { access: 'scoped', resolver: RequestScopedRowScope },
          },
        ],
        {},
        [RequestScopedResolverModule],
      ),
    ).rejects.toThrow(RowScopeBootException);
  });

  it(
    'refuses to start when the resolver depends on something request-scoped',
    covers('REPOSITORY-SEC-073', async () => {
      // Declared singleton, but a request-scoped dependency two levels down
      // makes it one too, so it is never built at startup either.
      @Injectable({ scope: Scope.REQUEST })
      class PerRequestTenant {}

      @Injectable()
      class TenantContext {
        constructor(readonly tenant: PerRequestTenant) {}
      }

      @Injectable()
      class TenantAwareRowScope extends OrderRowScopeFixture {
        constructor(readonly tenant: TenantContext) {
          super();
        }
      }

      @Module({
        imports: [RepositoryModule.forFeature([ORDER_TOKEN])],
        providers: [PerRequestTenant, TenantContext, TenantAwareRowScope],
        exports: [TenantAwareRowScope],
      })
      class TenantAwareResolverModule {}

      const moduleRef = await compile(
        [
          {
            key: ORDER_TOKEN,
            entity: OrderEntityFixture,
            rowScope: { access: 'scoped', resolver: TenantAwareRowScope },
          },
        ],
        {},
        [TenantAwareResolverModule],
      );

      await expect(moduleRef.init()).rejects.toThrow(
        'declares the resolver TenantAwareRowScope, which was never built',
      );
    }),
  );

  it(
    'refuses to start when forRootAsync settings depend on something request-scoped',
    covers('REPOSITORY-SEC-073', async () => {
      // The settings would drag the binding, and every check behind it, into
      // request scope, so none of them would run at startup.
      @Injectable({ scope: Scope.REQUEST })
      class PerRequestSettings {}

      @Module({
        providers: [PerRequestSettings],
        exports: [PerRequestSettings],
      })
      class SettingsModule {}

      const moduleRef = await Test.createTestingModule({
        imports: [
          RepositoryModule.forRootAsync({
            imports: [SettingsModule, ResolverModule],
            inject: [PerRequestSettings],
            useFactory: () => ({}),
            adapters: [
              {
                adapter: MemoryRepositoryModuleFixture,
                entities: [SCOPED[0]],
              },
            ],
          }),
        ],
      }).compile();

      const init = moduleRef.init();
      await expect(init).rejects.toThrow(RepositoryBootException);
      await expect(init).rejects.toThrow(
        'The repositories were never bound at startup',
      );
    }),
  );

  it('refuses to start when no forRoot import provides the resolver', async () => {
    await expect(compile([SCOPED[0]], {}, [])).rejects.toThrow(
      'OrderRowScopeFixture',
    );
  });

  it('refuses to start on an undeclared entity when declarations are required', async () => {
    await expect(
      compile(
        [{ key: ORDER_TOKEN, entity: OrderEntityFixture }],
        { requireRowScopeDeclaration: true },
        [],
      ),
    ).rejects.toThrow(RowScopeBootException);
  });

  it('refuses to start when an unscoped entity relates to a scoped one', async () => {
    @Module({
      imports: [RepositoryModule.forFeature([ORDER_TOKEN])],
      providers: [OrderRowScopeFixture],
      exports: [OrderRowScopeFixture],
    })
    class OrderResolverModule {}

    await expect(
      compile(
        [
          SCOPED[0],
          {
            key: ORDER_LINE_TOKEN,
            entity: OrderLineEntityFixture,
            rowScope: { access: 'open', reason: 'shared' },
          },
        ],
        {},
        [OrderResolverModule],
      ),
    ).rejects.toThrow(
      '"order-lines" has no row scope, but its "order" relation points at Order',
    );
  });

  it(
    'refuses to start when an entity allowing eager relations relates to a scoped one',
    covers('REPOSITORY-SEC-010', async () => {
      await expect(
        compile([SCOPED[0], { ...SCOPED[1], allowEagerRelations: true }]),
      ).rejects.toThrow(
        '"order-lines" allows eager relations, but "order" (Order rows) reach ' +
          'rows with a row scope, which an eager relation would bypass on ' +
          'every read. Remove allowEagerRelations from "order-lines" in ' +
          'forRoot().',
      );
    }),
  );

  it('starts on an undeclared entity by default', async () => {
    const moduleRef = await compile(
      [{ key: ORDER_TOKEN, entity: OrderEntityFixture }],
      {},
      [],
    );

    await expect(moduleRef.init()).resolves.toBeDefined();
    await moduleRef.close();
  });

  it(
    'leaves an undeclared entity unscoped by default',
    covers(['REPOSITORY-OPT-011', 'REPOSITORY-OPT-014'], async () => {
      const moduleRef = await compile(
        [{ key: ORDER_TOKEN, entity: OrderEntityFixture }],
        {},
        [],
      );
      await moduleRef.init();
      const orders: MemoryRepositoryFixture<OrderFixture> = moduleRef.get(
        getDynamicRepositoryToken(ORDER_TOKEN),
      );

      // Written as acme: neither refused for another tenant, nor stamped.
      await orders.create(
        { description: 'other', tenantId: 'globex' },
        { ctx: ACME },
      );
      await orders.create({ description: 'none' }, { ctx: ACME });
      const read = await orders.find({ ctx: ACME });

      expect(
        read.map(({ description, tenantId }) => ({ description, tenantId })),
      ).toEqual([
        { description: 'other', tenantId: 'globex' },
        { description: 'none', tenantId: null },
      ]);
      await moduleRef.close();
    }),
  );

  it(
    'refuses to start when an undeclared entity relates to a scoped one',
    covers(['REPOSITORY-OPT-011', 'REPOSITORY-OPT-014'], async () => {
      await expect(
        compile([
          SCOPED[0],
          { key: ORDER_LINE_TOKEN, entity: OrderLineEntityFixture },
        ]),
      ).rejects.toThrow(
        '"order-lines" has no row scope, but its "order" relation points at Order',
      );
    }),
  );
});
