import { covers } from '@tsyche/assurance-ledger/covers';

import { type PlainLiteralObject } from '@nestjs/common';

import { RuntimeException } from '@bitwild/nestjs-core';

import { columnFixture } from '../../__fixtures__/column-metadata.fixture.js';
import {
  EMPLOYEE_COLUMNS,
  EMPLOYEE_METADATA,
  type EmployeeFixture,
} from '../../__fixtures__/relation/employee.fixture.js';
import { RecordingRepositoryFixture } from '../../__fixtures__/relation/recording-repository.fixture.js';
import { InvalidColumnValueException } from '../../exceptions/invalid-column-value.exception.js';
import { PrimaryKeyImmutableException } from '../../exceptions/primary-key-immutable.exception.js';
import { RelationWriteException } from '../../exceptions/relation-write.exception.js';
import { UnknownColumnException } from '../../exceptions/unknown-column.exception.js';
import {
  type RowScopeInterface,
  type RowScopeQueryParams,
  type RowScopeWriteParams,
} from '../../row-scope/interfaces/row-scope.interface.js';
import { type RepositoryMetadataInterface } from '../interfaces/repository-metadata.interface.js';
import { type WhereClause } from '../interfaces/where-clause.interface.js';
import { attachRowScope, bindRepository } from '../repository-adapter.js';

const employee: EmployeeFixture = { id: 'e1' };

/** Employees with a delete date, so the whole delete family applies. */
class SoftDeletingRepository extends RecordingRepositoryFixture {
  override readonly metadata: RepositoryMetadataInterface<EmployeeFixture> = {
    ...EMPLOYEE_METADATA,
    columns: [
      ...EMPLOYEE_COLUMNS,
      columnFixture('dateDeleted', { isRemoveDate: true }),
    ],
  };
}

/** A write naming the stored row `row`, by each verb that names one. */
const NAMING_WRITES: [
  string,
  (repo: RecordingRepositoryFixture, row: EmployeeFixture) => Promise<unknown>,
][] = [
  ['update', (repo, row) => repo.update(row, { name: 'x' })],
  ['replace', (repo, row) => repo.replace(row, { name: 'x' })],
  ['delete', (repo, row) => repo.delete(row)],
  ['deleteMany', (repo, row) => repo.deleteMany([row])],
  ['softDelete', (repo, row) => repo.softDelete({ ...row, dateDeleted: null })],
  ['restore', (repo, row) => repo.restore(row)],
];

async function refusal(write: Promise<unknown>): Promise<unknown> {
  return write.then(
    () => undefined,
    (caught: unknown) => caught,
  );
}

async function expectRefused(
  write: Promise<unknown>,
  relation: string,
  foreignKey: string[],
): Promise<void> {
  const error = await refusal(write);
  expect(error).toBeInstanceOf(RelationWriteException);
  if (error instanceof RelationWriteException) {
    expect(error.context).toEqual(
      expect.objectContaining({
        entityKey: 'employees',
        entityName: 'Employee',
        relation,
        foreignKey,
      }),
    );
    expect(error.httpStatus).toBe(400);
  }
}

describe('relations in write payloads', () => {
  it.for<[string, string, unknown, string[]]>([
    ['an owning relation object', 'department', { id: 'd1' }, ['departmentId']],
    ['an owning relation as a bare key', 'department', 'd1', ['departmentId']],
    ['an owning relation as null', 'department', null, ['departmentId']],
    ['a one-to-many', 'reports', [{ id: 'e2' }], []],
    ['an empty one-to-many', 'reports', [], []],
    ['a one-to-many as null', 'reports', null, []],
    ['an inverse relation', 'badge', { id: 'b1' }, []],
  ])(
    'refuses %s',
    covers(
      'REPOSITORY-SEC-001',
      async ([_case, relation, value, foreignKey]) => {
        const repo = new RecordingRepositoryFixture('employees');
        bindRepository(repo, {});

        await expectRefused(
          repo.update(employee, { [relation]: value }),
          relation,
          foreignKey,
        );
        expect(repo.written).toEqual([]);
      },
    ),
  );

  it(
    'names the foreign key column to send instead',
    covers('REPOSITORY-SEC-001', async () => {
      const repo = new RecordingRepositoryFixture('employees');
      bindRepository(repo, {});

      await expect(
        repo.create({ id: 'e1', department: { id: 'd1' } }),
      ).rejects.toThrow('send its foreign key departmentId instead');
    }),
  );

  it('writes an owning relation through its foreign key column', async () => {
    const repo = new RecordingRepositoryFixture('employees');
    bindRepository(repo, {});

    await repo.create({ id: 'e1', departmentId: 'd1' });

    expect(repo.written).toEqual([{ id: 'e1', departmentId: 'd1' }]);
  });

  it('names no column for a foreign key held only by its relation', async () => {
    class MentoredRepository extends RecordingRepositoryFixture {
      override readonly metadata: RepositoryMetadataInterface<EmployeeFixture> =
        {
          ...EMPLOYEE_METADATA,
          relations: [
            {
              name: 'mentor',
              targetEntity: 'Employee',
              targetUrn: 'urn:memory:Employee',
              targetColumns: EMPLOYEE_COLUMNS,
              cardinality: 'one',
              on: { from: 'mentor', to: 'id' },
              foreignKey: [{ from: 'mentor', to: 'id' }],
            },
          ],
        };
    }
    const repo = new MentoredRepository('employees');
    bindRepository(repo, {});

    await expectRefused(repo.update(employee, { mentor: 'e2' }), 'mentor', []);
  });

  // TypeORM reads an object in a join column as the related row and writes
  // its key, so the checks above the adapter would read a different value.
  const objectKeys: [string, PlainLiteralObject, string][] = [
    ['a foreign key', { id: 'e1', departmentId: { id: 'd2' } }, 'departmentId'],
    ['a primary key', { id: { id: 'e9' } }, 'id'],
  ];

  it.for(objectKeys)(
    'refuses an object in %s column',
    covers('REPOSITORY-SEC-001', async ([_case, body, column]) => {
      const repo = new RecordingRepositoryFixture('employees');
      bindRepository(repo, {});

      const error = await refusal(repo.create(body));

      expect(error).toBeInstanceOf(InvalidColumnValueException);
      if (error instanceof InvalidColumnValueException) {
        expect(error.context.properties).toEqual([column]);
      }
      expect(repo.written).toEqual([]);
    }),
  );

  it.for<[string, Buffer | Date]>([
    ['binary', Buffer.from([1, 2])],
    ['a date', new Date('2026-01-01')],
  ])(
    'accepts %s as a key value',
    covers('REPOSITORY-SEC-001', async ([_case, departmentId]) => {
      const repo = new RecordingRepositoryFixture('employees');
      bindRepository(repo, {});

      await repo.create({ id: 'e1', departmentId });

      expect(repo.written).toEqual([{ id: 'e1', departmentId }]);
    }),
  );

  it('does not modify the caller’s payload', async () => {
    const repo = new RecordingRepositoryFixture('employees');
    bindRepository(repo, {});
    const payload = { id: 'e1', department: undefined };

    await repo.create(payload);

    expect(payload).toEqual({ id: 'e1', department: undefined });
    expect(Object.keys(payload)).toEqual(['id', 'department']);
  });

  it('ignores a relation that is undefined', async () => {
    const repo = new RecordingRepositoryFixture('employees');
    bindRepository(repo, {});

    await repo.update(employee, {
      department: undefined,
      reports: undefined,
      name: 'x',
    });

    expect(repo.written.map((data) => Object.keys(data))).toEqual([['name']]);
  });

  describe('every write entry point', () => {
    it.for<[string, (repo: RecordingRepositoryFixture) => Promise<unknown>]>([
      [
        'create',
        (repo: RecordingRepositoryFixture) =>
          repo.create({ id: 'e1', department: { id: 'd1' } }),
      ],
      [
        'createMany',
        (repo: RecordingRepositoryFixture) =>
          repo.createMany([
            { id: 'e1' },
            { id: 'e2', department: { id: 'd1' } },
          ]),
      ],
      [
        'upsert',
        (repo: RecordingRepositoryFixture) =>
          repo.upsert({ id: 'e1', department: { id: 'd1' } }),
      ],
      [
        'update',
        (repo: RecordingRepositoryFixture) =>
          repo.update(employee, { department: { id: 'd1' } }),
      ],
      [
        'replace',
        (repo: RecordingRepositoryFixture) =>
          repo.replace(employee, { department: { id: 'd1' } }),
      ],
    ])(
      'refuses on %s before the adapter is reached',
      covers(
        ['REPOSITORY-SEC-001', 'REPOSITORY-OPT-022'],
        async ([_op, write]) => {
          const repo = new RecordingRepositoryFixture('employees');
          bindRepository(repo, {});

          await expectRefused(write(repo), 'department', ['departmentId']);
          expect(repo.written).toEqual([]);
        },
      ),
    );
  });

  describe('only the entity’s own columns reach the adapter', () => {
    /**
     * An adapter may read a relation from a key other than its name (TypeORM
     * reads a lazy relation from `__reports__`), so anything that is not a
     * column is refused rather than passed on.
     */
    it(
      'refuses a property that is not a column',
      covers('REPOSITORY-SEC-001', async () => {
        const repo = new RecordingRepositoryFixture('employees');
        bindRepository(repo, {});
        const body: PlainLiteralObject = {
          id: 'e1',
          __reports__: [{ id: 'e2' }],
        };

        const error = await refusal(repo.create(body));

        expect(error).toBeInstanceOf(UnknownColumnException);
        if (error instanceof UnknownColumnException) {
          expect(error.context.properties).toEqual(['__reports__']);
          expect(error.httpStatus).toBe(400);
        }
        expect(repo.written).toEqual([]);
      }),
    );

    /**
     * An adapter may emit a function value as raw SQL, so a column only ever
     * takes a value.
     */
    it(
      'refuses a function in place of a column value',
      covers('REPOSITORY-SEC-001', async () => {
        const repo = new RecordingRepositoryFixture('employees');
        bindRepository(repo, {});

        const error = await refusal(
          repo.create({ id: 'e1', name: () => '(SELECT 1)' }),
        );

        expect(error).toBeInstanceOf(InvalidColumnValueException);
        if (error instanceof InvalidColumnValueException) {
          expect(error.context.properties).toEqual(['name']);
        }
        expect(repo.written).toEqual([]);
      }),
    );

    it(
      'leaves off a property with no value',
      covers('REPOSITORY-SEC-001', async () => {
        const repo = new RecordingRepositoryFixture('employees');
        bindRepository(repo, {});
        const body: PlainLiteralObject = { id: 'e1', extra: undefined };

        await repo.create(body);

        expect(repo.written.map((row) => Object.keys(row))).toEqual([['id']]);
      }),
    );

    it(
      'never passes on a property inherited from the payload’s prototype',
      covers('REPOSITORY-SEC-001', async () => {
        const repo = new RecordingRepositoryFixture('employees');
        bindRepository(repo, {});
        const payload: EmployeeFixture = Object.assign(
          Object.create({ reports: [{ id: 'e2' }] }),
          { id: 'e1' },
        );

        await repo.create(payload);

        expect(repo.written).toEqual([{ id: 'e1' }]);
        expect(Object.getPrototypeOf(repo.written[0])).toBe(Object.prototype);
      }),
    );

    it(
      'never passes on a symbol-keyed property of the payload',
      covers('REPOSITORY-SEC-001', async () => {
        const repo = new RecordingRepositoryFixture('employees');
        bindRepository(repo, {});
        const payload: EmployeeFixture = {
          id: 'e1',
          [Symbol('reports')]: [{ id: 'e2' }],
        };

        await repo.create(payload);

        expect(
          repo.written.map((row) => Object.getOwnPropertySymbols(row)),
        ).toEqual([[]]);
      }),
    );

    it(
      'never passes on a symbol-keyed property of the row an update targets',
      covers('REPOSITORY-SEC-002', async () => {
        const repo = new RecordingRepositoryFixture('employees');
        bindRepository(repo, {});
        const stored: EmployeeFixture = {
          id: 'e1',
          [Symbol('reports')]: [{ id: 'e2' }],
        };

        await repo.update(stored, { name: 'y' });

        expect(
          repo.targets.map((row) => Object.getOwnPropertySymbols(row)),
        ).toEqual([[]]);
      }),
    );

    it(
      'reduces the row an update targets to its columns',
      covers('REPOSITORY-SEC-002', async () => {
        const repo = new RecordingRepositoryFixture('employees');
        bindRepository(repo, {});
        const stored: EmployeeFixture = {
          id: 'e1',
          name: 'x',
          __reports__: [{ id: 'e2' }],
          reports: [{ id: 'e3' }],
          department: { id: 'd9' },
        };

        await repo.update(stored, { name: 'y' });

        expect(repo.targets.map((row) => Object.keys(row))).toEqual([
          ['id', 'name'],
        ]);
      }),
    );

    /**
     * The target goes to the adapter as given: nothing the entity class
     * initializes is added to it, whether a relation an adapter would read as
     * "unlink" or a column it would write over the stored value.
     */
    it(
      'adds nothing an entity class initializes to the target',
      covers('REPOSITORY-SEC-002', async () => {
        class InitializedEntity implements EmployeeFixture {
          [key: string]: unknown;
          declare id: string;
          name = 'default';
          department = null;
          badge = null;
        }
        class InitializedRepository extends RecordingRepositoryFixture {
          override readonly metadata: RepositoryMetadataInterface<EmployeeFixture> =
            { ...EMPLOYEE_METADATA, type: InitializedEntity };
        }
        const repo = new InitializedRepository('employees');
        bindRepository(repo, {});

        await repo.update({ id: 'e1' }, { name: 'y' });

        expect(repo.targets.map((row) => Object.keys(row))).toEqual([['id']]);
      }),
    );
  });

  /**
   * The resolver's returned value is what is written, so it cannot move the
   * write to another row either.
   */
  describe('a primary key a row-scope resolver changes', () => {
    class ChangesKey implements RowScopeInterface {
      scopeQuery<Options extends { where?: WhereClause }>(
        params: RowScopeQueryParams<Options>,
      ): Options {
        return params.options;
      }
      scopeWrite<Value extends PlainLiteralObject>(
        params: RowScopeWriteParams<Value>,
      ): Value {
        return { ...params.value, id: 'e9' };
      }
    }

    it.for<[string, (repo: RecordingRepositoryFixture) => Promise<unknown>]>([
      [
        'update',
        (repo: RecordingRepositoryFixture) =>
          repo.update(employee, { name: 'x' }),
      ],
      [
        'replace',
        (repo: RecordingRepositoryFixture) =>
          repo.replace(employee, { name: 'x' }),
      ],
      [
        'upsert',
        (repo: RecordingRepositoryFixture) =>
          repo.upsert({ id: 'e1', name: 'x' }),
      ],
    ])(
      'is refused on %s',
      covers('REPOSITORY-SEC-003', async ([_op, write]) => {
        const repo = new RecordingRepositoryFixture('employees');
        bindRepository(repo, {
          rowScope: { access: 'scoped', resolver: ChangesKey },
        });
        attachRowScope(repo, new ChangesKey());

        await expect(write(repo)).rejects.toThrow(PrimaryKeyImmutableException);
        expect(repo.written).toEqual([]);
      }),
    );

    it.for(NAMING_WRITES.filter(([op]) => op !== 'update' && op !== 'replace'))(
      'is refused on %s',
      covers('REPOSITORY-SEC-003', async ([_op, write]) => {
        const repo = new SoftDeletingRepository('employees');
        bindRepository(repo, {
          rowScope: { access: 'scoped', resolver: ChangesKey },
        });
        attachRowScope(repo, new ChangesKey());

        await expect(write(repo, employee)).rejects.toThrow(
          PrimaryKeyImmutableException,
        );
        expect(repo.removed).toEqual([]);
      }),
    );

    // Data is checked after hooks and again after the resolver, so a resolver
    // setting the named key does not hide that a hook moved the write.
    it.for(NAMING_WRITES.filter(([op]) => op === 'update' || op === 'replace'))(
      'does not undo on %s a key a hook changed',
      covers('REPOSITORY-SEC-003', async ([_op, write]) => {
        class ChangesKeyInHooks extends RecordingRepositoryFixture {
          protected override async runHooks<T>(
            _methodKey: Parameters<RecordingRepositoryFixture['runHooks']>[0],
            payload: T,
          ): Promise<T> {
            return { ...payload, id: 'e7' };
          }
        }
        const repo = new ChangesKeyInHooks('employees');
        bindRepository(repo, {
          rowScope: { access: 'scoped', resolver: ChangesKey },
        });
        attachRowScope(repo, new ChangesKey());

        // The resolver sets every row's key to this one.
        await expect(write(repo, { id: 'e9' })).rejects.toThrow(
          PrimaryKeyImmutableException,
        );
        expect(repo.written).toEqual([]);
      }),
    );
  });

  /**
   * A write naming a stored row identifies it by its primary key, so one
   * without it is refused rather than left to the adapter to place.
   */
  describe('a named row without its primary key', () => {
    class DropsKey implements RowScopeInterface {
      scopeQuery<Options extends { where?: WhereClause }>(
        params: RowScopeQueryParams<Options>,
      ): Options {
        return params.options;
      }
      scopeWrite<Value extends PlainLiteralObject>(
        params: RowScopeWriteParams<Value>,
      ): Value {
        return { ...params.value, id: undefined };
      }
    }

    it.for(NAMING_WRITES)(
      'is refused on %s',
      covers('REPOSITORY-SEC-003', async ([op, write]) => {
        const repo = new SoftDeletingRepository('employees');
        bindRepository(repo, {});
        // A row as an untyped caller could pass it, its key left off.
        const keyless: EmployeeFixture = { id: 'e1', name: 'Ada' };
        Reflect.deleteProperty(keyless, 'id');

        const error = await refusal(write(repo, keyless));

        expect(error).toBeInstanceOf(RuntimeException);
        if (error instanceof RuntimeException) {
          expect(error.fault).toBe('usage');
          expect(error.message).toBe(
            `Cannot ${op} "employees": the row passed holds no "id". ` +
              'Pass the row as read, with its primary key',
          );
        }
        expect(repo.written).toEqual([]);
        expect(repo.removed).toEqual([]);
      }),
    );

    it.for(NAMING_WRITES.filter(([op]) => op !== 'update' && op !== 'replace'))(
      'is refused on %s when the row scope resolver drops it',
      covers('REPOSITORY-SEC-003', async ([_op, write]) => {
        const repo = new SoftDeletingRepository('employees');
        bindRepository(repo, {
          rowScope: { access: 'scoped', resolver: DropsKey },
        });
        attachRowScope(repo, new DropsKey());

        await expect(write(repo, employee)).rejects.toThrow(RuntimeException);
        expect(repo.removed).toEqual([]);
      }),
    );
  });

  /**
   * A resolver's returned value goes to the adapter, so the guard runs on it
   * too: a custom `scopeWrite` cannot put a relation back.
   */
  describe('a relation a row-scope resolver adds', () => {
    class AddsRelation implements RowScopeInterface {
      scopeQuery<Options extends { where?: WhereClause }>(
        params: RowScopeQueryParams<Options>,
      ): Options {
        return params.options;
      }
      scopeWrite<Value extends PlainLiteralObject>(
        params: RowScopeWriteParams<Value>,
      ): Value {
        return { ...params.value, reports: [{ id: 'e2' }] };
      }
    }

    class SoftDeletableRepository extends RecordingRepositoryFixture {
      override readonly metadata: RepositoryMetadataInterface<EmployeeFixture> =
        {
          ...EMPLOYEE_METADATA,
          columns: [
            ...EMPLOYEE_COLUMNS,
            columnFixture('dateDeleted', { isRemoveDate: true }),
          ],
        };
    }

    function scopedRepository(): RecordingRepositoryFixture {
      const repo = new SoftDeletableRepository('employees');
      bindRepository(repo, {
        rowScope: { access: 'scoped', resolver: AddsRelation },
      });
      attachRowScope(repo, new AddsRelation());
      return repo;
    }

    it(
      'is refused on a write',
      covers('REPOSITORY-SEC-001', async () => {
        const repo = scopedRepository();

        await expectRefused(repo.create({ id: 'e1' }), 'reports', []);
        expect(repo.written).toEqual([]);
      }),
    );

    /**
     * An adapter can cascade a delete, soft delete or restore to the rows a
     * relation holds, so it never reaches the adapter on these either.
     */
    it.for<[string, (repo: RecordingRepositoryFixture) => Promise<unknown>]>([
      ['delete', (repo: RecordingRepositoryFixture) => repo.delete(employee)],
      [
        'deleteMany',
        (repo: RecordingRepositoryFixture) => repo.deleteMany([employee]),
      ],
      [
        'softDelete',
        (repo: RecordingRepositoryFixture) =>
          repo.softDelete({ ...employee, dateDeleted: null }),
      ],
      ['restore', (repo: RecordingRepositoryFixture) => repo.restore(employee)],
    ])(
      'is removed before %s reaches the adapter',
      covers('REPOSITORY-SEC-002', async ([_op, remove]) => {
        const repo = scopedRepository();

        await remove(repo);

        // Only own columns: the row's key, and its delete date where passed.
        expect(
          repo.removed.map((row) =>
            Object.keys(row).filter((key) => key !== 'dateDeleted'),
          ),
        ).toEqual([['id']]);
      }),
    );
  });
});
