import { covers } from '@tsyche/assurance-ledger/covers';
import { describe, expect, it } from 'vitest';

import { type PlainLiteralObject, type Type } from '@nestjs/common';

import { type DeepPartial } from '@concepta/nestjs-core';

import { EntityAlreadyExistsException } from '../../exceptions/entity-already-exists.exception.js';
import { RelationWriteException } from '../../exceptions/relation-write.exception.js';
import { type RepositoryMetadataInterface } from '../interfaces/repository-metadata.interface.js';
import {
  type RepositoryCreateOptions,
  type RepositoryFindOneOptions,
} from '../interfaces/repository-options.interface.js';
import { bindRepository, RepositoryAdapter } from '../repository-adapter.js';

// ─── Fixtures ────────────────────────────────────────────────────────────────

interface Row extends PlainLiteralObject {
  id: string;
  accountId: string;
  name: string;
}

class RowClass {
  declare id: string;
  declare accountId: string;
  declare name: string;
}

const COLUMN = (name: string, isPrimary = false) => ({
  name,
  isPrimary,
  isRemoveDate: false,
  isVersion: false,
});

/**
 * Adapter whose `doFindOne` answers from a fixed set of rows, so the create
 * guard can be exercised without a driver.
 *
 * `primary` picks the primary column, and the `account` relation's foreign
 * key is the `accountId` column.
 */
class TestAdapter extends RepositoryAdapter<Row> {
  readonly metadata: RepositoryMetadataInterface<Row>;
  readonly reads: RepositoryFindOneOptions<Row>[] = [];
  readonly written: DeepPartial<Row>[] = [];

  constructor(
    private readonly rows: Row[],
    primary: 'id' | 'accountId' = 'id',
  ) {
    super('row');
    bindRepository(this, {});
    this.metadata = {
      name: 'Row',
      type: RowClass as Type<Row>,
      urn: 'urn:memory:Row',
      columns: [
        COLUMN('id', primary === 'id'),
        COLUMN('accountId', primary === 'accountId'),
        COLUMN('name'),
      ],
      relations: [
        {
          name: 'account',
          targetEntity: 'Account',
          targetUrn: 'urn:memory:Account',
          targetColumns: [COLUMN('id', true)],
          cardinality: 'one',
          on: { from: 'accountId', to: 'id' },
          foreignKey: [{ from: 'accountId', to: 'id' }],
        },
      ],
    };
  }

  protected async doFindOne(
    options: RepositoryFindOneOptions<Row>,
  ): Promise<Row | null> {
    this.reads.push(options);

    const where = Reflect.get(options, 'where') ?? {};
    const conditions = Reflect.get(where, 'conditions') ?? [where];

    return (
      this.rows.find((row) =>
        conditions.every(
          (condition: PlainLiteralObject) =>
            row[condition.field] === condition.value,
        ),
      ) ?? null
    );
  }

  protected async doCreate(entity: DeepPartial<Row>): Promise<Row> {
    this.written.push(entity);
    return this.toRow(entity);
  }

  protected async doCreateMany(
    entities: DeepPartial<Row>[],
    _options?: RepositoryCreateOptions,
  ): Promise<Row[]> {
    this.written.push(...entities);
    return entities.map((entity) => this.toRow(entity));
  }

  // Unused by these specs, but required by the abstract base.
  protected async doFind(): Promise<Row[]> {
    return [];
  }
  protected async doCount(): Promise<number> {
    return 0;
  }
  protected async doFindAndCount(): Promise<[Row[], number]> {
    return [[], 0];
  }
  protected async doUpdate(entity: Row): Promise<Row> {
    return entity;
  }
  protected async doUpsert(entity: DeepPartial<Row>): Promise<Row> {
    return this.toRow(entity);
  }
  protected async doReplace(entity: Row): Promise<Row> {
    return entity;
  }
  protected async doDelete(entity: Row): Promise<Row> {
    return entity;
  }
  protected async doDeleteMany(entities: Row[]): Promise<Row[]> {
    return entities;
  }
  protected async doSoftDelete(entity: Row): Promise<Row> {
    return entity;
  }
  protected async doRestore(entity: Row): Promise<Row> {
    return entity;
  }

  toRow(entityLike: DeepPartial<Row>): Row {
    return Object.assign(new RowClass(), entityLike);
  }
}

const EXISTING: Row = { id: 'row-1', accountId: 'acct-1', name: 'Existing' };

// ─── Specs ───────────────────────────────────────────────────────────────────

describe('create guard', () => {
  it(
    'refuses a create whose primary key already names a row',
    covers('REPOSITORY-SEC-004', async () => {
      const adapter = new TestAdapter([EXISTING]);

      await expect(
        adapter.create({ id: EXISTING.id, name: 'Hijacked' }),
      ).rejects.toThrow(EntityAlreadyExistsException);
      expect(adapter.written).toEqual([]);
    }),
  );

  it(
    'refuses through createMany, before anything is written',
    covers('REPOSITORY-SEC-004', async () => {
      const adapter = new TestAdapter([EXISTING]);

      await expect(
        adapter.createMany([
          { name: 'Innocent' },
          { id: EXISTING.id, name: 'Hijacked' },
        ]),
      ).rejects.toThrow(EntityAlreadyExistsException);
      expect(adapter.written).toEqual([]);
    }),
  );

  it(
    'refuses a createMany naming one new key twice, before anything is written',
    covers('REPOSITORY-SEC-004', async () => {
      const adapter = new TestAdapter([]);

      await expect(
        adapter.createMany([
          { id: 'row-2', name: 'First' },
          { id: 'row-2', name: 'Second' },
        ]),
      ).rejects.toThrow(EntityAlreadyExistsException);
      expect(adapter.written).toEqual([]);
    }),
  );

  it('allows a createMany naming distinct new keys and values with none', async () => {
    const adapter = new TestAdapter([]);

    await adapter.createMany([
      { id: 'row-2', name: 'First' },
      { id: 'row-3', name: 'Second' },
      { name: 'Third' },
      { name: 'Fourth' },
    ]);

    expect(adapter.written.map(({ name }) => name)).toEqual([
      'First',
      'Second',
      'Third',
      'Fourth',
    ]);
  });

  it(
    'allows a create with no primary key, without reading',
    covers(['REPOSITORY-SEC-004', 'REPOSITORY-FEAT-011'], async () => {
      const adapter = new TestAdapter([EXISTING]);

      await expect(adapter.create({ name: 'New' })).resolves.toMatchObject({
        name: 'New',
      });
      expect(adapter.reads).toEqual([]);
    }),
  );

  it('allows a create whose primary key names no row', async () => {
    const adapter = new TestAdapter([EXISTING]);

    await expect(
      adapter.create({ id: 'row-2', name: 'New' }),
    ).resolves.toMatchObject({ id: 'row-2' });
  });

  it(
    'reads with withDeleted — a soft-deleted row still holds its key',
    covers('REPOSITORY-SEC-004', async () => {
      const adapter = new TestAdapter([EXISTING]);

      await adapter.create({ id: 'row-2', name: 'New' });

      expect(adapter.reads[0]).toEqual(
        expect.objectContaining({ withDeleted: true }),
      );
    }),
  );

  describe('a primary key that is also a join column', () => {
    it(
      'refuses a key supplied through the relation object',
      covers('REPOSITORY-SEC-001', async () => {
        const adapter = new TestAdapter([EXISTING], 'accountId');

        await expect(
          adapter.create({
            account: { id: EXISTING.accountId },
            name: 'Hijack',
          }),
        ).rejects.toThrow(RelationWriteException);
        expect(adapter.reads).toEqual([]);
        expect(adapter.written).toEqual([]);
      }),
    );

    it(
      'reads the key column',
      covers('REPOSITORY-SEC-004', async () => {
        const adapter = new TestAdapter([EXISTING], 'accountId');

        await expect(
          adapter.create({ accountId: EXISTING.accountId, name: 'Hijack' }),
        ).rejects.toThrow(EntityAlreadyExistsException);
      }),
    );
  });
});
