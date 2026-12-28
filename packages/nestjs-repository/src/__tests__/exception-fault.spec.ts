import { fileURLToPath } from 'url';

import { covers } from '@tsyche/assurance-ledger/covers';

import {
  RuntimeException,
  type RuntimeExceptionFault,
} from '@concepta/nestjs-core';
import { collectRuntimeExceptionClassNames } from '@concepta/nestjs-core/testing';

import { ActivityBootException } from '../activity/exceptions/activity-boot.exception.js';
import { ActivityWriteException } from '../activity/exceptions/activity-write.exception.js';
import { AuthorityBootException } from '../authority/exceptions/authority-boot.exception.js';
import { AuthorityRefusedException } from '../authority/exceptions/authority-refused.exception.js';
import { AuthorityUnboundException } from '../authority/exceptions/authority-unbound.exception.js';
import { CaslAuthorityRulesInvalidException } from '../casl/exceptions/casl-authority-rules-invalid.exception.js';
import { UnsupportedDurableDriverException } from '../durable/exceptions/unsupported-durable-driver.exception.js';
import { CascadeWriteException } from '../exceptions/cascade-write.exception.js';
import { DeleteDateWriteException } from '../exceptions/delete-date-write.exception.js';
import { EntityAlreadyExistsException } from '../exceptions/entity-already-exists.exception.js';
import { EntityNotFoundException } from '../exceptions/entity-not-found.exception.js';
import { HookBootException } from '../exceptions/hook-boot.exception.js';
import { InvalidColumnValueException } from '../exceptions/invalid-column-value.exception.js';
import { OptimisticLockException } from '../exceptions/optimistic-lock.exception.js';
import { PrimaryKeyImmutableException } from '../exceptions/primary-key-immutable.exception.js';
import { ReadOnlyScopeWriteException } from '../exceptions/read-only-scope-write.exception.js';
import { RelationWriteException } from '../exceptions/relation-write.exception.js';
import { RepositoryBootException } from '../exceptions/repository-boot.exception.js';
import { RepositoryDatabaseException } from '../exceptions/repository-database.exception.js';
import { RepositoryDuplicateKeyException } from '../exceptions/repository-duplicate-key.exception.js';
import { RepositoryDuplicateUrnException } from '../exceptions/repository-duplicate-urn.exception.js';
import { RepositoryInternalException } from '../exceptions/repository-internal.exception.js';
import { RepositoryQueryException } from '../exceptions/repository-query.exception.js';
import { RepositoryUnboundException } from '../exceptions/repository-unbound.exception.js';
import { RepositoryWriteRefusedException } from '../exceptions/repository-write-refused.exception.js';
import { SoftDeletedImmutableException } from '../exceptions/soft-deleted-immutable.exception.js';
import { TransactionClosedException } from '../exceptions/transaction-closed.exception.js';
import { TransactionCommitException } from '../exceptions/transaction-commit.exception.js';
import { TransactionDoomedException } from '../exceptions/transaction-doomed.exception.js';
import { TransactionHeuristicCommitException } from '../exceptions/transaction-heuristic-commit.exception.js';
import { TransactionReadOnlyConflictException } from '../exceptions/transaction-read-only-conflict.exception.js';
import { TransactionScopeFailedException } from '../exceptions/transaction-scope-failed.exception.js';
import { TransactionTimeoutException } from '../exceptions/transaction-timeout.exception.js';
import { UnknownColumnException } from '../exceptions/unknown-column.exception.js';
import { FederationException } from '../federation/exceptions/federation.exception.js';
import { RowScopeBootException } from '../row-scope/exceptions/row-scope-boot.exception.js';
import { RowScopeUnboundException } from '../row-scope/exceptions/row-scope-unbound.exception.js';
import { AppendOnlyViolationException } from '../write-policy/exceptions/append-only-violation.exception.js';
import { CorrectionChainCycleException } from '../write-policy/exceptions/correction-chain-cycle.exception.js';
import { CorrectionChainDepthException } from '../write-policy/exceptions/correction-chain-depth.exception.js';
import { WritePolicyBootException } from '../write-policy/exceptions/write-policy-boot.exception.js';

/**
 * Anti-drift check: every `RuntimeException` subclass in this package states
 * an expected `fault` here.
 */
type ExceptionCase = {
  name: string;
  build: () => RuntimeException;
  fault: RuntimeExceptionFault;
  errorCode: string;
};

const CASES: ExceptionCase[] = [
  {
    name: 'OptimisticLockException',
    errorCode: 'OPTIMISTIC_LOCK_CONFLICT_ERROR',
    build: () => new OptimisticLockException('SomeEntity'),
    fault: 'client',
  },
  {
    name: 'RepositoryDuplicateKeyException',
    errorCode: 'DUPLICATE_REPOSITORY_KEY_ERROR',
    build: () =>
      new RepositoryDuplicateKeyException([
        { key: 'k', existing: 'a', attempted: 'b' },
      ]),
    fault: 'usage',
  },
  {
    name: 'RepositoryDuplicateUrnException',
    errorCode: 'DUPLICATE_REPOSITORY_URN_ERROR',
    build: () =>
      new RepositoryDuplicateUrnException([
        { urn: 'urn:memory:a', existing: 'a', attempted: 'b' },
      ]),
    fault: 'usage',
  },
  {
    name: 'RepositoryQueryException',
    errorCode: 'REPOSITORY_QUERY_ERROR',
    build: () => new RepositoryQueryException('SomeEntity'),
    fault: 'internal',
  },
  {
    name: 'RepositoryWriteRefusedException',
    errorCode: 'REPOSITORY_WRITE_REFUSED_ERROR',
    build: () => new RepositoryWriteRefusedException('SomeEntity'),
    fault: 'usage',
  },
  {
    name: 'RepositoryInternalException',
    errorCode: 'REPOSITORY_INTERNAL_ERROR',
    build: () => new RepositoryInternalException('SomeEntity'),
    fault: 'internal',
  },
  {
    name: 'RepositoryDatabaseException',
    errorCode: 'REPOSITORY_DATABASE_ERROR',
    build: () =>
      new RepositoryDatabaseException('SomeEntity', {
        database: 'testdb',
        message: 'failed',
      }),
    fault: 'internal',
  },
  {
    name: 'EntityAlreadyExistsException',
    errorCode: 'ENTITY_ALREADY_EXISTS_ERROR',
    build: () => new EntityAlreadyExistsException('SomeEntity'),
    fault: 'client',
  },
  {
    name: 'EntityNotFoundException',
    errorCode: 'ENTITY_NOT_FOUND_ERROR',
    build: () => new EntityNotFoundException('SomeEntity', 'update'),
    fault: 'client',
  },
  {
    name: 'PrimaryKeyImmutableException',
    errorCode: 'PRIMARY_KEY_IMMUTABLE_ERROR',
    build: () => new PrimaryKeyImmutableException('SomeEntity', ['id']),
    fault: 'client',
  },
  {
    name: 'RelationWriteException',
    errorCode: 'RELATION_WRITE_REFUSED_ERROR',
    build: () => new RelationWriteException('SomeEntity', 'children', []),
    fault: 'client',
  },
  {
    name: 'DeleteDateWriteException',
    errorCode: 'DELETE_DATE_WRITE_REFUSED_ERROR',
    build: () => new DeleteDateWriteException('SomeEntity', 'dateDeleted'),
    fault: 'client',
  },
  {
    // The calling code wrote inside its own read-only scope.
    name: 'ReadOnlyScopeWriteException',
    errorCode: 'READ_ONLY_SCOPE_WRITE_ERROR',
    build: () => new ReadOnlyScopeWriteException('SomeEntity', 'create'),
    fault: 'usage',
  },
  {
    name: 'CascadeWriteException',
    errorCode: 'CASCADE_WRITE_REFUSED_ERROR',
    build: () =>
      new CascadeWriteException('SomeEntity', 'children', 'a list of objects'),
    fault: 'client',
  },
  {
    name: 'InvalidColumnValueException',
    errorCode: 'INVALID_COLUMN_VALUE_ERROR',
    build: () => new InvalidColumnValueException('SomeEntity', ['name']),
    fault: 'client',
  },
  {
    name: 'UnknownColumnException',
    errorCode: 'UNKNOWN_COLUMN_ERROR',
    build: () => new UnknownColumnException('SomeEntity', ['__children__']),
    fault: 'client',
  },
  {
    name: 'SoftDeletedImmutableException',
    errorCode: 'SOFT_DELETED_IMMUTABLE_ERROR',
    build: () => new SoftDeletedImmutableException('SomeEntity'),
    fault: 'client',
  },
  {
    name: 'TransactionClosedException',
    errorCode: 'TRANSACTION_CLOSED_ERROR',
    build: () => new TransactionClosedException(),
    fault: 'usage',
  },
  {
    name: 'TransactionDoomedException',
    errorCode: 'TRANSACTION_DOOMED_ERROR',
    build: () => new TransactionDoomedException(),
    fault: 'internal',
  },
  {
    name: 'TransactionCommitException',
    errorCode: 'TRANSACTION_COMMIT_REFUSED_ERROR',
    build: () =>
      new TransactionCommitException({ database: 'testdb', message: 'failed' }),
    fault: 'internal',
  },
  {
    name: 'TransactionHeuristicCommitException',
    errorCode: 'TRANSACTION_HEURISTIC_COMMIT_ERROR',
    build: () => new TransactionHeuristicCommitException(1, 1),
    fault: 'internal',
  },
  {
    name: 'TransactionReadOnlyConflictException',
    errorCode: 'TRANSACTION_READ_ONLY_CONFLICT_ERROR',
    build: () => new TransactionReadOnlyConflictException(),
    fault: 'usage',
  },
  {
    name: 'TransactionScopeFailedException',
    errorCode: 'TRANSACTION_SCOPE_FAILED_ERROR',
    build: () => new TransactionScopeFailedException(),
    fault: 'internal',
  },
  {
    name: 'TransactionTimeoutException',
    errorCode: 'TRANSACTION_TIMEOUT_ERROR',
    build: () => new TransactionTimeoutException(1000),
    fault: 'internal',
  },
  {
    name: 'HookBootException',
    errorCode: 'HOOK_BOOT_CHECK_FAILED_ERROR',
    build: () => new HookBootException(['some failure']),
    fault: 'usage',
  },
  {
    name: 'RowScopeBootException',
    errorCode: 'ROW_SCOPE_BOOT_CHECK_FAILED_ERROR',
    build: () => new RowScopeBootException(['some failure']),
    fault: 'usage',
  },
  {
    name: 'AuthorityBootException',
    errorCode: 'AUTHORITY_BOOT_CHECK_FAILED_ERROR',
    build: () => new AuthorityBootException(['some failure']),
    fault: 'usage',
  },
  {
    name: 'AuthorityUnboundException',
    errorCode: 'AUTHORITY_UNBOUND_ERROR',
    build: () => new AuthorityUnboundException('orders'),
    fault: 'usage',
  },
  {
    name: 'AuthorityRefusedException',
    errorCode: 'AUTHORITY_REFUSED_ERROR',
    build: () =>
      new AuthorityRefusedException('orders', 'read', {
        refusal: 'authority',
      }),
    fault: 'client',
  },
  {
    name: 'CaslAuthorityRulesInvalidException',
    errorCode: 'CASL_AUTHORITY_RULES_INVALID_ERROR',
    build: () => new CaslAuthorityRulesInvalidException(['problem']),
    fault: 'usage',
  },
  {
    name: 'RowScopeUnboundException',
    errorCode: 'ROW_SCOPE_UNBOUND_ERROR',
    build: () => new RowScopeUnboundException('orders'),
    fault: 'usage',
  },
  {
    // The caller asked for an operation the entity's declaration forbids —
    // a code error, not bad input.
    name: 'AppendOnlyViolationException',
    errorCode: 'APPEND_ONLY_VIOLATION_ERROR',
    build: () => new AppendOnlyViolationException('SomeEntity', 'update'),
    fault: 'usage',
  },
  {
    name: 'WritePolicyBootException',
    errorCode: 'WRITE_POLICY_BOOT_CHECK_FAILED_ERROR',
    build: () => new WritePolicyBootException(['failure']),
    fault: 'usage',
  },
  {
    name: 'ActivityBootException',
    errorCode: 'ACTIVITY_BOOT_CHECK_FAILED_ERROR',
    build: () => new ActivityBootException(['failure']),
    fault: 'usage',
  },
  {
    // Without a store refusal to carry over, the record write failed on the
    // server's side.
    name: 'ActivityWriteException',
    errorCode: 'ACTIVITY_WRITE_FAILED_ERROR',
    build: () => new ActivityWriteException('SomeEntity', 'Activity'),
    fault: 'internal',
  },
  {
    name: 'RepositoryBootException',
    errorCode: 'REPOSITORY_BOOT_CHECK_FAILED_ERROR',
    build: () => new RepositoryBootException(['failure']),
    fault: 'usage',
  },
  {
    name: 'RepositoryUnboundException',
    errorCode: 'REPOSITORY_UNBOUND_ERROR',
    build: () => new RepositoryUnboundException('orders'),
    fault: 'usage',
  },
  {
    // Stored data is longer than the walk allows; no request caused it and
    // no retry fixes it.
    name: 'CorrectionChainDepthException',
    errorCode: 'CORRECTION_CHAIN_DEPTH_ERROR',
    build: () => new CorrectionChainDepthException('some-id', 100),
    fault: 'internal',
  },
  {
    // Stored records correct each other; no request caused it and no retry
    // fixes it.
    name: 'CorrectionChainCycleException',
    errorCode: 'CORRECTION_CHAIN_CYCLE_ERROR',
    build: () => new CorrectionChainCycleException('some-id', 'some-id'),
    fault: 'internal',
  },
  {
    name: 'UnsupportedDurableDriverException',
    errorCode: 'DURABLE_DRIVER_UNSUPPORTED_ERROR',
    build: () =>
      new UnsupportedDurableDriverException('orders', 'no transactions'),
    fault: 'usage',
  },
];

/**
 * Federation is on hold, so its exception is checked here but satisfies no
 * claim.
 */
const FEDERATION_CASES: ExceptionCase[] = [
  {
    name: 'FederationException',
    errorCode: 'FEDERATION_ERROR',
    build: () => new FederationException(),
    fault: 'internal',
  },
];

const SRC_DIR = fileURLToPath(new URL('..', import.meta.url));

describe('exception fault classification', () => {
  it.for(CASES)(
    '$name has fault=$fault',
    covers('REPOSITORY-INV-022', ({ build, fault }) => {
      expect(build().fault).toEqual(fault);
    }),
  );

  it.for(CASES)(
    '$name has errorCode=$errorCode',
    covers('REPOSITORY-INV-022', ({ build, errorCode }) => {
      expect(build().errorCode).toEqual(errorCode);
    }),
  );

  it.for(FEDERATION_CASES)(
    '$name has fault=$fault and errorCode=$errorCode',
    ({ build, fault, errorCode }) => {
      const exception = build();

      expect(exception.fault).toEqual(fault);
      expect(exception.errorCode).toEqual(errorCode);
    },
  );

  it(
    'every RuntimeException subclass in this package is listed above',
    covers('REPOSITORY-INV-022', async () => {
      const discovered = await collectRuntimeExceptionClassNames(
        SRC_DIR,
        RuntimeException,
      );
      const expected = new Set(
        [...CASES, ...FEDERATION_CASES].map((c) => c.build().constructor.name),
      );
      const missing = discovered.filter((name) => !expected.has(name));
      expect(missing).toEqual([]);
    }),
  );
});
