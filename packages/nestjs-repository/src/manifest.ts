/**
 * `@concepta/nestjs-repository/manifest`
 *
 * The repository module's manifest: its security invariants, behavioural
 * invariants, feature commitments and registered overrides, each linked to
 * the tests that cover it, plus the options an app declares, the code an app
 * supplies, and the adapter slot. Read by tooling; checked against the code,
 * the decision records and the test results.
 */
import { defineManifest } from '@concepta/nestjs-core/manifest-tools';

export const manifest = defineManifest({
  schemaVersion: 1,
  module: 'REPOSITORY',
  package: '@concepta/nestjs-repository',
  baseline: '8793322c00f7207ac6fc4f823d63b9b59d55b29c',
  asvsVersion: '5.0.0',
  entries: [
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-001',
      status: 'candidate',
      title: 'A write payload holds only the entity’s own columns',
      statement:
        'The data of create, createMany, update, replace and upsert, after ' +
        'its cascade relations are taken out and after hooks, reaches the ' +
        'adapter only as the entity’s own columns, and the row-scope ' +
        'resolver’s output is checked the same way. A declared relation ' +
        'with a defined value is refused with RELATION_WRITE_REFUSED (400), ' +
        'naming the foreign key column to send instead when it has one; a ' +
        'function as any value, or anything but a scalar, date, binary or ' +
        'null in a key column, with INVALID_COLUMN_VALUE (400); any other ' +
        'property that is not a column with UNKNOWN_COLUMN (400). Nothing is ' +
        'written when a check fails. A property whose value is undefined, ' +
        'or one inherited from the payload’s prototype, is left off.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#toOwnColumns',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#isKeyValue',
          },
          {
            file: 'src/exceptions/relation-write.exception.ts',
            symbol: 'RelationWriteException',
          },
          {
            file: 'src/exceptions/invalid-column-value.exception.ts',
            symbol: 'InvalidColumnValueException',
          },
          {
            file: 'src/exceptions/unknown-column.exception.ts',
            symbol: 'UnknownColumnException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-002',
      status: 'candidate',
      title: 'The stored row a write names is reduced to its own columns',
      statement:
        'The row update and replace target, and the row delete, deleteMany, ' +
        'softDelete and restore act on, reaches the adapter as its own ' +
        'columns only, after hooks and after the row-scope resolver: its ' +
        'relations and other properties are left out rather than refused, ' +
        'nothing the entity class initializes is added, and the caller’s ' +
        'object is not changed. Its values are still checked: a function, ' +
        'or an object in a key column, is refused with INVALID_COLUMN_VALUE.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#toStoredRow',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-003',
      status: 'candidate',
      title: 'Update, replace and upsert data cannot name another row',
      statement:
        'The data of update and replace, after hooks and again after the ' +
        'row-scope resolver, may not hold a primary key other than the ' +
        'named row’s, and the resolver may not change the key an upsert ' +
        'names; otherwise the write is refused with PRIMARY_KEY_IMMUTABLE ' +
        '(400) and nothing is written. Keys compare by value (a date by its ' +
        'time, binary by its bytes), so data repeating the same key is ' +
        'allowed, and the key checked is the key written.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertKeyUnchanged',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#sameKey',
          },
          {
            file: 'src/exceptions/primary-key-immutable.exception.ts',
            symbol: 'PrimaryKeyImmutableException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-004',
      status: 'candidate',
      title: 'A create naming a stored row is refused',
      statement:
        'A create or createMany whose primary key names a stored row, ' +
        'soft-deleted rows included, is refused with ENTITY_ALREADY_EXISTS ' +
        '(409) before anything is written. The check reads by key after the ' +
        'row-scope resolver, on the key that will be written; a create with ' +
        'no primary key reads nothing.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertNotExisting',
          },
          {
            file: 'src/exceptions/entity-already-exists.exception.ts',
            symbol: 'EntityAlreadyExistsException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-005',
      status: 'candidate',
      title: 'An upsert naming a stored soft-deleted row is refused',
      statement:
        'On an entity with a delete date column, an upsert reads the stored ' +
        'row its primary key names, by key alone and soft-deleted rows ' +
        'included, after hooks and with the key they leave. When that row is ' +
        'soft-deleted, the upsert is refused with SOFT_DELETED_IMMUTABLE ' +
        '(409) and the adapter is not called.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertMutable',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#findByKey',
          },
          {
            file: 'src/exceptions/soft-deleted-immutable.exception.ts',
            symbol: 'SoftDeletedImmutableException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-001',
      status: 'observed',
      title: 'Soft delete and restore need a delete date column',
      statement:
        'softDelete and restore on an entity with no delete date column are ' +
        'refused as a usage error, before the adapter is called.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#requireDeleteDateColumn',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-002',
      status: 'observed',
      title: 'Optimistic locking',
      statement:
        'On a versioned entity, update and replace always hand the adapter a ' +
        'version guard taken from the row passed, overwriting one the caller ' +
        'supplied; delete, softDelete and restore hand one only when the ' +
        'caller states expectedVersion. A stated expectedVersion other than ' +
        'the row’s version is refused with OPTIMISTIC_LOCK_CONFLICT (409) ' +
        'before the adapter, also on a row already soft-deleted. A row ' +
        'passed without its version where a guard is needed, or ' +
        'expectedVersion on an entity with no version column, is refused as ' +
        'a usage error.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#resolveVersionGuard',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertExpectedVersion',
          },
          {
            file: 'src/exceptions/optimistic-lock.exception.ts',
            symbol: 'OptimisticLockException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-003',
      status: 'observed',
      title: 'A cascading deleteMany needs every named row stored',
      statement:
        'A deleteMany on an entity with cascade relations refuses with ' +
        'ENTITY_NOT_FOUND (404) when a row it names is no longer stored, ' +
        'before any related row is removed.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertAllStored',
          },
          {
            file: 'src/exceptions/entity-not-found.exception.ts',
            symbol: 'EntityNotFoundException',
          },
        ],
      },
    },
  ],
  retired: [],
  expectations: { options: [] },
  ports: [],
  adapterSlots: [
    {
      name: 'repository adapter',
      symbol: 'RepositoryAdapterInterface',
      entryPoint: '.',
      conformance: './conformance/adapter',
      implementations: [
        '@concepta/nestjs-repository-typeorm',
        '@concepta/nestjs-repository-drizzle',
      ],
    },
  ],
});
