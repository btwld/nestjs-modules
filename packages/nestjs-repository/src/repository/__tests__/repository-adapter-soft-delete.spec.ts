import { covers } from '@tsyche/assurance-ledger/covers';

import { type PlainLiteralObject } from '@nestjs/common';

import { AppContextHost } from '@bitwild/nestjs-core';

import { SoftDeletedImmutableException } from '../../exceptions/soft-deleted-immutable.exception.js';
import { bindRepository } from '../repository-adapter.js';

import {
  type TestEntity,
  TestEntityClass,
  TrackingTestRepositoryAdapter,
} from './fixtures/test-repository-adapter.fixture.js';

// ─── Fixtures ───────────────────────────────────────────────────────────────

function softDeletedEntity(): TestEntity {
  const entity = new TestEntityClass();
  entity.id = '1';
  entity.version = 1;
  entity.dateDeleted = new Date();
  return entity;
}

function liveEntity(): TestEntity {
  const entity = new TestEntityClass();
  entity.id = '1';
  entity.version = 1;
  entity.dateDeleted = null;
  return entity;
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('RepositoryAdapter soft-deleted immutability', () => {
  let adapter: TrackingTestRepositoryAdapter;

  beforeEach(() => {
    adapter = new TrackingTestRepositoryAdapter('test-entity');
    bindRepository(adapter, {});
  });

  describe('update', () => {
    it('should reject a soft-deleted entity without calling doUpdate', async () => {
      await expect(
        adapter.update(softDeletedEntity(), { name: 'x' }),
      ).rejects.toThrow(SoftDeletedImmutableException);

      expect(adapter.doUpdateCalls).toEqual(0);
    });

    it('should allow a live entity', async () => {
      const result = await adapter.update(liveEntity(), { name: 'x' });

      expect(adapter.doUpdateCalls).toEqual(1);
      expect(result.name).toEqual('x');
    });
  });

  describe('replace', () => {
    it('should reject a soft-deleted entity without calling doReplace', async () => {
      await expect(
        adapter.replace(softDeletedEntity(), { name: 'x' }),
      ).rejects.toThrow(SoftDeletedImmutableException);

      expect(adapter.doReplaceCalls).toEqual(0);
    });
  });

  // The row passed was read live; the stored one was soft deleted since.
  describe('a row soft deleted after it was read', () => {
    it.for<[string, Partial<TestEntity>]>([
      ['update', { name: 'x' }],
      ['replace', { name: 'x' }],
      ['update', { dateDeleted: null }],
      ['replace', { name: 'x', dateDeleted: null }],
    ])(
      'is refused by %s with %o, without calling the adapter’s write',
      covers('REPOSITORY-SEC-005', async ([op, data]) => {
        adapter.findOneResult = softDeletedEntity();

        await expect(
          op === 'update'
            ? adapter.update(liveEntity(), data)
            : adapter.replace(liveEntity(), data),
        ).rejects.toThrow(SoftDeletedImmutableException);

        expect(adapter.doFindOneCalls).toEqual([
          {
            where: { field: 'id', operator: 'eq', value: '1' },
            withDeleted: true,
            ctx: undefined,
          },
        ]);
        expect(adapter.doUpdateCalls + adapter.doReplaceCalls).toEqual(0);
      }),
    );

    // The copy may be the stale one: the stored row was restored since.
    it.for(['update', 'replace'])(
      'is refused by %s when the row passed is, without reading the stored one',
      covers('REPOSITORY-SEC-005', async (op) => {
        adapter.findOneResult = liveEntity();

        await expect(
          op === 'update'
            ? adapter.update(softDeletedEntity(), { name: 'x' })
            : adapter.replace(softDeletedEntity(), { name: 'x' }),
        ).rejects.toThrow(SoftDeletedImmutableException);

        expect(adapter.doFindOneCalls).toEqual([]);
        expect(adapter.doUpdateCalls + adapter.doReplaceCalls).toEqual(0);
      }),
    );

    it.for(['update', 'replace'])(
      'lets %s write a row that is still live',
      covers('REPOSITORY-SEC-005', async (op) => {
        adapter.findOneResult = liveEntity();

        await (op === 'update'
          ? adapter.update(liveEntity(), { name: 'x' })
          : adapter.replace(liveEntity(), { name: 'x' }));

        expect(adapter.doUpdateCalls + adapter.doReplaceCalls).toEqual(1);
      }),
    );

    // The ctx carries the caller's transaction, which the read must be in to
    // be atomic with the write.
    it.for<[string, (ctx: PlainLiteralObject) => Promise<TestEntity>]>([
      ['update', (ctx) => adapter.update(liveEntity(), { name: 'x' }, { ctx })],
      [
        'replace',
        (ctx) => adapter.replace(liveEntity(), { name: 'x' }, { ctx }),
      ],
      ['upsert', (ctx) => adapter.upsert({ id: '1', name: 'x' }, { ctx })],
    ])(
      'is looked for by %s with the caller’s ctx',
      covers('REPOSITORY-SEC-005', async ([_op, write]) => {
        const ctx = new AppContextHost();

        await write(ctx);

        expect(adapter.doFindOneCalls).toHaveLength(1);
        expect(adapter.doFindOneCalls[0].ctx).toBe(ctx);
      }),
    );
  });

  describe('a row passed without its delete date', () => {
    const withoutDeleteDate = (): TestEntity => {
      const entity = new TestEntityClass();
      entity.id = '1';
      entity.version = 1;
      return entity;
    };

    it('is refused by update, without calling doUpdate', async () => {
      await expect(
        adapter.update(withoutDeleteDate(), { name: 'x' }),
      ).rejects.toThrow('Pass the row as read, with its delete date');

      expect(adapter.doUpdateCalls).toEqual(0);
    });

    it('is refused by replace, without calling doReplace', async () => {
      await expect(
        adapter.replace(withoutDeleteDate(), { name: 'x' }),
      ).rejects.toThrow('Pass the row as read, with its delete date');

      expect(adapter.doReplaceCalls).toEqual(0);
    });

    it('is refused by softDelete, without calling doSoftDelete', async () => {
      await expect(adapter.softDelete(withoutDeleteDate())).rejects.toThrow(
        'Pass the row as read, with its delete date',
      );

      expect(adapter.doSoftDeleteCalls).toEqual(0);
    });
  });

  describe('upsert', () => {
    /** Rewrites the payload's primary key, as a `@BeforeUpsert` hook can. */
    class KeyRewritingAdapter extends TrackingTestRepositoryAdapter {
      protected override async runHooks<T>(
        _methodKey: Parameters<TrackingTestRepositoryAdapter['runHooks']>[0],
        payload: T,
      ): Promise<T> {
        if (payload && typeof payload === 'object') {
          return { ...payload, id: 'deleted-row' };
        }
        return payload;
      }
    }

    it.for<[string, Partial<TestEntity>]>([
      ['a different key', { id: 'live-row', name: 'x' }],
      ['no key', { name: 'x' }],
    ])(
      'should check the row a hook names, when the caller named %s',
      covers('REPOSITORY-SEC-005', async ([_case, payload]) => {
        const rewriting = new KeyRewritingAdapter('test-entity');
        bindRepository(rewriting, {});
        rewriting.findOneResult = softDeletedEntity();

        await expect(rewriting.upsert(payload)).rejects.toThrow(
          SoftDeletedImmutableException,
        );

        expect(rewriting.doFindOneCalls.map((call) => call.where)).toEqual([
          { field: 'id', operator: 'eq', value: 'deleted-row' },
        ]);
        expect(rewriting.doUpsertCalls).toEqual(0);
      }),
    );

    it(
      'should reject when the existing row at the primary key is soft-deleted',
      covers('REPOSITORY-SEC-005', async () => {
        adapter.findOneResult = softDeletedEntity();

        await expect(adapter.upsert({ id: '1', name: 'x' })).rejects.toThrow(
          SoftDeletedImmutableException,
        );

        expect(adapter.doUpsertCalls).toEqual(0);
      }),
    );

    it(
      'should reject one setting the delete date back to null',
      covers('REPOSITORY-SEC-005', async () => {
        adapter.findOneResult = softDeletedEntity();

        await expect(
          adapter.upsert({ id: '1', name: 'x', dateDeleted: null }),
        ).rejects.toThrow(SoftDeletedImmutableException);

        expect(adapter.doUpsertCalls).toEqual(0);
      }),
    );

    it(
      'should check the existing row with withDeleted: true',
      covers('REPOSITORY-SEC-005', async () => {
        adapter.findOneResult = null;

        await adapter.upsert({ id: '1', name: 'x' });

        expect(adapter.doFindOneCalls).toHaveLength(1);
        expect(adapter.doFindOneCalls[0].withDeleted).toEqual(true);
      }),
    );

    it('should skip the existing-row check when no primary key is supplied', async () => {
      await adapter.upsert({ name: 'x' });

      expect(adapter.doFindOneCalls).toHaveLength(0);
      expect(adapter.doUpsertCalls).toEqual(1);
    });

    it(
      'should allow upsert when no existing row is found',
      covers('REPOSITORY-FEAT-013', async () => {
        adapter.findOneResult = null;

        const result = await adapter.upsert({ id: 'new-id', name: 'x' });

        expect(adapter.doUpsertCalls).toEqual(1);
        expect(result.name).toEqual('x');
      }),
    );
  });

  describe('softDelete', () => {
    it('should no-op on an already-soft-deleted entity', async () => {
      adapter.findOneResult = softDeletedEntity();
      const entity = softDeletedEntity();

      const result = await adapter.softDelete(entity);

      expect(result).toBe(entity);
      expect(adapter.doSoftDeleteCalls).toEqual(0);
    });

    it(
      'should soft delete a stored row restored since the caller read it deleted',
      covers('REPOSITORY-SEC-039', async () => {
        adapter.findOneResult = liveEntity();

        await adapter.softDelete(softDeletedEntity());

        expect(adapter.doSoftDeleteCalls).toEqual(1);
      }),
    );

    it(
      'should no-op on a stored row deleted since the caller read it live',
      covers('REPOSITORY-SEC-039', async () => {
        adapter.findOneResult = softDeletedEntity();
        const entity = liveEntity();

        const result = await adapter.softDelete(entity);

        expect(result).toBe(entity);
        expect(adapter.doSoftDeleteCalls).toEqual(0);
        expect(adapter.doFindOneCalls).toEqual([
          expect.objectContaining({
            where: { field: 'id', operator: 'eq', value: '1' },
            withDeleted: true,
          }),
        ]);
      }),
    );

    it(
      'should delegate to doSoftDelete for a live entity',
      covers('REPOSITORY-FEAT-015', async () => {
        const result = await adapter.softDelete(liveEntity());

        expect(adapter.doSoftDeleteCalls).toEqual(1);
        expect(result.dateDeleted).not.toBeNull();
      }),
    );
  });

  describe('on an entity with no soft-delete column', () => {
    class NoDeleteDateAdapter extends TrackingTestRepositoryAdapter {
      override readonly metadata = {
        ...new TrackingTestRepositoryAdapter('test-entity').metadata,
        columns: new TrackingTestRepositoryAdapter(
          'test-entity',
        ).metadata.columns.filter((column) => !column.isRemoveDate),
      };
    }

    it.for<[string, (a: NoDeleteDateAdapter) => Promise<TestEntity>]>([
      ['softDelete', (a: NoDeleteDateAdapter) => a.softDelete(liveEntity())],
      ['restore', (a: NoDeleteDateAdapter) => a.restore(liveEntity())],
    ])(
      'should refuse %s before the adapter',
      covers('REPOSITORY-INV-001', async ([operation, run]) => {
        const noDeleteDate = new NoDeleteDateAdapter('test-entity');
        bindRepository(noDeleteDate, {});

        await expect(run(noDeleteDate)).rejects.toThrow(
          expect.objectContaining({
            message: `Cannot ${operation} test-entity: the entity has no soft-delete column`,
            fault: 'usage',
          }),
        );
        expect(noDeleteDate.doSoftDeleteCalls).toEqual(0);
        expect(noDeleteDate.doRestoreCalls).toEqual(0);
      }),
    );
  });
});
