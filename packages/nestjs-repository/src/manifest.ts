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
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-006',
      status: 'candidate',
      title: 'A read names only own columns and its relations’ own columns',
      statement:
        'find, findOne, findAndCount and count check the read after hooks ' +
        'and after the row-scope resolver, before the adapter: every field ' +
        'it selects, filters or sorts on is an own column, and every field ' +
        'it filters or sorts on through a relation is one of that ' +
        'relation’s own columns, or the read is refused with UNKNOWN_COLUMN ' +
        '(400); a sort direction other than ascending or descending is ' +
        'refused (400). Nothing is read when a check fails.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertReadable',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#applyQueryScope',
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
      id: 'REPOSITORY-SEC-007',
      status: 'candidate',
      title:
        'A read reaches another table only through a declared, joined relation',
      statement:
        'A read may name another entity only through a declared relation it ' +
        'joins: a join, filter or sort on an undeclared relation is refused ' +
        '(400), a filter or sort on a relation the read does not join is ' +
        'refused (400), and a sort through a to-many relation is refused ' +
        '(400). Checked after hooks and after the row-scope resolver, before ' +
        'the adapter; nothing is read when a check fails.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertReadable',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-008',
      status: 'candidate',
      title: 'A filter past the branch limit is refused, whatever the adapter',
      statement:
        'A read whose where clause expands to more than 50 AND-branches ' +
        'under OR, from an OR or from an AND over ORs, is refused (400) by ' +
        'the repository before the adapter, whatever the adapter could ' +
        'translate. Checked after hooks and after the row-scope resolver.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#toDnf',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertDnfBranches',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-009',
      status: 'candidate',
      title:
        'A result property that is not an own column or a joined relation throws',
      statement:
        'Every row the adapter returns to find, findOne, findAndCount and ' +
        'each write is checked before it reaches the caller: every ' +
        'enumerable own property ' +
        'of a result row, and of each relation it holds, must be an own ' +
        'column, or a joined relation holding only that relation’s own ' +
        'columns; anything else throws REPOSITORY_QUERY_ERROR, and so does a ' +
        'joined relation missing from a row. A property whose value is ' +
        'undefined is not counted.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertRows',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#checkedRow',
          },
          {
            file: 'src/exceptions/repository-query.exception.ts',
            symbol: 'RepositoryQueryException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-010',
      status: 'candidate',
      title: 'Eager results never reach governed or row-scoped rows',
      statement:
        'An entity registered with allowEagerRelations that has a relation ' +
        'into rows an authority governs fails startup with ' +
        'AUTHORITY_BOOT_CHECK_FAILED_ERROR, and one with a relation into ' +
        'rows with a row scope fails startup with ' +
        'ROW_SCOPE_BOOT_CHECK_FAILED.',
      evidence: {
        code: [
          {
            file: 'src/authority/authority-boot-checks.ts',
            symbol: 'checkEagerRelationsIntoGoverned',
          },
          {
            file: 'src/row-scope/row-scope-boot-checks.ts',
            symbol: 'checkEagerRelationsIntoScoped',
          },
        ],
      },
    },
    {
      kind: 'OVR',
      id: 'REPOSITORY-OVR-001',
      status: 'candidate',
      title: 'Eager results may hold unjoined declared relations',
      statement:
        'With allowEagerRelations, a result row may also hold declared ' +
        'relations the read did not join, each holding only that relation’s ' +
        'own columns; a relation nested inside one, a value that is not a ' +
        'row, or any other property still throws.',
      relaxes: 'REPOSITORY-SEC-009',
      option: 'forRoot.entity.allowEagerRelations',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertRows',
          },
          {
            file: 'src/interfaces/repository-provider-options.interface.ts',
            symbol: 'RepositoryProviderOptions',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-001',
      status: 'observed',
      commitment: 'wont',
      title: 'No eager loading unless opted in',
      statement:
        'A read returns no relation it did not join: a result holding one ' +
        'throws, unless the entity opts in with allowEagerRelations.',
      enforcedBy: {
        file: 'src/repository/repository-adapter.ts',
        symbol: 'RepositoryAdapter#assertRows',
      },
      boundedBy: ['REPOSITORY-SEC-009', 'REPOSITORY-SEC-010'],
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertRows',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-004',
      status: 'observed',
      title: 'A count hands the adapter only which rows match',
      statement:
        'count hands the adapter only where, join, withDeleted and ctx, after ' +
        'hooks and after the row-scope resolver: select, order, skip and take ' +
        'are never passed, also when a resolver adds them.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#count',
          },
        ],
      },
    },
  ],
  retired: [],
  expectations: {
    options: [
      {
        path: 'forRoot.entity.allowEagerRelations',
        absentMeans:
          'A result holding a relation the read did not join throws ' +
          '(REPOSITORY-SEC-009).',
        classification: 'override',
        entry: 'REPOSITORY-OVR-001',
      },
    ],
  },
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
