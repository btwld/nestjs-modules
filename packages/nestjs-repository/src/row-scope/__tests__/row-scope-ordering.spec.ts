import { covers } from '@tsyche/assurance-ledger/covers';

import { type PlainLiteralObject, type Type } from '@nestjs/common';

import {
  AppContextHost,
  type DeepPartial,
  RuntimeException,
} from '@bitwild/nestjs-core';

import {
  columnFixture,
  targetColumnsFixture,
} from '../../__fixtures__/column-metadata.fixture.js';
import { SoftDeletedImmutableException } from '../../exceptions/soft-deleted-immutable.exception.js';
import { RepoHookMethodKey } from '../../hooks/repository-hook.decorators.js';
import { type RepositoryMetadataInterface } from '../../repository/interfaces/repository-metadata.interface.js';
import {
  type RepositoryDeleteOneOptions,
  type RepositoryDeleteOptions,
  type RepositoryFindOneOptions,
  type RepositoryFindOptions,
  type RepositoryRestoreOptions,
  type RepositoryUpsertOptions,
} from '../../repository/interfaces/repository-options.interface.js';
import { type WhereClause } from '../../repository/interfaces/where-clause.interface.js';
import {
  attachRowScope,
  bindRepository,
  RepositoryAdapter,
} from '../../repository/repository-adapter.js';
import { RowScopeUnboundException } from '../exceptions/row-scope-unbound.exception.js';
import { RowScopeCtx } from '../interfaces/row-scope-context.interface.js';
import {
  type RowScopeInterface,
  type RowScopeQueryParams,
  type RowScopeWriteParams,
} from '../interfaces/row-scope.interface.js';
import { RowScopeOperation } from '../row-scope.types.js';

interface Row extends PlainLiteralObject {
  id: string;
  name: string;
  dateDeleted: Date | null;
}

class RowClass {
  declare id: string;
  declare name: string;
  declare dateDeleted: Date | null;
}

/** Passes everything through untouched, recording what it was asked. */
class RecordingRowScope implements RowScopeInterface {
  readonly queries: {
    operation: string;
    options: PlainLiteralObject;
    ctx: PlainLiteralObject | undefined;
    scope: PlainLiteralObject | undefined;
  }[] = [];
  readonly writes: RowScopeWriteParams[] = [];

  scopeQuery<Options extends { where?: WhereClause }>(
    params: RowScopeQueryParams<Options>,
  ): Options {
    const { operation, options, ctx, scope } = params;
    this.queries.push({ operation, options, ctx, scope });
    return options;
  }

  scopeWrite<Value extends PlainLiteralObject>(
    params: RowScopeWriteParams<Value>,
  ): Value {
    this.writes.push(params);
    return params.value;
  }
}

class PassthroughRowScope implements RowScopeInterface {
  scopeQuery<Options extends { where?: WhereClause }>(
    params: RowScopeQueryParams<Options>,
  ): Options {
    return params.options;
  }

  scopeWrite<Value extends PlainLiteralObject>(
    params: RowScopeWriteParams<Value>,
  ): Value {
    return params.value;
  }
}

class TestAdapter extends RepositoryAdapter<Row> {
  readonly metadata: RepositoryMetadataInterface<Row> = {
    name: 'Row',
    type: RowClass as Type<Row>,
    urn: 'urn:memory:Row',
    columns: [
      { name: 'id', isPrimary: true, isRemoveDate: false, isVersion: false },
      { name: 'name', isPrimary: false, isRemoveDate: false, isVersion: false },
      {
        name: 'dateDeleted',
        isPrimary: false,
        isRemoveDate: true,
        isVersion: false,
      },
    ],
    // Declared so the relation-stripping on write paths has something to
    // strip; no row fixture carries it unless a test adds it.
    relations: [
      {
        name: 'peer',
        targetEntity: 'Row',
        targetUrn: 'urn:memory:Row',
        targetColumns: [
          ...targetColumnsFixture('id', 'name', 'peerId'),
          columnFixture('dateDeleted', { isRemoveDate: true }),
        ],
        cardinality: 'one',
        on: { from: 'peerId', to: 'id' },
      },
    ],
  };

  /** What `doFindOne` returns — stands in for the row already in the table. */
  existing: Row | null = null;

  readonly findOneCalls: RepositoryFindOneOptions<Row>[] = [];
  readonly adapterCalls: { operation: string; payload: unknown }[] = [];

  protected async doFind(options?: RepositoryFindOptions<Row>): Promise<Row[]> {
    this.adapterCalls.push({
      operation: RowScopeOperation.FIND,
      payload: options,
    });
    return [];
  }
  protected async doFindOne(
    options: RepositoryFindOneOptions<Row>,
  ): Promise<Row | null> {
    this.findOneCalls.push(options);
    return this.existing;
  }
  protected async doCount(): Promise<number> {
    return 0;
  }
  protected async doFindAndCount(): Promise<[Row[], number]> {
    return [[], 0];
  }
  protected async doCreate(entity: DeepPartial<Row>): Promise<Row> {
    return this.toRow(entity);
  }
  protected async doCreateMany(entities: DeepPartial<Row>[]): Promise<Row[]> {
    return entities.map((e) => this.toRow(e));
  }
  protected async doUpdate(entity: Row): Promise<Row> {
    return entity;
  }
  protected async doUpsert(
    entity: DeepPartial<Row>,
    _options?: RepositoryUpsertOptions,
  ): Promise<Row> {
    this.adapterCalls.push({
      operation: RowScopeOperation.UPSERT,
      payload: entity,
    });
    return this.toRow(entity);
  }
  protected async doReplace(entity: Row): Promise<Row> {
    return entity;
  }
  protected async doDelete(
    entity: Row,
    _options?: RepositoryDeleteOneOptions,
  ): Promise<Row> {
    return entity;
  }
  protected async doDeleteMany(
    entities: Row[],
    _options?: RepositoryDeleteOptions,
  ): Promise<Row[]> {
    return entities;
  }
  protected async doSoftDelete(
    entity: Row,
    _options?: RepositoryDeleteOneOptions,
  ): Promise<Row> {
    this.adapterCalls.push({
      operation: RowScopeOperation.SOFT_DELETE,
      payload: entity,
    });
    return entity;
  }
  protected async doRestore(
    entity: Row,
    _options?: RepositoryRestoreOptions,
  ): Promise<Row> {
    this.adapterCalls.push({
      operation: RowScopeOperation.RESTORE,
      payload: entity,
    });
    return entity;
  }

  toRow(entityLike: DeepPartial<Row>): Row {
    return Object.assign(new RowClass(), entityLike) as Row;
  }
}

const row = (overrides: Partial<Row> = {}): Row => ({
  id: 'row-1',
  name: 'original',
  dateDeleted: null,
  ...overrides,
});

const scopedTo = (resolver: Type<RowScopeInterface>) =>
  ({ access: 'scoped', resolver }) as const;

/** A context carrying an immutable RowScopeCtx, as an interceptor would build. */
const callerCtx = (tenantId = 'acme'): AppContextHost => {
  const ctx = new AppContextHost();
  ctx.defineOverlay(RowScopeCtx, { tenantId }, { immutable: true });
  return ctx;
};

describe('row scope ordering guarantees', () => {
  let repo: TestAdapter;
  let rowScope: RecordingRowScope;

  beforeEach(() => {
    repo = new TestAdapter('rows');
    rowScope = new RecordingRowScope();
    bindRepository(repo, { rowScope: scopedTo(RecordingRowScope) });
    attachRowScope(repo, rowScope);
  });

  describe('softDelete of an already soft-deleted row', () => {
    beforeEach(() => {
      repo.existing = row({ dateDeleted: new Date() });
    });

    it(
      'still consults the resolver, even though the write is a no-op',
      covers('REPOSITORY-SEC-039', async () => {
        await repo.softDelete(row({ dateDeleted: new Date() }));

        expect(rowScope.writes.map((w) => w.operation)).toEqual([
          RowScopeOperation.SOFT_DELETE,
        ]);
        // The idempotent early return means the adapter is never reached —
        // which is exactly why the resolver has to be consulted before it.
        expect(repo.adapterCalls).toEqual([]);
      }),
    );

    it('leaves relations out before the resolver sees the row', async () => {
      // This branch returns before the permeator, so it is the one write path
      // that reduces the row itself rather than inheriting it. A relation here
      // would let the resolver identify a different row than the one the
      // caller named.
      await repo.softDelete({
        ...row({ dateDeleted: new Date() }),
        peer: { id: 'another-row' },
      });

      expect(rowScope.writes[0]?.value.peer).toBeUndefined();
      expect(rowScope.writes[0]?.target?.peer).toBeUndefined();
    });

    it('lets the resolver refuse a row the caller cannot touch', async () => {
      class Refusing extends PassthroughRowScope {
        scopeWrite<Value extends PlainLiteralObject>(
          _params: RowScopeWriteParams<Value>,
        ): Value {
          throw new SoftDeletedImmutableException('Row');
        }
      }
      const refusingRepo = new TestAdapter('rows');
      bindRepository(refusingRepo, { rowScope: scopedTo(Refusing) });
      attachRowScope(refusingRepo, new Refusing());
      refusingRepo.existing = row({ dateDeleted: new Date() });

      await expect(
        refusingRepo.softDelete(row({ dateDeleted: new Date() })),
      ).rejects.toThrow(SoftDeletedImmutableException);
    });
  });

  describe('restore of a row that is not deleted', () => {
    it(
      'still consults the resolver, even though the write is a no-op',
      covers('REPOSITORY-SEC-039', async () => {
        repo.existing = row();

        await repo.restore(row());

        expect(rowScope.writes.map((w) => w.operation)).toEqual([
          RowScopeOperation.RESTORE,
        ]);
        expect(repo.adapterCalls).toEqual([]);
      }),
    );

    it('lets the resolver refuse a row the caller cannot touch', async () => {
      class Refusing extends PassthroughRowScope {
        scopeWrite<Value extends PlainLiteralObject>(
          _params: RowScopeWriteParams<Value>,
        ): Value {
          throw new SoftDeletedImmutableException('Row');
        }
      }
      const refusingRepo = new TestAdapter('rows');
      bindRepository(refusingRepo, { rowScope: scopedTo(Refusing) });
      attachRowScope(refusingRepo, new Refusing());
      refusingRepo.existing = row();

      await expect(refusingRepo.restore(row())).rejects.toThrow(
        SoftDeletedImmutableException,
      );
    });

    it(
      'is decided from the stored row, not the caller’s copy',
      covers('REPOSITORY-SEC-039', async () => {
        // The caller's copy says live; the stored row was deleted since.
        repo.existing = row({ dateDeleted: new Date() });

        await repo.restore(row());

        expect(repo.findOneCalls).toEqual([
          expect.objectContaining({
            where: { field: 'id', operator: 'eq', value: 'row-1' },
            withDeleted: true,
          }),
        ]);
        expect(repo.adapterCalls.map(({ operation }) => operation)).toEqual([
          RowScopeOperation.RESTORE,
        ]);
      }),
    );
  });

  describe('a write onto a soft-deleted row', () => {
    // The row passed was read live; the stored one was soft deleted since.
    const writes: [string, (target: TestAdapter) => Promise<unknown>][] = [
      ['update', (target) => target.update(row(), { name: 'next' })],
      ['replace', (target) => target.replace(row(), { name: 'next' })],
      ['upsert', (target) => target.upsert({ id: 'row-1', name: 'next' })],
    ];

    it.for(writes)(
      '%s is refused once the resolver lets it through',
      covers('REPOSITORY-SEC-005', async ([_name, write]) => {
        repo.existing = row({ dateDeleted: new Date() });

        await expect(write(repo)).rejects.toThrow(
          SoftDeletedImmutableException,
        );
        expect(rowScope.writes).toHaveLength(1);
        expect(repo.adapterCalls).toEqual([]);
      }),
    );

    it.for(writes)(
      "%s lets the resolver refuse first, so it can't reveal a foreign row",
      covers('REPOSITORY-SEC-005', async ([_name, write]) => {
        class NotFound extends PassthroughRowScope {
          scopeWrite<Value extends PlainLiteralObject>(): Value {
            throw new RuntimeException({
              message: 'Row not found',
              httpStatus: 404,
            });
          }
        }
        const scopedRepo = new TestAdapter('rows');
        bindRepository(scopedRepo, { rowScope: scopedTo(NotFound) });
        attachRowScope(scopedRepo, new NotFound());
        scopedRepo.existing = row({ dateDeleted: new Date() });

        await expect(write(scopedRepo)).rejects.toMatchObject({
          httpStatus: 404,
        });
      }),
    );
  });

  describe("upsert's target lookup", () => {
    it('hands the resolver the stored row the key names', async () => {
      repo.existing = row();

      await repo.upsert({ id: 'row-1', name: 'next' });

      expect(rowScope.writes[0]?.operation).toBe(RowScopeOperation.UPSERT);
      expect(rowScope.writes[0]?.target).toEqual(row());
    });

    it('hands the resolver no target when the key names nothing', async () => {
      repo.existing = null;

      await repo.upsert({ id: 'row-new', name: 'next' });

      expect(rowScope.writes[0]?.target).toBeUndefined();
    });

    it('reads the row once, unscoped, so a resolver can tell absent from foreign', async () => {
      repo.existing = row();

      await repo.upsert({ id: 'row-1', name: 'next' });

      expect(repo.findOneCalls).toHaveLength(1);
      expect(rowScope.queries).toEqual([]);
    });
  });

  describe('ctx is passed through, not rewritten', () => {
    it('hands the adapter whatever the resolver returned, including its ctx', async () => {
      const replacement = new AppContextHost();
      class Substituting extends PassthroughRowScope {
        scopeQuery<Options extends { where?: WhereClause }>(
          params: RowScopeQueryParams<Options>,
        ): Options {
          return { ...params.options, ctx: replacement };
        }
      }
      const substitutingRepo = new TestAdapter('rows');
      bindRepository(substitutingRepo, { rowScope: scopedTo(Substituting) });
      attachRowScope(substitutingRepo, new Substituting());

      await substitutingRepo.find({ ctx: callerCtx() });

      // The framework does not touch the return — this is the resolver's
      // choice reaching the adapter, not a framework override.
      expect(substitutingRepo.adapterCalls[0]?.payload).toEqual({
        ctx: replacement,
      });
    });

    it('hands the resolver the ctx the adapter will run under', async () => {
      const ctx = callerCtx();

      await repo.find({ ctx });

      expect(rowScope.queries[0]?.ctx).toEqual(ctx);
    });
  });

  describe('scope comes from the RowScopeCtx overlay', () => {
    it(
      'resolves the overlay for reads',
      covers(
        ['REPOSITORY-SEC-041', 'REPOSITORY-FEAT-021', 'REPOSITORY-FEAT-035'],
        async () => {
          await repo.find({ ctx: callerCtx('acme') });

          expect(rowScope.queries[0]?.scope).toEqual({ tenantId: 'acme' });
        },
      ),
    );

    it(
      'resolves the overlay for writes',
      covers('REPOSITORY-SEC-041', async () => {
        await repo.softDelete(row(), { ctx: callerCtx('acme') });

        expect(rowScope.writes[0]?.scope).toEqual({ tenantId: 'acme' });
      }),
    );

    it("holds only the overlay's own values, nothing else on the context", async () => {
      await repo.find({ ctx: callerCtx('acme') });

      const scope = rowScope.queries[0]?.scope;
      expect(scope && 'withRowScope' in scope).toBe(false);
    });

    it('is undefined when no overlay was attached, leaving the resolver to fail closed', async () => {
      await repo.find({ ctx: new AppContextHost() });

      expect(rowScope.queries[0]?.scope).toBeUndefined();
    });

    it('is undefined when there is no ctx at all', async () => {
      await repo.find({});

      expect(rowScope.queries[0]?.scope).toBeUndefined();
    });

    // `find({})` above still hands the adapter an options object, and
    // `AppContextHost.from({})` mints a host from it. These pin the case where
    // `options.ctx` is genuinely `undefined`, which takes a different branch
    // inside the adapter's ambient-context construction. Covered for every
    // operation family, because the scope input is read per method and a guard
    // verified on one has twice turned out not to hold for its siblings.
    // Asserting the resolver ran is the load-bearing half: `queries[0]?.scope`
    // is `undefined` both when the scope is absent and when the resolver was
    // never consulted, so these would pass against an adapter that skipped
    // scoping entirely on a ctx-less call.
    describe('with no options object at all', () => {
      it(
        'leaves a read unscoped rather than inventing a scope',
        covers('REPOSITORY-OPT-009', async () => {
          await repo.find();

          expect(rowScope.queries).toHaveLength(1);
          expect(rowScope.queries[0]?.scope).toBeUndefined();
        }),
      );

      it(
        'leaves count unscoped',
        covers('REPOSITORY-OPT-009', async () => {
          await repo.count();

          expect(rowScope.queries).toHaveLength(1);
          expect(rowScope.queries[0]?.scope).toBeUndefined();
        }),
      );

      it(
        'leaves a write unscoped',
        covers('REPOSITORY-OPT-009', async () => {
          await repo.create(row());

          expect(rowScope.writes).toHaveLength(1);
          expect(rowScope.writes[0]?.scope).toBeUndefined();
        }),
      );

      it(
        'leaves a delete unscoped',
        covers('REPOSITORY-OPT-009', async () => {
          await repo.delete(row());

          expect(rowScope.writes).toHaveLength(1);
          expect(rowScope.writes[0]?.scope).toBeUndefined();
        }),
      );
    });
  });

  describe('declared but unbound', () => {
    it(
      'refuses reads rather than running them unscoped',
      covers('REPOSITORY-SEC-040', async () => {
        const declared = new TestAdapter('rows');
        bindRepository(declared, { rowScope: scopedTo(PassthroughRowScope) });

        await expect(declared.find({})).rejects.toThrow(
          RowScopeUnboundException,
        );
        expect(declared.adapterCalls).toEqual([]);
      }),
    );

    it(
      'refuses writes rather than running them unscoped',
      covers('REPOSITORY-SEC-040', async () => {
        const declared = new TestAdapter('rows');
        bindRepository(declared, { rowScope: scopedTo(PassthroughRowScope) });

        await expect(declared.softDelete(row())).rejects.toThrow(
          RowScopeUnboundException,
        );
      }),
    );

    it('serves normally once a resolver is bound', async () => {
      const declared = new TestAdapter('rows');
      bindRepository(declared, { rowScope: scopedTo(PassthroughRowScope) });
      attachRowScope(declared, new PassthroughRowScope());

      await expect(declared.find({})).resolves.toEqual([]);
    });

    it(
      'does not refuse an entity declared open',
      covers('REPOSITORY-FEAT-021', async () => {
        const openRepo = new TestAdapter('rows');
        bindRepository(openRepo, {
          rowScope: { access: 'open', reason: 'shared reference data' },
        });

        await expect(openRepo.find({})).resolves.toEqual([]);
      }),
    );
  });

  describe('a hook that reassigns options.ctx', () => {
    /**
     * Stands in for a `beforeRead` hook returning `{ ...options, ctx: other }`,
     * where `other` carries a different tenant. `runHooks` is what the
     * permeator calls, so overriding it produces the same post-hook payload a
     * real hook would.
     */
    class CtxRewritingAdapter extends TestAdapter {
      readonly foreignCtx = callerCtx('someone-else');

      protected async runHooks<T>(
        methodKey: Parameters<TestAdapter['runHooks']>[0],
        payload: T,
      ): Promise<T> {
        if (methodKey === RepoHookMethodKey.BEFORE_READ && payload) {
          return { ...payload, ctx: this.foreignCtx };
        }
        return payload;
      }
    }

    let rewriting: CtxRewritingAdapter;

    beforeEach(() => {
      rewriting = new CtxRewritingAdapter('rows');
      bindRepository(rewriting, { rowScope: scopedTo(RecordingRowScope) });
      attachRowScope(rewriting, rowScope);
    });

    it(
      'cannot change which principal the resolver enforces against',
      covers('REPOSITORY-SEC-041', async () => {
        await rewriting.find({ ctx: callerCtx('acme') });

        // The hook swapped in a context scoped to someone else; scope was
        // already resolved from the caller's, before hooks ran.
        expect(rowScope.queries[0]?.scope).toEqual({ tenantId: 'acme' });
      }),
    );

    it('does change the ctx the operation runs under, which is its business', async () => {
      await rewriting.find({ ctx: callerCtx('acme') });

      expect(rowScope.queries[0]?.ctx).toEqual(rewriting.foreignCtx);
      expect(rewriting.adapterCalls[0]?.payload).toEqual({
        ctx: rewriting.foreignCtx,
      });
    });

    it('cannot reach the ctx a write resolver is handed', async () => {
      // Writes never route `options` through the permeator — only the value —
      // so `params.ctx` on a write is the caller's own. That is what makes a
      // resolver's visibility read join the caller's transaction, and it is
      // asserted here so a refactor cannot quietly change it.
      class WriteHookAdapter extends TestAdapter {
        protected async runHooks<T>(
          _methodKey: Parameters<TestAdapter['runHooks']>[0],
          payload: T,
        ): Promise<T> {
          if (payload && typeof payload === 'object') {
            return { ...payload, ctx: callerCtx('someone-else') };
          }
          return payload;
        }
      }
      const writeRepo = new WriteHookAdapter('rows');
      bindRepository(writeRepo, { rowScope: scopedTo(RecordingRowScope) });
      attachRowScope(writeRepo, rowScope);
      const ctx = callerCtx('acme');

      await writeRepo.softDelete(row(), { ctx });

      expect(rowScope.writes[0]?.ctx).toEqual(ctx);
      expect(rowScope.writes[0]?.scope).toEqual({ tenantId: 'acme' });
    });

    it('cannot establish a scope by attaching the overlay itself', async () => {
      class LateScopeAdapter extends TestAdapter {
        protected async runHooks<T>(
          methodKey: Parameters<TestAdapter['runHooks']>[0],
          payload: T,
        ): Promise<T> {
          if (methodKey === RepoHookMethodKey.BEFORE_READ && payload) {
            return { ...payload, ctx: callerCtx('smuggled') };
          }
          return payload;
        }
      }
      const late = new LateScopeAdapter('rows');
      bindRepository(late, { rowScope: scopedTo(RecordingRowScope) });
      attachRowScope(late, rowScope);

      // Caller had no scope attached, so there is none — a hook cannot supply
      // one after the fact.
      await late.find({ ctx: new AppContextHost() });

      expect(rowScope.queries[0]?.scope).toBeUndefined();
    });

    it('cannot establish a scope on a call that had no ctx at all', async () => {
      // The sibling above hands in an empty host; this one hands in nothing,
      // which reaches the adapter's ambient-context construction by a
      // different branch. The `log` assertion is here because the rewrite is
      // the whole premise: a test that never confirmed the hook ran would pass
      // on an adapter that silently stopped calling hooks.
      const log: string[] = [];

      class LateScopeNoCtxAdapter extends TestAdapter {
        protected async runHooks<T>(
          methodKey: Parameters<TestAdapter['runHooks']>[0],
          payload: T,
        ): Promise<T> {
          if (methodKey === RepoHookMethodKey.BEFORE_READ && payload) {
            log.push(methodKey);
            return { ...payload, ctx: callerCtx('smuggled') };
          }
          return payload;
        }
      }
      const late = new LateScopeNoCtxAdapter('rows');
      bindRepository(late, { rowScope: scopedTo(RecordingRowScope) });
      attachRowScope(late, rowScope);

      await late.find();

      expect(log).toEqual([RepoHookMethodKey.BEFORE_READ]);
      expect(rowScope.queries).toHaveLength(1);
      expect(rowScope.queries[0]?.scope).toBeUndefined();
    });
  });
});
