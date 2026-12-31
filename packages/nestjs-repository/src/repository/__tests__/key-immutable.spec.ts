import { covers } from '@tsyche/assurance-ledger/covers';
import { describe, expect, it } from 'vitest';

import { type PlainLiteralObject } from '@nestjs/common';

import { type DeepPartial } from '@bitwild/nestjs-core';

import { InvalidColumnValueException } from '../../exceptions/invalid-column-value.exception.js';
import { PrimaryKeyImmutableException } from '../../exceptions/primary-key-immutable.exception.js';
import { RelationWriteException } from '../../exceptions/relation-write.exception.js';
import { type RepositoryMetadataInterface } from '../interfaces/repository-metadata.interface.js';
import { type RepositoryUpdateOptions } from '../interfaces/repository-options.interface.js';
import { bindRepository, RepositoryAdapter } from '../repository-adapter.js';

// ─── Fixtures ────────────────────────────────────────────────────────────────

type Row = PlainLiteralObject;

/** Carries an index signature so it satisfies `Type<PlainLiteralObject>`. */
class RowClass {
  [key: string]: unknown;
}

const column = (name: string, isPrimary = false) => ({
  name,
  isPrimary,
  isRemoveDate: false,
  isVersion: false,
});

const metadataOf = (columns: ReturnType<typeof column>[]) => ({
  name: 'Row',
  type: RowClass,
  urn: 'urn:memory:Row',
  columns,
});

/**
 * Records what reached the adapter, so a refusal can be distinguished from a
 * write that happened to target the right row anyway.
 */
class TestAdapter extends RepositoryAdapter<Row> {
  readonly metadata: RepositoryMetadataInterface<Row>;
  readonly updated: DeepPartial<Row>[] = [];
  readonly replaced: DeepPartial<Row>[] = [];

  constructor(primary: 'id' | 'accountId' | 'none' = 'id') {
    super('row');
    bindRepository(this, {});
    this.metadata = {
      ...metadataOf([
        column('id', primary === 'id'),
        column('accountId', primary === 'accountId'),
        column('name'),
        { ...column('dateDeleted'), isRemoveDate: true },
      ]),
      relations: [
        {
          name: 'account',
          targetEntity: 'Account',
          targetUrn: 'urn:memory:Account',
          targetColumns: [column('id', true)],
          cardinality: 'one',
          on: { from: 'accountId', to: 'id' },
          foreignKey: [{ from: 'accountId', to: 'id' }],
        },
      ],
    };
  }

  readonly mergeBases: Row[] = [];

  protected async doUpdate(
    entity: Row,
    data: DeepPartial<Row>,
    _options?: RepositoryUpdateOptions,
  ): Promise<Row> {
    this.mergeBases.push(entity);
    this.updated.push(data);
    return this.toRow(data);
  }

  protected async doReplace(
    entity: Row,
    data: DeepPartial<Row>,
    _options?: RepositoryUpdateOptions,
  ): Promise<Row> {
    this.mergeBases.push(entity);
    this.replaced.push(data);
    return this.toRow(data);
  }

  // Unused here, but required by the abstract base.
  protected async doFind(): Promise<Row[]> {
    return [];
  }
  protected async doFindOne(): Promise<Row | null> {
    return null;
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
    return entities.map((entity) => this.toRow(entity));
  }
  protected async doUpsert(entity: DeepPartial<Row>): Promise<Row> {
    return this.toRow(entity);
  }
  readonly removed: Row[] = [];

  protected async doDelete(entity: Row): Promise<Row> {
    this.removed.push(entity);
    return entity;
  }
  protected async doDeleteMany(entities: Row[]): Promise<Row[]> {
    this.removed.push(...entities);
    return entities;
  }
  protected async doSoftDelete(entity: Row): Promise<Row> {
    this.removed.push(entity);
    return entity;
  }
  protected async doRestore(entity: Row): Promise<Row> {
    this.removed.push(entity);
    return entity;
  }

  toRow(entityLike: DeepPartial<Row>): Row {
    return Object.assign(new RowClass(), entityLike);
  }
}

const EXISTING: Row = {
  id: 'row-1',
  accountId: 'acct-1',
  name: 'Existing',
  dateDeleted: null,
};

// ─── Specs ───────────────────────────────────────────────────────────────────

describe('primary key immutability on update and replace', () => {
  it(
    'refuses an update whose data names a different row',
    covers('REPOSITORY-SEC-003', async () => {
      const adapter = new TestAdapter();

      await expect(
        adapter.update(EXISTING, { id: 'row-2', name: 'Redirected' }),
      ).rejects.toThrow(PrimaryKeyImmutableException);
      expect(adapter.updated).toEqual([]);
    }),
  );

  it(
    'refuses a replace whose data names a different row',
    covers('REPOSITORY-SEC-003', async () => {
      const adapter = new TestAdapter();

      await expect(
        adapter.replace(EXISTING, { id: 'row-2', name: 'Redirected' }),
      ).rejects.toThrow(PrimaryKeyImmutableException);
      expect(adapter.replaced).toEqual([]);
    }),
  );

  it('names the primary column', async () => {
    const adapter = new TestAdapter('accountId');

    // The structured context rather than the message prose: the columns are
    // the contract, the wording is not.
    await expect(
      adapter.update(EXISTING, { id: 'row-2', accountId: 'acct-2' }),
    ).rejects.toMatchObject({
      context: { columns: ['accountId'] },
    });
  });

  it(
    'allows data that repeats the same primary key',
    covers(['REPOSITORY-SEC-003', 'REPOSITORY-FEAT-012'], async () => {
      const adapter = new TestAdapter();

      await adapter.update(EXISTING, { id: EXISTING.id, name: 'Renamed' });

      expect(adapter.updated).toEqual([{ id: EXISTING.id, name: 'Renamed' }]);
    }),
  );

  it(
    'compares a binary primary key by its bytes',
    covers('REPOSITORY-SEC-003', async () => {
      const adapter = new TestAdapter();
      const entity: Row = { ...EXISTING, id: Buffer.from([1, 2]) };

      await adapter.update(entity, {
        id: Buffer.from([1, 2]),
        name: 'Renamed',
      });
      await expect(
        adapter.update(entity, { id: Buffer.from([1, 3]) }),
      ).rejects.toThrow(PrimaryKeyImmutableException);

      expect(adapter.updated).toHaveLength(1);
    }),
  );

  it(
    'compares a date primary key by its time',
    covers('REPOSITORY-SEC-003', async () => {
      const adapter = new TestAdapter();
      const entity: Row = { ...EXISTING, id: new Date(1000) };

      await adapter.update(entity, { id: new Date(1000), name: 'Renamed' });
      await expect(
        adapter.update(entity, { id: new Date(2000) }),
      ).rejects.toThrow(PrimaryKeyImmutableException);

      expect(adapter.updated).toHaveLength(1);
    }),
  );

  it('allows data that does not mention the primary key', async () => {
    const adapter = new TestAdapter();

    await adapter.update(EXISTING, { name: 'Renamed' });

    expect(adapter.updated).toEqual([{ name: 'Renamed' }]);
  });

  it('does not mutate the caller entity while probing', async () => {
    const adapter = new TestAdapter();
    const entity: Row = { ...EXISTING };

    await expect(adapter.update(entity, { id: 'row-2' })).rejects.toThrow(
      PrimaryKeyImmutableException,
    );
    expect(entity).toEqual(EXISTING);
  });

  // This fixture's `merge` copies properties as given, so nothing but the
  // repository stands between the relation object and the adapter.
  it.for<[string, (a: TestAdapter, data: Row) => Promise<Row>]>([
    ['update', (a: TestAdapter, data: Row) => a.update(EXISTING, data)],
    ['replace', (a: TestAdapter, data: Row) => a.replace(EXISTING, data)],
  ])(
    'refuses on %s a key sent through a relation object',
    covers('REPOSITORY-SEC-001', async ([_n, run]) => {
      const adapter = new TestAdapter('accountId');

      await expect(run(adapter, { account: { id: 'acct-2' } })).rejects.toThrow(
        RelationWriteException,
      );
      expect(adapter.updated).toEqual([]);
      expect(adapter.replaced).toEqual([]);
    }),
  );

  describe('a relation on the entity argument', () => {
    // An adapter resolves a column from its relation object in preference to
    // the column's own scalar, so a relation on the stored row would decide
    // which row the write lands on, whatever the scalar says. It never reaches
    // the adapter, leaving the scalar to decide.
    it.for<[string, (a: TestAdapter, e: Row) => Promise<Row>]>([
      ['update', (a: TestAdapter, e: Row) => a.update(e, { name: 'Renamed' })],
      [
        'replace',
        (a: TestAdapter, e: Row) => a.replace(e, { name: 'Renamed' }),
      ],
    ])(
      'is left out of %s',
      covers('REPOSITORY-SEC-002', async ([_name, run]) => {
        const adapter = new TestAdapter();

        await run(adapter, { ...EXISTING, account: { id: 'acct-9' } });

        expect(adapter.mergeBases.map((row) => Object.keys(row))).toEqual([
          Object.keys(EXISTING),
        ]);
      }),
    );
  });

  // A date or binary key can be changed without replacing it, so the row a
  // hook is handed shares it with the caller's row even when copied.
  describe('a hook that changes a key’s own value', () => {
    class InPlaceAdapter extends TestAdapter {
      protected override async runHooks<T>(
        _methodKey: Parameters<TestAdapter['runHooks']>[0],
        payload: T,
      ): Promise<T> {
        const rows: unknown[] = Array.isArray(payload) ? payload : [payload];
        for (const row of rows) {
          const key: unknown =
            row && typeof row === 'object' ? Reflect.get(row, 'id') : undefined;
          if (key instanceof Date) key.setTime(2000);
          if (key instanceof Uint8Array) key[0] = 9;
        }
        return payload;
      }
    }

    const keys: [string, () => unknown][] = [
      ['date', () => new Date(1000)],
      ['binary', () => new Uint8Array([1, 2])],
    ];
    const removals: [string, (a: TestAdapter, e: Row) => Promise<unknown>][] = [
      ['delete', (a, e) => a.delete(e)],
      ['deleteMany', (a, e) => a.deleteMany([e])],
      ['softDelete', (a, e) => a.softDelete(e)],
      ['restore', (a, e) => a.restore(e)],
    ];

    it.for(
      removals.flatMap(([op, run]) =>
        keys.map(([kind, key]) => ({ op, run, kind, key })),
      ),
    )(
      'is refused on $op of a row with a $kind key',
      covers('REPOSITORY-SEC-003', async ({ run, key }) => {
        const adapter = new InPlaceAdapter();

        await expect(run(adapter, { ...EXISTING, id: key() })).rejects.toThrow(
          PrimaryKeyImmutableException,
        );
        expect(adapter.removed).toEqual([]);
      }),
    );
  });

  describe('a hook that rewrites the primary key', () => {
    // The guard runs inside the permeator's callback, so it sees the payload
    // hooks produced rather than the one the caller passed. A hook is trusted
    // code, but redirecting a write onto another row is a repository-level
    // error whatever wrote it — and on a scoped entity it would be the scope
    // refusal that surfaced instead, blaming the caller for the hook's edit.
    // Overriding `runHooks` is what the permeator calls, so this produces the
    // same post-hook payload a real `@BeforeUpdate` would.
    class HookRewritingAdapter extends TestAdapter {
      protected async runHooks<T>(
        _methodKey: Parameters<TestAdapter['runHooks']>[0],
        payload: T,
      ): Promise<T> {
        if (payload && typeof payload === 'object') {
          return { ...payload, id: 'row-2' };
        }
        return payload;
      }
    }

    it.for<[string, (a: HookRewritingAdapter) => Promise<Row>]>([
      [
        'update',
        (a: HookRewritingAdapter) => a.update(EXISTING, { name: 'X' }),
      ],
      [
        'replace',
        (a: HookRewritingAdapter) => a.replace(EXISTING, { name: 'X' }),
      ],
    ])(
      'is refused on %s, though the caller named no key',
      covers('REPOSITORY-SEC-003', async ([_n, run]) => {
        const adapter = new HookRewritingAdapter();

        await expect(run(adapter)).rejects.toThrow(
          PrimaryKeyImmutableException,
        );
        expect(adapter.updated).toEqual([]);
        expect(adapter.replaced).toEqual([]);
      }),
    );
  });

  describe('a payload whose key changes between reads', () => {
    class AccessorAdapter extends TestAdapter {
      protected async runHooks<T>(
        _methodKey: Parameters<TestAdapter['runHooks']>[0],
        payload: T,
      ): Promise<T> {
        if (!payload || typeof payload !== 'object') return payload;
        let reads = 0;
        return Object.defineProperty({ ...payload }, 'id', {
          enumerable: true,
          get: () => (reads++ === 0 ? EXISTING.id : 'row-2'),
        });
      }
    }

    it.for<[string, (a: AccessorAdapter) => Promise<Row>]>([
      ['update', (a: AccessorAdapter) => a.update(EXISTING, { name: 'X' })],
      ['replace', (a: AccessorAdapter) => a.replace(EXISTING, { name: 'X' })],
    ])(
      'writes on %s the key the check saw',
      covers('REPOSITORY-SEC-003', async ([_n, run]) => {
        const adapter = new AccessorAdapter();

        await run(adapter);

        expect([...adapter.updated, ...adapter.replaced]).toEqual([
          { id: EXISTING.id, name: 'X' },
        ]);
      }),
    );
  });

  it('leaves an entity with no primary key columns alone', async () => {
    const adapter = new TestAdapter('none');

    await adapter.update(EXISTING, { id: 'row-2', name: 'Whatever' });

    expect(adapter.updated).toEqual([{ id: 'row-2', name: 'Whatever' }]);
  });
});

describe('the delete family pins the row the entity argument names', () => {
  // These operations act on the entity itself rather than on separate data.
  // The hazard is the one update and replace face: an adapter resolves a
  // column from its relation object in preference to the column's own scalar,
  // so the resolver's pre-check and the statement the adapter runs could name
  // different rows. A relation on the entity is left out before either sees
  // it.
  const PLANTED: Row = { ...EXISTING, account: { id: 'acct-9' } };

  it.for<[string, (a: TestAdapter, e: Row) => Promise<unknown>]>([
    ['delete', (a: TestAdapter, e: Row) => a.delete(e)],
    ['softDelete', (a: TestAdapter, e: Row) => a.softDelete(e)],
    ['restore', (a: TestAdapter, e: Row) => a.restore(e)],
    ['deleteMany', (a: TestAdapter, e: Row) => a.deleteMany([e])],
  ])(
    '%s hands the adapter no relation property',
    covers('REPOSITORY-SEC-002', async ([_name, run]) => {
      const adapter = new TestAdapter();

      await run(adapter, { ...PLANTED });

      expect(adapter.removed.map((row) => Object.keys(row))).toEqual([
        Object.keys(EXISTING),
      ]);
    }),
  );

  it.for<[string, unknown]>([
    ['an object', { id: 'row-9' }],
    ['a function', () => 'row-9'],
  ])(
    'refuses %s in a key column of the entity',
    covers('REPOSITORY-SEC-002', async ([_case, key]) => {
      const adapter = new TestAdapter();

      await expect(adapter.delete({ ...EXISTING, id: key })).rejects.toThrow(
        InvalidColumnValueException,
      );
      expect(adapter.removed).toEqual([]);
    }),
  );

  it(
    'leaves out a property that is not a column',
    covers('REPOSITORY-SEC-002', async () => {
      const adapter = new TestAdapter();

      // An entity class built with `new` carries what its constructor sets.
      await adapter.delete({ ...EXISTING, featured: false });

      expect(adapter.removed.map((row) => Object.keys(row))).toEqual([
        Object.keys(EXISTING),
      ]);
    }),
  );

  it(
    'leaves off a property with no value, without mutating the caller',
    covers('REPOSITORY-SEC-002', async () => {
      const adapter = new TestAdapter();
      const entity: Row = { ...EXISTING, unset: undefined };

      await adapter.delete(entity);

      expect(adapter.removed.map((row) => Object.keys(row))).toEqual([
        Object.keys(EXISTING),
      ]);
      expect(Object.keys(entity)).toContain('unset');
    }),
  );
});
