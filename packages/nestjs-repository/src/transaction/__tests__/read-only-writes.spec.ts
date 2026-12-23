import { covers } from '@tsyche/assurance-ledger/covers';

import { RuntimeException } from '@concepta/nestjs-core';

import { columnFixture } from '../../__fixtures__/column-metadata.fixture.js';
import {
  EMPLOYEE_COLUMNS,
  EMPLOYEE_METADATA,
  type EmployeeFixture,
} from '../../__fixtures__/relation/employee.fixture.js';
import { RecordingRepositoryFixture } from '../../__fixtures__/relation/recording-repository.fixture.js';
import { ReadOnlyScopeWriteException } from '../../exceptions/read-only-scope-write.exception.js';
import { type RepositoryMetadataInterface } from '../../repository/interfaces/repository-metadata.interface.js';
import { bindRepository } from '../../repository/repository-adapter.js';
import { type TransactionContextInterface } from '../interfaces/transaction-context.interface.js';
import { type TransactionInterface } from '../interfaces/transaction.interface.js';
import { TransactionFactoryRegistry } from '../transaction-factory-registry.js';
import { TransactionScope } from '../transaction-scope.js';

/** Employees with a delete date, so soft delete and restore apply. */
class SoftDeletingRepository extends RecordingRepositoryFixture {
  override readonly metadata: RepositoryMetadataInterface<EmployeeFixture> = {
    ...EMPLOYEE_METADATA,
    columns: [
      ...EMPLOYEE_COLUMNS,
      columnFixture('dateDeleted', { isRemoveDate: true }),
    ],
  };
}

/** A transaction that does nothing, for a registry that holds a factory. */
const idleTransaction = (): TransactionInterface => ({
  isActive: true,
  start: async () => undefined,
  commit: async () => undefined,
  rollback: async () => undefined,
  getClient: () => undefined,
});

/** A transaction scope, with no factory registered or with one. */
function scopeOf(withFactory: boolean): TransactionScope {
  const registry = new TransactionFactoryRegistry();
  if (withFactory) registry.register('default', { create: idleTransaction });
  return new TransactionScope(registry);
}

const employee: EmployeeFixture = { id: 'e1', dateDeleted: null };

/** Every write, called with the run's ctx. */
const WRITES: [
  string,
  (
    repo: RecordingRepositoryFixture,
    ctx: TransactionContextInterface,
  ) => Promise<unknown>,
][] = [
  ['create', (repo, ctx) => repo.create({ id: 'e2' }, { ctx })],
  ['createMany', (repo, ctx) => repo.createMany([{ id: 'e2' }], { ctx })],
  ['update', (repo, ctx) => repo.update(employee, { name: 'x' }, { ctx })],
  ['replace', (repo, ctx) => repo.replace(employee, { name: 'x' }, { ctx })],
  ['upsert', (repo, ctx) => repo.upsert({ id: 'e2' }, { ctx })],
  ['delete', (repo, ctx) => repo.delete(employee, { ctx })],
  ['deleteMany', (repo, ctx) => repo.deleteMany([employee], { ctx })],
  ['softDelete', (repo, ctx) => repo.softDelete(employee, { ctx })],
  [
    'restore',
    (repo, ctx) =>
      repo.restore({ ...employee, dateDeleted: new Date() }, { ctx }),
  ],
];

/** What a caller can tell a refusal by, and what reached the adapter. */
async function refusedInReadOnlyRun(
  withFactory: boolean,
  write: (typeof WRITES)[number][1],
) {
  const repo = new SoftDeletingRepository('employees');
  bindRepository(repo, {});
  const error = await scopeOf(withFactory)
    .runReadOnly({}, (txCtx) => write(repo, txCtx))
    .then(
      () => undefined,
      (caught: unknown) => caught,
    );
  if (!(error instanceof RuntimeException)) {
    throw new Error(`expected a refusal, got ${String(error)}`);
  }
  return {
    refusal: {
      type: error.constructor.name,
      httpStatus: error.httpStatus,
      errorCode: error.errorCode,
      message: error.message,
      contextKeys: Object.keys(error.context ?? {}).sort(),
    },
    reached: [...repo.written, ...repo.targets, ...repo.removed],
  };
}

describe('a write inside a read-only scope', () => {
  it.for(WRITES)(
    '%s: is refused with no transaction factory registered, reaching nothing',
    covers('REPOSITORY-SEC-081', async ([_name, write]) => {
      const { refusal, reached } = await refusedInReadOnlyRun(false, write);

      expect(refusal.type).toEqual(ReadOnlyScopeWriteException.name);
      expect(reached).toEqual([]);
    }),
  );

  it.for(WRITES)(
    '%s: is refused the same whether or not a transaction exists',
    covers('REPOSITORY-SEC-081', async ([_name, write]) => {
      const without = await refusedInReadOnlyRun(false, write);
      const withFactory = await refusedInReadOnlyRun(true, write);

      expect(withFactory.refusal).toEqual(without.refusal);
      expect(withFactory.reached).toEqual([]);
    }),
  );

  it('lets a read run inside a read-only scope', async () => {
    const repo = new SoftDeletingRepository('employees');
    bindRepository(repo, {});

    await expect(
      scopeOf(false).runReadOnly({}, (txCtx) => repo.find({ ctx: txCtx })),
    ).resolves.toEqual([]);
  });

  it('lets a write run inside a read-write scope', async () => {
    const repo = new SoftDeletingRepository('employees');
    bindRepository(repo, {});

    await scopeOf(false).run({}, (txCtx) =>
      repo.create({ id: 'e2' }, { ctx: txCtx }),
    );

    expect(repo.written).toEqual([{ id: 'e2' }]);
  });
});
