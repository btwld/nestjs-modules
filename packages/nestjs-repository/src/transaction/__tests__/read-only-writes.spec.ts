import { covers } from '@tsyche/assurance-ledger/covers';

import { type PlainLiteralObject } from '@nestjs/common';

import { AppContextHost, RuntimeException } from '@bitwild/nestjs-core';

import { columnFixture } from '../../__fixtures__/column-metadata.fixture.js';
import { AuthorityFixture } from '../../__fixtures__/memory/authority.fixture.js';
import {
  EMPLOYEE_COLUMNS,
  EMPLOYEE_METADATA,
  type EmployeeFixture,
} from '../../__fixtures__/relation/employee.fixture.js';
import { RecordingRepositoryFixture } from '../../__fixtures__/relation/recording-repository.fixture.js';
import { ReadOnlyScopeWriteException } from '../../exceptions/read-only-scope-write.exception.js';
import { type RepositoryMetadataInterface } from '../../repository/interfaces/repository-metadata.interface.js';
import {
  attachAuthority,
  bindRepository,
} from '../../repository/repository-adapter.js';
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
    ctx: PlainLiteralObject,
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

  // The authority refuses every call and comes before hooks, reads and the
  // row scope, so its silence shows the refusal came first of all.
  it.for(WRITES)(
    '%s: is refused before the authority is asked',
    covers('REPOSITORY-SEC-081', async ([_name, write]) => {
      const repo = new SoftDeletingRepository('employees');
      const authority = new AuthorityFixture();
      bindRepository(repo, {
        authority: { access: 'governed', authority: AuthorityFixture },
      });
      attachAuthority(repo, authority);

      await expect(
        scopeOf(false).runReadOnly({}, (txCtx) => write(repo, txCtx)),
      ).rejects.toThrow(ReadOnlyScopeWriteException);
      expect(authority.requests).toEqual([]);
    }),
  );

  // A `@Transactional({ readOnly: true })` handler passes the request's ctx.
  it.for(WRITES)(
    '%s: is refused with the ctx the scope was started on',
    covers('REPOSITORY-SEC-081', async ([_name, write]) => {
      const repo = new SoftDeletingRepository('employees');
      bindRepository(repo, {});
      const ctx = new AppContextHost();

      await expect(
        scopeOf(false).runReadOnly(ctx, () => write(repo, ctx)),
      ).rejects.toThrow(ReadOnlyScopeWriteException);
      expect([...repo.written, ...repo.targets, ...repo.removed]).toEqual([]);
    }),
  );

  it(
    'is refused when a read’s hook makes it with the caller’s ctx',
    covers('REPOSITORY-SEC-081', async () => {
      const target = new SoftDeletingRepository('employees');
      bindRepository(target, {});
      class WritesInHooks extends SoftDeletingRepository {
        protected override async runHooks<T>(
          _methodKey: Parameters<SoftDeletingRepository['runHooks']>[0],
          payload: T,
          ctx?: PlainLiteralObject,
        ): Promise<T> {
          await target.create({ id: 'e2' }, { ctx });
          return payload;
        }
      }
      const repo = new WritesInHooks('employees');
      bindRepository(repo, {});

      await expect(
        scopeOf(false).runReadOnly({}, (txCtx) => repo.find({ ctx: txCtx })),
      ).rejects.toThrow(ReadOnlyScopeWriteException);
      expect(target.written).toEqual([]);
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
