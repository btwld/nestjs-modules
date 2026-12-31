import { covers } from '@tsyche/assurance-ledger/covers';

import { type PlainLiteralObject } from '@nestjs/common';

import { columnFixture } from '../../__fixtures__/column-metadata.fixture.js';
import {
  EMPLOYEE_COLUMNS,
  EMPLOYEE_METADATA,
  type EmployeeFixture,
} from '../../__fixtures__/relation/employee.fixture.js';
import { RecordingRepositoryFixture } from '../../__fixtures__/relation/recording-repository.fixture.js';
import { DeleteDateWriteException } from '../../exceptions/delete-date-write.exception.js';
import {
  type RowScopeInterface,
  type RowScopeQueryParams,
  type RowScopeWriteParams,
} from '../../row-scope/interfaces/row-scope.interface.js';
import { type RepositoryMetadataInterface } from '../interfaces/repository-metadata.interface.js';
import { type WhereClause } from '../interfaces/where-clause.interface.js';
import { attachRowScope, bindRepository } from '../repository-adapter.js';

/** Employees with a delete date. */
class SoftDeletingRepository extends RecordingRepositoryFixture {
  override readonly metadata: RepositoryMetadataInterface<EmployeeFixture> = {
    ...EMPLOYEE_METADATA,
    columns: [
      ...EMPLOYEE_COLUMNS,
      columnFixture('dateDeleted', { isRemoveDate: true }),
    ],
  };
}

const employee: EmployeeFixture = { id: 'e1', dateDeleted: null };
const deletedAt = new Date('2026-01-01T00:00:00Z');

/** Each write other than softDelete, handed `data`. */
const WRITES: [
  string,
  (
    repo: RecordingRepositoryFixture,
    data: PlainLiteralObject,
  ) => Promise<unknown>,
][] = [
  ['create', (repo, data) => repo.create({ id: 'e2', ...data })],
  ['createMany', (repo, data) => repo.createMany([{ id: 'e2', ...data }])],
  ['update', (repo, data) => repo.update(employee, data)],
  ['replace', (repo, data) => repo.replace(employee, data)],
  ['upsert', (repo, data) => repo.upsert({ id: 'e2', ...data })],
];

/** Writes `value` over the delete date of every row it is handed. */
class WritesDeleteDate implements RowScopeInterface {
  constructor(private readonly value: Date | null) {}

  scopeQuery<Options extends { where?: WhereClause }>(
    params: RowScopeQueryParams<Options>,
  ): Options {
    return params.options;
  }
  scopeWrite<Value extends PlainLiteralObject>(
    params: RowScopeWriteParams<Value>,
  ): Value {
    return { ...params.value, dateDeleted: this.value };
  }
}

function scopedTo(resolver: WritesDeleteDate): SoftDeletingRepository {
  const repo = new SoftDeletingRepository('employees');
  bindRepository(repo, {
    rowScope: { access: 'scoped', resolver: WritesDeleteDate },
  });
  attachRowScope(repo, resolver);
  return repo;
}

async function refusal(write: Promise<unknown>): Promise<unknown> {
  return write.then(
    () => undefined,
    (caught: unknown) => caught,
  );
}

function expectRefused(error: unknown): void {
  expect(error).toBeInstanceOf(DeleteDateWriteException);
  if (error instanceof DeleteDateWriteException) {
    expect(error.context).toEqual(
      expect.objectContaining({
        entityKey: 'employees',
        entityName: 'Employee',
        column: 'dateDeleted',
      }),
    );
    expect(error.httpStatus).toBe(400);
  }
}

describe('a delete date in the data of a write', () => {
  it.for(WRITES)(
    '%s: refuses a delete date with a value, writing nothing',
    covers('REPOSITORY-SEC-080', async ([_name, write]) => {
      const repo = new SoftDeletingRepository('employees');
      bindRepository(repo, {});

      expectRefused(
        await refusal(write(repo, { name: 'x', dateDeleted: deletedAt })),
      );
      expect(repo.written).toEqual([]);
    }),
  );

  it.for(
    WRITES.filter(([name]) =>
      ['create', 'createMany', 'upsert'].includes(name),
    ),
  )('%s: allows a delete date of null', async ([_name, write]) => {
    const repo = new SoftDeletingRepository('employees');
    bindRepository(repo, {});

    await write(repo, { name: 'x', dateDeleted: null });

    expect(repo.written).toEqual([{ id: 'e2', name: 'x', dateDeleted: null }]);
  });

  it.for(WRITES)(
    '%s: refuses a delete date a hook sets',
    covers('REPOSITORY-SEC-080', async ([_name, write]) => {
      class SetsDeleteDateInHooks extends SoftDeletingRepository {
        protected override async runHooks<T>(
          _methodKey: Parameters<SoftDeletingRepository['runHooks']>[0],
          payload: T,
        ): Promise<T> {
          const rows: unknown[] = Array.isArray(payload) ? payload : [payload];
          for (const row of rows) Object.assign(Object(row), { dateDeleted });
          return payload;
        }
      }
      const dateDeleted = deletedAt;
      const repo = new SetsDeleteDateInHooks('employees');
      bindRepository(repo, {});

      expectRefused(await refusal(write(repo, { name: 'x' })));
      expect(repo.written).toEqual([]);
    }),
  );

  /** The resolver's value goes to the adapter, so it is checked too. */
  it.for(WRITES)(
    '%s: refuses a delete date a row-scope resolver sets',
    covers('REPOSITORY-SEC-080', async ([_name, write]) => {
      const repo = scopedTo(new WritesDeleteDate(deletedAt));

      expectRefused(await refusal(write(repo, { name: 'x' })));
      expect(repo.written).toEqual([]);
    }),
  );

  it.for(WRITES)(
    '%s: refuses a delete date in the data though the resolver would clear it',
    covers('REPOSITORY-SEC-080', async ([_name, write]) => {
      const repo = scopedTo(new WritesDeleteDate(null));

      expectRefused(
        await refusal(write(repo, { name: 'x', dateDeleted: deletedAt })),
      );
      expect(repo.written).toEqual([]);
    }),
  );
});
