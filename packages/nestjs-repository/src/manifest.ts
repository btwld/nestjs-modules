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
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-032',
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
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-032',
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
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-038',
      title:
        'A write cannot move to another row, or name a row without its key',
      statement:
        'The data of update and replace, after hooks and again after the ' +
        'row-scope resolver, may not hold a primary key other than the ' +
        'named row’s; the resolver may not change the key an upsert names; ' +
        'and the row delete, deleteMany, softDelete or restore acts on, ' +
        'after hooks and the resolver, may not hold a key other than the ' +
        'one the caller named, taken before hooks run (for deleteMany, ' +
        'row by row), whether a hook changes it in place or in its output. ' +
        'Otherwise the write is refused with PRIMARY_KEY_IMMUTABLE ' +
        '(400) and nothing is written. Keys compare by value (a date by its ' +
        'time, binary by its bytes), so data repeating the same key is ' +
        'allowed, and the key checked is the key written. The row update, ' +
        'replace and the delete family hand the adapter must hold its ' +
        'primary key, or the write is refused as a usage error before the ' +
        'adapter. A deleteMany whose hooks change how many rows it names ' +
        'is refused as a usage error.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertKeyUnchanged',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertNamesRow',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertSameRowCount',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#sameKey',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#namedKey',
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
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-040',
      title: 'A create naming a stored row is refused',
      statement:
        'A create or createMany whose primary key names a row stored when ' +
        'it is checked, soft-deleted rows included, is refused with ' +
        'ENTITY_ALREADY_EXISTS (409) before anything is written, as is a ' +
        'createMany whose values name one primary key more than once. The ' +
        'check reads by key after the row-scope resolver, on the key that ' +
        'will be written; a create with no primary key reads nothing. The ' +
        'check and ' +
        'the write are atomic only as the caller’s transaction makes them, ' +
        'as the repository opens none.',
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
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-039',
      title: 'A write naming a stored soft-deleted row is refused',
      statement:
        'On an entity with a delete date column, update, replace and ' +
        'upsert read the stored row their primary key names, by key alone ' +
        'and soft-deleted rows included: an upsert after hooks and with the ' +
        'key they leave, update and replace after the row-scope resolver, ' +
        'whatever delete date the row passed holds. When that row is ' +
        'soft-deleted, the write is refused with SOFT_DELETED_IMMUTABLE ' +
        '(409), a write setting the delete date to null included, and ' +
        'the adapter’s write is not called. The read and the ' +
        'write are atomic only as the caller’s transaction makes them.',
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
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertStoredMutable',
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
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-033',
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
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-033',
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
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-033',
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
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-033',
      title:
        'A result property that is not a selected own column or a joined relation throws',
      statement:
        'Every row the adapter returns to find, findOne, findAndCount and ' +
        'each write is checked before it reaches the caller: every ' +
        'enumerable own property ' +
        'of a result row, and of each relation it holds, must be an own ' +
        'column, or a joined relation holding only that relation’s own ' +
        'columns; anything else throws REPOSITORY_QUERY_ERROR, and so does a ' +
        'joined relation missing from a row. On a read that selects columns, ' +
        'a row’s own columns must be among them, or it throws the same way. ' +
        'A row-scope resolver that hands back a read selecting more than it ' +
        'was handed, or nothing, is refused with REPOSITORY_QUERY_ERROR ' +
        'before the adapter. A property whose value is undefined is not ' +
        'counted.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertRows',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertSelectKept',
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
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-011',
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
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-031',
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
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-026',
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
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-011',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-034',
      title: 'An entity is governed, open or undeclared',
      statement:
        'Each entity is governed by the authority it names, declared open ' +
        'with a reason, or undeclared. Only a governed entity is decided by ' +
        'an authority; an open or undeclared one is not.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#requireAuthority',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-012',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-022',
      title: 'authority.required fails startup on an undeclared entity',
      statement:
        'With authority.required, through forRoot or forRootAsync, an entity ' +
        'with no authority declaration fails startup with ' +
        'AUTHORITY_BOOT_CHECK_FAILED_ERROR; one declared open with a reason ' +
        'starts.',
      evidence: {
        code: [
          {
            file: 'src/authority/authority-boot-checks.ts',
            symbol: 'checkAuthorityDeclarationCompleteness',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-013',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-015',
      title: 'An authority is attached once, and never request-scoped',
      statement:
        'A second attach of an authority to a repository fails with ' +
        'AUTHORITY_BOOT_CHECK_FAILED_ERROR and the first keeps deciding. An ' +
        'authority declared request-scoped, or request-scoped through a ' +
        'dependency, fails startup.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'attachAuthority',
          },
          {
            file: 'src/repository.module-definition.ts',
            symbol: 'assertResolversNotRequestScoped',
          },
          {
            file: 'src/repository-binding.check.ts',
            symbol: 'RepositoryBindingCheck#onModuleInit',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-014',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-001',
      title: 'A governed call before its authority is attached refuses',
      statement:
        'Every call to a governed entity whose authority is not attached is ' +
        'refused with AUTHORITY_UNBOUND_ERROR, and nothing is read or written.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#requireAuthority',
          },
          {
            file: 'src/authority/exceptions/authority-unbound.exception.ts',
            symbol: 'AuthorityUnboundException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-015',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-044',
      title: 'Each operation is decided by its own action',
      statement:
        'On a governed entity, find, findOne, findAndCount and count are ' +
        'decided as read; create and createMany as create; update and ' +
        'replace as update; upsert as both create and update; delete and ' +
        'deleteMany as delete; softDelete as soft delete; restore as ' +
        'restore. A refusal is AUTHORITY_REFUSED_ERROR (403), and nothing ' +
        'is written.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#authorize',
          },
          {
            file: 'src/authority/exceptions/authority-refused.exception.ts',
            symbol: 'AuthorityRefusedException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-016',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-001',
      title: 'A governed call with no actor refuses',
      statement:
        'A call to a governed entity with no ctx, or no actor on it, is ' +
        'refused with AUTHORITY_REFUSED_ERROR before the authority is asked.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#authorize',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#resolveActor',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-017',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-034',
      title: 'Decided at entry, from the caller’s ctx',
      statement:
        'A governed call is decided at its entry, before hooks and before ' +
        'any read the operation makes for itself, with the actor read from ' +
        'the ctx the caller passed, so a refusal never depends on what is ' +
        'stored.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#authorize',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-018',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-014',
      title: 'The authority is asked with every own column',
      statement:
        'Every request to the authority names the actor, the entity key, the ' +
        'action and every own column of the entity. A write also asks about ' +
        'read, without refusing on it, to know what its result may hold.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#authorize',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-019',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-024',
      title: 'A domain action is decided too, and only narrows',
      statement:
        'A write naming its domain action (action) is decided as that action ' +
        'as well as its own, and both must allow it, every column it writes ' +
        'included; a refusal of either writes nothing.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#authorize',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertWritable',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-020',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-007',
      title: 'A read naming a column the actor may not read refuses',
      statement:
        'On a governed entity, a read that selects, filters or sorts on a ' +
        'column the actor may not read, or joins, filters or sorts through a ' +
        'relation matched by one, is refused with AUTHORITY_REFUSED_ERROR ' +
        'before the adapter.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertReadableColumns',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-021',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-007',
      title: 'A read with no select is handed a select of readable columns',
      statement:
        'On a governed entity, a read that selects nothing, or selects an ' +
        'empty list, is given a select of only the columns the actor may ' +
        'read, before the row-scope resolver, unless the actor may read ' +
        'every column; when the actor may read none, it is refused with ' +
        'AUTHORITY_REFUSED_ERROR.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#toReadableQuery',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-022',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-018',
      title: 'within becomes a select of readable columns',
      statement:
        'A read with within and no select is given a select of the columns ' +
        'within names that the actor may read, before the row-scope ' +
        'resolver, unless that is every column, and within itself is not ' +
        'passed on; a name that is no ' +
        'column refuses with UNKNOWN_COLUMN, and a read left with no column ' +
        'is refused.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#toReadableQuery',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-023',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-006',
      title: 'Column checks see the caller’s columns, not row scope’s',
      statement:
        'Read and write column checks run on the call as the caller and its ' +
        'hooks shaped it, before the row-scope resolver adds or stamps its ' +
        'columns, so the actor needs no rights on those.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#toReadableQuery',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertWritable',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-024',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-009',
      title: 'A write’s columns must be allowed for every decided action',
      statement:
        'On a governed entity, each column a write sets, other than the ' +
        'primary key that names the row and the foreign key a cascade links ' +
        'a related row by, must be allowed for every action the write is ' +
        'decided as, or it is refused with AUTHORITY_REFUSED_ERROR before ' +
        'anything is written; a replace needs every column but the primary ' +
        'key to be writable.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertWritable',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertReplaceable',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-025',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-021',
      title:
        'A write whose row lacks a column it reads refuses when unreadable',
      statement:
        'A write whose row lacks the version it checks or the delete date it ' +
        'reads is refused with AUTHORITY_REFUSED_ERROR at entry, before any ' +
        'hook or read, when the actor may not read that column.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertReadsHeld',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-026',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-008',
      title: 'A write result holds the primary key and readable columns',
      statement:
        'On a governed entity, each row the adapter returns for a write is ' +
        'handed back holding its primary key and only the columns the actor ' +
        'may read, the rest removed.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#toReadableRow',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-027',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-010',
      title: 'Joins into governed rows are decided as the caller',
      statement:
        'A read joining a relation whose rows an authority governs is ' +
        'decided as read on that entity, as the caller of the ctx the call ' +
        'arrived with; a filter or sort on a column of it the actor may not ' +
        'read is refused, and each joined row holds only the columns the ' +
        'actor may read of it.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#authorizeJoins',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#toReadableJoins',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-028',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-001',
      title: 'A refusal’s message names only the action and entity',
      statement:
        'An AUTHORITY_REFUSED_ERROR message names only the action and the ' +
        'entity key; why it was refused, the actor, the columns and any ' +
        'pending gate are kept in its context.',
      evidence: {
        code: [
          {
            file: 'src/authority/exceptions/authority-refused.exception.ts',
            symbol: 'AuthorityRefusedException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-029',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-005',
      title: 'An activity record is not decided by the store’s authority',
      statement:
        'The activity record of a decided write is written to its store ' +
        'without the store’s authority deciding it; a caller writing or ' +
        'reading the store directly is decided as its caller.',
      evidence: {
        code: [
          {
            file: 'src/activity/activity-writer.ts',
            symbol: 'ActivityWriter#record',
          },
          {
            file: 'src/authority/internal-call.ts',
            symbol: 'internalCall',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-030',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-005',
      title: 'Row scope’s check that a row is the caller’s is not decided',
      statement:
        'The read RowScopeBase makes to check that a row a write names is ' +
        'the caller’s is not decided by the entity’s authority, so an actor ' +
        'who may write but not read can write a row of theirs; a read the ' +
        'actor makes is decided as its caller.',
      evidence: {
        code: [
          {
            file: 'src/row-scope/row-scope-base.ts',
            symbol: 'RowScopeBase#precheck',
          },
          {
            file: 'src/authority/internal-call.ts',
            symbol: 'internalCall',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-031',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-005',
      title: 'A cascade’s reads of related rows are not decided',
      statement:
        'The reads a cascade makes to find the related rows it writes or ' +
        'removes are not decided by the related entity’s authority; the ' +
        'writes themselves are decided as their caller.',
      evidence: {
        code: [
          {
            file: 'src/cascade/cascade-writer.ts',
            symbol: 'CascadeWriter#sync',
          },
          {
            file: 'src/cascade/cascade-writer.ts',
            symbol: 'CascadeWriter#remove',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-032',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-012',
      title: 'A cascade’s linking foreign key is not counted against the actor',
      statement:
        'On a cascade’s create or update of a related row, the foreign key ' +
        'the repository sets to the parent’s key is not counted against the ' +
        'actor’s columns; the same column written by a caller directly is ' +
        'checked.',
      evidence: {
        code: [
          {
            file: 'src/cascade/cascade-writer.ts',
            symbol: 'CascadeWriter#linkedOptions',
          },
          {
            file: 'src/authority/internal-call.ts',
            symbol: 'linkedCall',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-033',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-016',
      title: 'Marks are made only inside the package, and never reach a hook',
      statement:
        'internalCall and linkedCall are exported from no entry point. A ' +
        'mark applies only to the options object it was made with, and only ' +
        'on the repository it names: a later call on the same ctx is ' +
        'decided as its caller. A read’s hooks are handed a copy of its ' +
        'options, never the marked object, so options a hook passes to any ' +
        'repository, the same one included, are decided as its caller.',
      evidence: {
        code: [
          {
            file: 'src/authority/internal-call.ts',
            symbol: 'isInternalCall',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#hookOptions',
          },
          {
            file: 'src/authority/internal-call.ts',
            symbol: 'linkedColumns',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-034',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-001',
      title: 'CaslAuthority: a deny wins; no allow refuses',
      statement:
        'CaslAuthority refuses when no rule allows, lets a deny win whatever ' +
        'order the rules come in, and narrows columns by the fields its ' +
        'rules name.',
      evidence: {
        code: [
          {
            file: 'src/casl/casl-authority.ts',
            symbol: 'CaslAuthority#decide',
          },
          {
            file: 'src/casl/casl-authority.ts',
            symbol: 'CaslAuthority#createSnapshot',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-035',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-034',
      title: 'CaslAuthority: a gate only when every applicable deny is pending',
      statement:
        'CaslAuthority reports a refusal as pending, with a gate, only when ' +
        'every deny that refuses it is pending; a deny that is not pending ' +
        'is final.',
      evidence: {
        code: [
          {
            file: 'src/casl/casl-authority.ts',
            symbol: 'CaslAuthority#decide',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-036',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-023',
      title: 'CaslAuthority: rules it cannot read or interpret fail the call',
      statement:
        'When the rules cannot be read, every call on that ctx for that ' +
        'actor fails; rules ' +
        'naming a subject, action or column it does not know fail with ' +
        'CASL_AUTHORITY_RULES_INVALID_ERROR.',
      evidence: {
        code: [
          {
            file: 'src/casl/casl-authority.ts',
            symbol: 'CaslAuthority#ruleProblems',
          },
          {
            file: 'src/casl/exceptions/casl-authority-rules-invalid.exception.ts',
            symbol: 'CaslAuthorityRulesInvalidException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-037',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-034',
      title: 'CaslAuthority: one snapshot per ctx and actor',
      statement:
        'CaslAuthority asks for the rules once per ctx and actor, so every ' +
        'check in a call agrees, and never answers one actor from another’s ' +
        'rules on the same ctx.',
      evidence: {
        code: [
          {
            file: 'src/casl/casl-authority.ts',
            symbol: 'CaslAuthority#snapshotFor',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-006',
      status: 'observed',
      title: 'CaslAuthority is told at startup what it governs',
      statement:
        'A repository governed by CaslAuthority tells it at startup which ' +
        'entity it governs and that entity’s columns, so rules naming them ' +
        'are accepted.',
      evidence: {
        code: [
          {
            file: 'src/casl/casl-authority.ts',
            symbol: 'CaslAuthority#govern',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-038',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-035',
      title: 'Every operation consults the resolver before the adapter',
      statement:
        'Every operation on a scoped entity hands its call to the row-scope ' +
        'resolver after hooks and before the adapter is handed that ' +
        'operation; a batch write hands ' +
        'each element on its own, and a refusal of any element writes none.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#applyQueryScope',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#applyWriteScope',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#applyWriteScopeMany',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-039',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-043',
      title:
        'A soft delete or restore that writes nothing still consults the resolver',
      statement:
        'A softDelete of a row whose stored copy is already soft-deleted, or ' +
        'a restore of a row whose stored copy is not, writes nothing, and ' +
        'still hands the row to the resolver first. Whether the stored copy ' +
        'is soft-deleted is read by key, not taken from the row passed.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#softDelete',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-040',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-035',
      title: 'A scoped entity with no resolver refuses every call',
      statement:
        'Every call to an entity declared scoped whose resolver is not ' +
        'attached is refused with ROW_SCOPE_UNBOUND before the adapter.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#requireRowScope',
          },
          {
            file: 'src/row-scope/exceptions/row-scope-unbound.exception.ts',
            symbol: 'RowScopeUnboundException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-041',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-035',
      title: 'The scope comes from the caller’s overlay, at entry',
      statement:
        'The scope handed to the resolver is read from the RowScopeCtx ' +
        'overlay on the ctx the caller passed, at the call’s entry and ' +
        'before hooks, so a hook replacing the ctx cannot change it; with no ' +
        'overlay or no ctx, the resolver is handed no scope.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#resolveRowScopeContext',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-043',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-035',
      title: 'RowScopeBase reads add the scope columns',
      statement:
        'RowScopeBase adds to every read an equality on each scope column ' +
        'the caller is held to, ANDed with the caller’s filter; a scope with ' +
        'no columns reads nothing, and a missing or non-scalar scope value ' +
        'is refused (403).',
      evidence: {
        code: [
          {
            file: 'src/row-scope/row-scope-base.ts',
            symbol: 'RowScopeBase#scopeQuery',
          },
          {
            file: 'src/row-scope/row-scope-base.ts',
            symbol: 'RowScopeBase#predicatesOf',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-044',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-035',
      title: 'RowScopeBase pre-checks a stored row a write names',
      statement:
        'Before update, replace, delete, deleteMany, softDelete, restore, and ' +
        'an upsert whose key names a stored row, RowScopeBase reads that row ' +
        'by its primary key and every scope column, soft-deleted rows ' +
        'included; when none is found, or the key is missing, the write is ' +
        'refused (404), and a key that is not a scalar is refused (400).',
      evidence: {
        code: [
          {
            file: 'src/row-scope/row-scope-base.ts',
            symbol: 'RowScopeBase#precheck',
          },
          {
            file: 'src/row-scope/row-scope-base.ts',
            symbol: 'RowScopeBase#resolveKey',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-045',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-035',
      title: 'RowScopeBase stamps writes, and refuses a foreign scope',
      statement:
        'RowScopeBase stamps every scope column onto the value of create, ' +
        'createMany, update, replace and upsert, as a copy; a value holding ' +
        'another scope’s value is refused (403), and so is every write when ' +
        'the caller’s scope resolves to no columns.',
      evidence: {
        code: [
          {
            file: 'src/row-scope/row-scope-base.ts',
            symbol: 'RowScopeBase#stampOrRefuse',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-046',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-035',
      title: 'Writes use every scope column',
      statement:
        'RowScopeBase writes use every scope column, whatever relax returns: ' +
        'a relaxed caller is still stamped with, and pre-checked against, its ' +
        'full scope, and needs a value for each column.',
      evidence: {
        code: [
          {
            file: 'src/row-scope/row-scope-base.ts',
            symbol: 'RowScopeBase#scopeWrite',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-047',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-035',
      title: 'A join into scoped rows refuses',
      statement:
        'A read joining a relation whose rows have a row scope is refused ' +
        '(400) before the adapter, unless both sides meet the joinable ' +
        'conditions (REPOSITORY-SEC-048); a many-to-many through scoped ' +
        'junction rows is always refused.',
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
      id: 'REPOSITORY-SEC-048',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-035',
      title: 'The joinable exception and its conditions',
      statement:
        'A join into scoped rows is allowed only when both resolvers are ' +
        'joinable, the relation is not a many-to-many, the target has scope ' +
        'columns, every column the target enforces for the caller is ' +
        'enforced by the root from the same key, and the join matches each ' +
        'such column to itself; otherwise the read is refused (400). The ' +
        'response names no scope column.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#sharedScopeJoin',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-049',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-035',
      title: 'Row-scope startup refusals',
      statement:
        'Startup fails with ROW_SCOPE_BOOT_CHECK_FAILED for an entity with no ' +
        'row scope that relates to scoped rows or reads through scoped ' +
        'junction rows; a scoped entity with no primary key, or whose ' +
        'resolver scopes by a column it lacks; and, with ' +
        'requireRowScopeDeclaration, an entity with no row scope declaration.',
      evidence: {
        code: [
          {
            file: 'src/row-scope/row-scope-boot-checks.ts',
            symbol: 'checkRelationsIntoScoped',
          },
          {
            file: 'src/row-scope/row-scope-boot-checks.ts',
            symbol: 'checkDeclarationCompleteness',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'attachRowScope',
          },
        ],
      },
    },
    {
      kind: 'OVR',
      id: 'REPOSITORY-OVR-002',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-031',
      title: 'joinable resolvers may join scoped rows',
      statement:
        'With joinable resolvers on both sides meeting the conditions of ' +
        'REPOSITORY-SEC-048, a read may join a relation into scoped rows.',
      relaxes: 'REPOSITORY-SEC-047',
      option: 'RowScopeBase.joinable',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#sharedScopeJoin',
          },
          {
            file: 'src/row-scope/row-scope-base.ts',
            symbol: 'RowScopeBase#joinable',
          },
        ],
      },
    },
    {
      kind: 'OVR',
      id: 'REPOSITORY-OVR-003',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-031',
      title: 'relax lets a caller read past some scope columns',
      statement:
        'A RowScopeBase relax function names the scope columns a caller is ' +
        'not held to on reads; those columns add no equality to its reads.',
      relaxes: 'REPOSITORY-SEC-043',
      option: 'RowScopeBase.relax',
      evidence: {
        code: [
          {
            file: 'src/row-scope/row-scope-base.ts',
            symbol: 'RowScopeBase#relaxedColumns',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-050',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-036',
      title: 'A cascade relation is written through the related repository',
      statement:
        'A relation opted in to cascade is taken out of the parent’s ' +
        'payload and its rows are written through the related entity’s own ' +
        'repository, with the parent’s key set as their foreign key whatever ' +
        'the payload held; they never reach the parent’s adapter.',
      evidence: {
        code: [
          {
            file: 'src/cascade/cascade-writer.ts',
            symbol: 'CascadeWriter#peel',
          },
          {
            file: 'src/cascade/cascade-writer.ts',
            symbol: 'CascadeWriter#create',
          },
          {
            file: 'src/cascade/cascade-writer.ts',
            symbol: 'CascadeWriter#linked',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-051',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-036',
      title: 'A cascade value of the wrong shape refuses',
      statement:
        'A cascade value that is not a list for a to-many relation, or not ' +
        'one row for a to-one relation, is refused with ' +
        'CASCADE_WRITE_REFUSED before anything is written. A to-one ' +
        'relation found with more than one stored row is refused with ' +
        'CASCADE_WRITE_REFUSED (409) before its related rows are written.',
      evidence: {
        code: [
          {
            file: 'src/cascade/cascade-writer.ts',
            symbol: 'CascadeWriter#listOf',
          },
          {
            file: 'src/exceptions/cascade-write.exception.ts',
            symbol: 'CascadeWriteException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-052',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-012',
      title: 'Every action a cascade write could take is decided first',
      statement:
        'Before the parent is written, every action a cascade write could ' +
        'take on each related entity is decided as the caller: create for a ' +
        'create; update and create for a merge, and delete where a to-one is ' +
        'set to null or a replace leaves to-many rows out, with that delete ' +
        'decided on everything it reaches. A refusal writes nothing.',
      evidence: {
        code: [
          {
            file: 'src/cascade/cascade-writer.ts',
            symbol: 'CascadeWriter#authorize',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-053',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-017',
      title: 'Related rows’ own columns are checked before the parent write',
      statement:
        'The own columns each related row names are checked against the ' +
        'related entity’s authority before the parent is written; a refusal ' +
        'there writes nothing. A column a related row’s hook adds is checked ' +
        'at that row’s own write, after the parent is written.',
      evidence: {
        code: [
          {
            file: 'src/cascade/cascade-writer.ts',
            symbol: 'CascadeWriter#authorize',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-054',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-020',
      title: 'Cascading removals are decided at entry',
      statement:
        'A delete, soft delete or restore of a parent is decided, at its ' +
        'entry and before any row is read, on every entity its cascade ' +
        'relations reach, however deep, whether or not they hold rows; a ' +
        'refusal removes nothing.',
      evidence: {
        code: [
          {
            file: 'src/cascade/cascade-writer.ts',
            symbol: 'CascadeWriter#authorizeRemoval',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-055',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-036',
      title: 'Related rows are removed before their parent',
      statement:
        'A cascading delete, soft delete or restore finds every related row ' +
        'of every named row first, then removes them through their own ' +
        'repositories, at every depth, before the parent rows are written.',
      evidence: {
        code: [
          {
            file: 'src/cascade/cascade-writer.ts',
            symbol: 'CascadeWriter#remove',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-056',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-020',
      title: 'Cascade startup refusals',
      statement:
        'Startup fails for a cascade relation whose foreign key the entity ' +
        'holds, a many-to-many, one whose related rows have no registered ' +
        'repository, one joined on anything but the entity’s primary key, ' +
        'one from or into rows without a primary key, cascade relations ' +
        'forming a cycle, and a soft-deleted entity cascading into rows ' +
        'without a delete date.',
      evidence: {
        code: [
          {
            file: 'src/cascade/cascade-boot-checks.ts',
            symbol: 'cascadeRelationsOf',
          },
          {
            file: 'src/cascade/cascade-boot-checks.ts',
            symbol: 'checkCascadeCycles',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-057',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-036',
      title: 'A mutable entity cannot cascade into append-only rows',
      statement:
        'Startup fails for a cascade relation from an entity that can change ' +
        'into append-only rows; from an append-only entity, only its creates ' +
        'cascade.',
      evidence: {
        code: [
          {
            file: 'src/cascade/cascade-boot-checks.ts',
            symbol: 'checkCascadeTargets',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-058',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-042',
      title: 'Activity records go through the store with the caller’s ctx',
      statement:
        'An entity registered with activity records every write through the ' +
        'store’s own repository, with createMany and the caller’s ctx, one ' +
        'record per stored row the write altered.',
      evidence: {
        code: [
          {
            file: 'src/activity/activity-writer.ts',
            symbol: 'ActivityWriter#record',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-059',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-036',
      title: 'A record that cannot be stored fails the write',
      statement:
        'When the store refuses or fails to store a record, the write fails ' +
        'with ACTIVITY_WRITE_FAILED, keeping the store’s refusal status and ' +
        'fault, or as an internal error when the store breaks.',
      evidence: {
        code: [
          {
            file: 'src/activity/activity-writer.ts',
            symbol: 'ActivityWriter#record',
          },
          {
            file: 'src/activity/exceptions/activity-write.exception.ts',
            symbol: 'ActivityWriteException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-060',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-036',
      title: 'Activity startup refusals',
      statement:
        'Startup fails with ACTIVITY_BOOT_CHECK_FAILED for an activity ' +
        'registration on an entity with no primary key; with omit but no ' +
        'values, or omitting a column the entity lacks; whose store is not ' +
        'registered, is the entity itself, is itself recorded, is not ' +
        'append-only or lacks a column of the record; or whose store ' +
        'declares no row scope while the entity is scoped.',
      evidence: {
        code: [
          {
            file: 'src/activity/activity-boot-checks.ts',
            symbol: 'activityBindingOf',
          },
          {
            file: 'src/activity/exceptions/activity-boot.exception.ts',
            symbol: 'ActivityBootException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-061',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-036',
      title: 'Hooks registered for an entity run on every call',
      statement:
        'Hooks registered for an entity in forRoot run on every call to it, ' +
        'whether or not the ctx carries hooks of its own, and with no ctx at ' +
        'all; a repository declaring hooks with no way to resolve them ' +
        'refuses to bind.',
      evidence: {
        code: [
          {
            file: 'src/hooks/repo-permeator-factory.ts',
            symbol: 'RepoPermeatorFactory',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-062',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-036',
      title: 'Hooks cannot change who a call is decided for',
      statement:
        'A call is decided, and its scope resolved, before its hooks run, so ' +
        'a hook cannot change who it is decided for; a hook passing its ' +
        'options or ctx to another repository is decided there as its ' +
        'caller, and the columns a hook adds to a related row are checked ' +
        'as the caller’s.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#authorize',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#resolveRowScopeContext',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-063',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-036',
      title: 'Hook startup refusals',
      statement:
        'Startup fails with HOOK_BOOT_CHECK_FAILED for a hook with no ' +
        'repository-hook decorator, one decorated for another subsystem, one ' +
        'the container cannot resolve, and the same hook class registered ' +
        'twice for one entity.',
      evidence: {
        code: [
          {
            file: 'src/hooks/hook-boot-checks.ts',
            symbol: 'checkHooksUsable',
          },
          {
            file: 'src/exceptions/hook-boot.exception.ts',
            symbol: 'HookBootException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-064',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-029',
      title: 'Append-only entities refuse every change',
      statement:
        'On an entity with writePolicy append-only, update, replace, upsert, ' +
        'delete, deleteMany, softDelete and restore are refused with ' +
        'APPEND_ONLY_VIOLATION before the adapter; create, createMany and ' +
        'reads are allowed.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertAppendable',
          },
          {
            file: 'src/write-policy/exceptions/append-only-violation.exception.ts',
            symbol: 'AppendOnlyViolationException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-065',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-036',
      title: 'Write-policy startup refusals',
      statement:
        'Startup fails with WRITE_POLICY_BOOT_CHECK_FAILED for an append-only ' +
        'entity with a delete date column and, with ' +
        'requireWritePolicyDeclaration, for an entity with no write policy.',
      evidence: {
        code: [
          {
            file: 'src/write-policy/write-policy-boot-checks.ts',
            symbol: 'checkNoSoftDeleteOnAppendOnly',
          },
          {
            file: 'src/write-policy/write-policy-boot-checks.ts',
            symbol: 'checkWritePolicyCompleteness',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-066',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-041',
      title: 'A correction chain past its depth, or with a cycle, throws',
      statement:
        'resolveCorrectionChain follows a record’s corrections, with the ' +
        'caller’s ctx, and throws rather than return a superseded record: ' +
        'CORRECTION_CHAIN_DEPTH when the chain is longer than maxDepth ' +
        '(100 when not given), and CORRECTION_CHAIN_CYCLE_ERROR when a ' +
        'correction it has already followed comes round again.',
      evidence: {
        code: [
          {
            file: 'src/write-policy/resolve-correction-chain.ts',
            symbol: 'resolveCorrectionChain',
          },
          {
            file: 'src/write-policy/exceptions/correction-chain-depth.exception.ts',
            symbol: 'CorrectionChainDepthException',
          },
          {
            file: 'src/write-policy/exceptions/correction-chain-cycle.exception.ts',
            symbol: 'CorrectionChainCycleException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-007',
      status: 'observed',
      title: 'The activity record’s shape',
      statement:
        'Each activity record holds the entity key, URN, operation, the ' +
        'row’s primary key, the columns changed, their values when values is ' +
        'set, the time and the caller’s correlation id. A create or replace ' +
        'changes every own column, an update or upsert the columns its ' +
        'payload named less the key, a soft delete or restore the delete ' +
        'date column, and a delete none.',
      evidence: {
        code: [
          {
            file: 'src/activity/activity-writer.ts',
            symbol: 'ActivityWriter#changedColumns',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-008',
      status: 'observed',
      title: 'Hook order',
      statement:
        'Hooks run in a fixed order around each operation, transition hooks ' +
        'outside the operation’s own, and several hooks on one method run in ' +
        'the order they are declared.',
      evidence: {
        code: [
          {
            file: 'src/hooks/repo-permeator-factory.ts',
            symbol: 'RepoPermeatorFactory',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-002',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-046',
      commitment: 'wont',
      title: 'No transactions of its own',
      statement: `The repository never opens a transaction scope or starts a transaction of its own; a call runs in the transaction the caller’s scope holds, if any, and atomicity is the implementer’s.`,
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-manager.ts',
            symbol: 'TransactionManager#getOrStart',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-009',
      status: 'observed',
      title: 'A scope shares one transaction per key',
      statement:
        'A run nested in another on the same ctx joins its scope, and each ' +
        'transaction key starts one transaction per scope, created with the ' +
        'context the scope runs under.',
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-scope.ts',
            symbol: 'TransactionScope#run',
          },
          {
            file: 'src/transaction/transaction-manager.ts',
            symbol: 'TransactionManager#getOrStart',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-010',
      status: 'observed',
      title: 'A run whose shared scope failed is refused',
      statement:
        'A run whose own operation succeeded, but whose shared scope already ' +
        'failed, nested or concurrent, rejects with TRANSACTION_SCOPE_FAILED, ' +
        'carrying the failure as its original error.',
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-scope.ts',
            symbol: 'TransactionScope#run',
          },
          {
            file: 'src/exceptions/transaction-scope-failed.exception.ts',
            symbol: 'TransactionScopeFailedException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-011',
      status: 'observed',
      title: 'A doomed scope starts no transaction',
      statement:
        'Once a scope has failed, getOrStart refuses with TRANSACTION_DOOMED, ' +
        'carrying the failure as its cause.',
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-manager.ts',
            symbol: 'TransactionManager#getOrStart',
          },
          {
            file: 'src/exceptions/transaction-doomed.exception.ts',
            symbol: 'TransactionDoomedException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-012',
      status: 'observed',
      title: 'A settled scope is closed',
      statement:
        'Once a scope has committed or rolled back, getOrStart and enter ' +
        'refuse with TRANSACTION_CLOSED.',
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-manager.ts',
            symbol: 'TransactionManager#getOrStart',
          },
          {
            file: 'src/exceptions/transaction-closed.exception.ts',
            symbol: 'TransactionClosedException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-013',
      status: 'observed',
      title: 'A refused commit is reported as the database’s',
      statement:
        'When the database refuses a commit and the factory describes the ' +
        'error, commitAll rejects with TRANSACTION_COMMIT_REFUSED, carrying ' +
        'the database, its code and the original error.',
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-manager.ts',
            symbol: 'TransactionManager#commitAll',
          },
          {
            file: 'src/exceptions/transaction-commit.exception.ts',
            symbol: 'TransactionCommitException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-014',
      status: 'observed',
      title: 'A partial multi-datasource commit is reported as heuristic',
      statement:
        'When a later datasource fails to commit after an earlier one ' +
        'committed, commitAll rejects with TRANSACTION_HEURISTIC_COMMIT, and ' +
        'the committed one is not rolled back.',
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-manager.ts',
            symbol: 'TransactionManager#commitAll',
          },
          {
            file: 'src/exceptions/transaction-heuristic-commit.exception.ts',
            symbol: 'TransactionHeuristicCommitException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-015',
      status: 'observed',
      title: 'A conflicting readOnly join is refused',
      statement:
        'A run joining a scope with a readOnly option that conflicts with ' +
        'the scope’s rejects with TRANSACTION_READ_ONLY_CONFLICT; a run that ' +
        'states none joins either.',
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-scope.ts',
            symbol: 'TransactionScope#run',
          },
          {
            file: 'src/exceptions/transaction-read-only-conflict.exception.ts',
            symbol: 'TransactionReadOnlyConflictException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-016',
      status: 'observed',
      title: 'A run past its timeout fails',
      statement:
        'A run that outlasts its timeout rejects with TRANSACTION_TIMEOUT, ' +
        'and its signal aborts with that exception.',
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-scope.ts',
            symbol: 'TransactionScope#run',
          },
          {
            file: 'src/exceptions/transaction-timeout.exception.ts',
            symbol: 'TransactionTimeoutException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-017',
      status: 'observed',
      title: 'A readOnly scope writes nothing',
      statement:
        'A repository write inside a scope started readOnly is refused ' +
        '(REPOSITORY-SEC-081), and the scope rolls its transactions back ' +
        'when its operation succeeds, never committing them.',
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-scope.ts',
            symbol: 'TransactionScope#run',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-018',
      status: 'observed',
      title: 'Commit and rollback callbacks',
      statement:
        'onCommit callbacks run once after the scope commits; onRollback ' +
        'callbacks run once after it rolls back.',
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-manager.ts',
            symbol: 'TransactionManager#onCommit',
          },
          {
            file: 'src/transaction/transaction-manager.ts',
            symbol: 'TransactionManager#flushOnCommitCallbacks',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-019',
      status: 'observed',
      title: 'A failing rollback never hides the failure',
      statement:
        'rollbackAll rolls back every transaction even when one rollback ' +
        'fails, and never rejects; a run surfaces its operation’s error, ' +
        'not a rollback failure that follows it.',
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-manager.ts',
            symbol: 'TransactionManager#rollbackAll',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-020',
      status: 'observed',
      title: 'A single-connection factory serializes its transactions',
      statement:
        'For a factory that declares supportsConcurrentTransactions false, a ' +
        'second scope waits to start on the same key until the first has ' +
        'committed or rolled back.',
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-queue.ts',
            symbol: 'TransactionQueue',
          },
          {
            file: 'src/transaction/transaction-factory-registry.ts',
            symbol: 'TransactionFactoryRegistry#queueFor',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-004',
      status: 'observed',
      commitment: 'will',
      title: 'A warning when no transaction factory is registered',
      statement:
        'At startup, and on the first run as a fallback, the transaction ' +
        'scope logs a warning when no transaction factory is registered.',
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-scope.ts',
            symbol: 'TransactionScope#onApplicationBootstrap',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-067',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-037',
      title: 'Duplicate repository keys refuse',
      statement:
        'Two registrations under one key fail with DUPLICATE_REPOSITORY_KEY ' +
        'when forRoot is built.',
      evidence: {
        code: [
          {
            file: 'src/repository.module-definition.ts',
            symbol: 'assertDistinctKeys',
          },
          {
            file: 'src/exceptions/repository-duplicate-key.exception.ts',
            symbol: 'RepositoryDuplicateKeyException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-068',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-037',
      title: 'Duplicate URNs refuse',
      statement:
        'Two registrations that read the same rows (the same URN), under ' +
        'one entity class or two, fail startup with DUPLICATE_REPOSITORY_URN.',
      evidence: {
        code: [
          {
            file: 'src/services/repository-registry.service.ts',
            symbol: 'RepositoryRegistryService#register',
          },
          {
            file: 'src/exceptions/repository-duplicate-urn.exception.ts',
            symbol: 'RepositoryDuplicateUrnException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-069',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-037',
      title: 'An unbound repository refuses every call',
      statement:
        'Every operation on a repository that was never bound is refused ' +
        'with REPOSITORY_UNBOUND.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#requireBinding',
          },
          {
            file: 'src/exceptions/repository-unbound.exception.ts',
            symbol: 'RepositoryUnboundException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-070',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-015',
      title: 'Bind and attach once',
      statement:
        'A repository is bound once and a row-scope resolver attached once; ' +
        'a second bind or attach fails with REPOSITORY_BOOT_CHECK_FAILED or ' +
        'ROW_SCOPE_BOOT_CHECK_FAILED.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'bindRepository',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'attachRowScope',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-071',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-037',
      title: 'Registration-shape refusals',
      statement:
        'Startup fails with REPOSITORY_BOOT_CHECK_FAILED for an adapter ' +
        'listed twice, an adapter registering something that is not a ' +
        'RepositoryAdapter, and forRoot imported more than once.',
      evidence: {
        code: [
          {
            file: 'src/repository.module-definition.ts',
            symbol: 'assertDistinctAdapters',
          },
          {
            file: 'src/repository-binding.ts',
            symbol: 'bindRepositories',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-072',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-037',
      title: 'Structural entity checks',
      statement:
        'Startup fails with REPOSITORY_BOOT_CHECK_FAILED for a composite ' +
        'primary key, a column backed by a getter or setter, a foreign key ' +
        'with no column of its own, and a relation also reported as a ' +
        'column.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-boot-checks.ts',
            symbol: 'checkSinglePrimaryKey',
          },
          {
            file: 'src/repository/repository-boot-checks.ts',
            symbol: 'checkNoAccessorColumns',
          },
          {
            file: 'src/repository/repository-boot-checks.ts',
            symbol: 'checkForeignKeyColumns',
          },
          {
            file: 'src/repository/repository-boot-checks.ts',
            symbol: 'checkColumnsAreNotRelations',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-073',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-047',
      title: 'Init-time binding checks',
      statement:
        'When the module initializes, startup fails if the repositories were ' +
        "never bound, or if a scoped entity's resolver or a governed " +
        "entity's authority was not attached by forRoot from its " +
        'declaration, as when it depends on something request-scoped. Only ' +
        'forRoot binds a repository or attaches its resolver and authority.',
      evidence: {
        code: [
          {
            file: 'src/repository-binding.check.ts',
            symbol: 'RepositoryBindingCheck#onModuleInit',
          },
          {
            file: 'src/repository-binding.check.ts',
            symbol: 'RepositoryBindingCheck#getBinding',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'attachedFromDeclarations',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'bindRepository',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-074',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-037',
      title: 'An entity is bound with the declarations forRoot was given',
      statement:
        'Each entity is checked and bound with the declarations forRoot was ' +
        'given (its row scope, authority, write policy, activity, hooks and ' +
        'each relation’s settings), whatever the adapter does to the entries ' +
        'it is handed.',
      evidence: {
        code: [
          {
            file: 'src/repository.module-definition.ts',
            symbol: 'createRepositoryRootModule',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-075',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-037',
      title:
        'Repositories are handed out only from the binding, where imported',
      statement:
        'forFeature hands out a repository only from the binding, so only ' +
        'once bound, and only to a module that imports it; a key forRoot ' +
        'does not register fails startup with REPOSITORY_BOOT_CHECK_FAILED.',
      evidence: {
        code: [
          {
            file: 'src/repository.module.ts',
            symbol: 'RepositoryModule#forFeature',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-076',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-037',
      title: 'A driver error reaches the caller as an internal fault',
      statement:
        'An error the adapter throws during a call reaches the caller as ' +
        'REPOSITORY_DATABASE_ERROR when the adapter describes it, else ' +
        'REPOSITORY_QUERY_ERROR: an internal fault with status 500 that ' +
        'keeps the error as its cause. Its response carries a generic ' +
        'message of its own, never the error’s detail, and the database’s ' +
        'own message is held in its context, not its message.',
      evidence: {
        code: [
          {
            file: 'src/hooks/repo-permeator-factory.ts',
            symbol: 'RepoPermeatorFactory',
          },
          {
            file: 'src/exceptions/repository-query.exception.ts',
            symbol: 'RepositoryQueryException',
          },
          {
            file: 'src/exceptions/repository-database.exception.ts',
            symbol: 'RepositoryDatabaseException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-021',
      status: 'observed',
      title: 'Transaction keys are unique across adapters',
      statement:
        'Two adapters registering one transaction key fail with ' +
        'REPOSITORY_BOOT_CHECK_FAILED when forRoot is built.',
      evidence: {
        code: [
          {
            file: 'src/repository.module-definition.ts',
            symbol: 'assertDistinctTransactionKeys',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-022',
      status: 'observed',
      title: 'Every non-federated exception class has a fault and an errorCode',
      statement:
        'Every non-federated RuntimeException subclass the package defines ' +
        'carries a fault and its own errorCode.',
      evidence: {
        code: [
          {
            file: 'src/exceptions/repository-query.exception.ts',
            symbol: 'RepositoryQueryException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-023',
      status: 'observed',
      title: 'The outbox joins the run',
      statement:
        'DurableMessaging.publish writes its messages in the caller’s scope, ' +
        'so they commit with it.',
      evidence: {
        code: [
          {
            file: 'src/durable/durable-messaging.service.ts',
            symbol: 'DurableMessaging#publish',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-024',
      status: 'observed',
      title: 'The outbox is refused outside a run',
      statement:
        'publish and once called outside a transaction scope are refused, ' +
        'writing nothing and running no work.',
      evidence: {
        code: [
          {
            file: 'src/durable/durable-messaging.service.ts',
            symbol: 'DurableMessaging#publish',
          },
          {
            file: 'src/durable/durable-messaging.service.ts',
            symbol: 'DurableMessaging#once',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-025',
      status: 'observed',
      title: 'The outbox rolls back with the run',
      statement:
        'Messages published in a scope that rolls back are not kept, and the ' +
        'inbox record of work that throws is dropped.',
      evidence: {
        code: [
          {
            file: 'src/durable/durable-messaging.service.ts',
            symbol: 'DurableMessaging#publish',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-026',
      status: 'observed',
      title: 'The relay wakes after commit',
      statement:
        'The relay is woken only after the scope commits, never when it ' +
        'rolls back.',
      evidence: {
        code: [
          {
            file: 'src/durable/durable-messaging.service.ts',
            symbol: 'DurableMessaging#publish',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-027',
      status: 'observed',
      title: 'An outbox failure fails the scope',
      statement:
        'When publish’s write or its transaction fails, or once’s work ' +
        'throws, the scope fails even if the caller catches the error.',
      evidence: {
        code: [
          {
            file: 'src/durable/durable-messaging.service.ts',
            symbol: 'DurableMessaging#publish',
          },
          {
            file: 'src/durable/durable-messaging.service.ts',
            symbol: 'DurableMessaging#once',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-028',
      status: 'observed',
      title: 'once runs the work once per message',
      statement:
        'once records the message in the inbox and runs the work in the ' +
        'scope; a second delivery of the same message reports a duplicate ' +
        'and runs nothing.',
      evidence: {
        code: [
          {
            file: 'src/durable/durable-messaging.service.ts',
            symbol: 'DurableMessaging#once',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-029',
      status: 'observed',
      title: 'The outbox refuses a driver that cannot bind',
      statement:
        'Startup fails with DURABLE_DRIVER_UNSUPPORTED when the driver cannot ' +
        'bind the registration.',
      evidence: {
        code: [
          {
            file: 'src/durable/durable-messaging.service.ts',
            symbol: 'DurableMessaging#onModuleInit',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-030',
      status: 'observed',
      title: 'The outbox refuses an unregistered key',
      statement:
        'Startup fails with DURABLE_DRIVER_UNSUPPORTED when no repository is ' +
        'registered under the key.',
      evidence: {
        code: [
          {
            file: 'src/durable/durable-messaging.service.ts',
            symbol: 'DurableMessaging#onModuleInit',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-031',
      status: 'observed',
      title: 'One outbox forRoot per application',
      statement:
        'A second DurableMessagingModule.forRoot in one application fails ' +
        'startup, with the same or other outbox options.',
      evidence: {
        code: [
          {
            file: 'src/durable/durable-messaging.module.ts',
            symbol: 'DurableMessagingModule',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-032',
      status: 'observed',
      title: 'What forRoot registers from an adapter',
      statement: `RepositoryModule.forRoot() binds, under each entity’s repository token, the repository its adapter’s register provides, and registers the transaction factories the adapter returns.`,
      evidence: {
        code: [
          {
            file: 'src/interfaces/repository-module.interface.ts',
            symbol: 'RepositoryAdapterInterface',
          },
        ],
        decisions: ['REPOSITORY-DEC-046'],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-077',
      status: 'candidate',
      title:
        'An adapter reports exactly its own columns and declared relations',
      statement:
        'An adapter’s metadata reports each of the entity’s own columns and ' +
        'declared relations, and nothing else, with each relation’s target ' +
        'columns and join pairs (adapter contract).',
      evidence: {
        code: [
          {
            file: 'src/repository/interfaces/repository-metadata.interface.ts',
            symbol: 'RepositoryMetadataInterface',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-078',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-046',
      title: 'The checked query reaches the adapter unchanged',
      statement: `A read or count hands its adapter the select, where, order, join, skip, take and withDeleted of its checked query, unchanged: adding and dropping none, and adding none to a call that gives none. The checked query is the one its hooks and row scope leave, whose changes are covered by their own entries.`,
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#doFind',
          },
        ],
        decisions: ['REPOSITORY-DEC-046'],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-079',
      status: 'candidate',
      title: 'Counts count roots',
      statement:
        'An adapter’s count and findAndCount count the entity’s matching ' +
        'rows, not the rows of a joined relation (adapter contract).',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#doCount',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-080',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-044',
      title: 'Only softDelete sets the delete date',
      statement:
        'On an entity with a delete date column, the data of create, ' +
        'createMany, update, replace and upsert, after hooks, and the ' +
        'row-scope resolver’s value, are refused with ' +
        'DELETE_DATE_WRITE_REFUSED_ERROR (400) when they set the delete ' +
        'date to anything but null, before the adapter; a cascade’s ' +
        'related rows are refused the same way before the parent is ' +
        'written. Nothing is written when it fails.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertNoDeleteDate',
          },
          {
            file: 'src/exceptions/delete-date-write.exception.ts',
            symbol: 'DeleteDateWriteException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-081',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-045',
      title: 'No write runs inside a read-only scope',
      statement:
        'create, createMany, update, replace, upsert, delete, deleteMany, ' +
        'softDelete and restore called with a ctx in a scope started ' +
        'readOnly are refused with READ_ONLY_SCOPE_WRITE_ERROR at their ' +
        'entry, before the adapter, the same whether or not a transaction ' +
        'factory is registered. Nothing is written.',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertNotReadOnly',
          },
          {
            file: 'src/exceptions/read-only-scope-write.exception.ts',
            symbol: 'ReadOnlyScopeWriteException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-033',
      status: 'candidate',
      title: 'An adapter persists writes as the contract says',
      statement:
        'An adapter persists each write it is handed as its verb says, and ' +
        'returns the stored row (adapter contract).',
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#doCreate',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-007',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-046',
      commitment: 'wont',
      title: 'Adapters add nothing of their own',
      statement:
        'An adapter adds no eager loading unless opted in, no implicit join ' +
        'and no count behind a field name (adapter contract).',
      boundedBy: ['REPOSITORY-SEC-009', 'REPOSITORY-SEC-078'],
      evidence: {
        code: [
          {
            file: 'src/interfaces/repository-module.interface.ts',
            symbol: 'RepositoryAdapterInterface',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-034',
      status: 'observed',
      title: 'Transaction factories are registered by startup',
      statement:
        'When the module initializes, startup fails with ' +
        'REPOSITORY_BOOT_CHECK_FAILED for a transaction factory that was ' +
        'never registered because something it injects is request-scoped.',
      evidence: {
        code: [
          {
            file: 'src/repository-binding.check.ts',
            symbol: 'RepositoryBindingCheck#checkTransactionFactories',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-003',
      status: 'observed',
      commitment: 'will',
      title: 'Transactional handlers',
      statement:
        '@Transactional() on a handler or its class runs the handler in a ' +
        'transaction scope through TransactionInterceptor and ' +
        'TransactionalRunner, with its readOnly and timeout options; ' +
        '@Transactional(false) opts a method out.',
      boundedBy: [
        'REPOSITORY-INV-009',
        'REPOSITORY-INV-015',
        'REPOSITORY-INV-016',
        'REPOSITORY-INV-017',
      ],
      evidence: {
        code: [
          {
            file: 'src/transaction/transactional.decorator.ts',
            symbol: 'Transactional',
          },
          {
            file: 'src/transaction/transactional-runner.ts',
            symbol: 'TransactionalRunner',
          },
          {
            file: 'src/interceptors/transaction.interceptor.ts',
            symbol: 'TransactionInterceptor',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-005',
      status: 'observed',
      commitment: 'will',
      title: 'Testing helpers',
      statement:
        'The ./testing entry point provides createMockRepository and ' +
        'createMockTransaction for an implementer’s unit tests.',
      evidence: {
        code: [
          {
            file: 'src/testing/create-mock-repository.ts',
            symbol: 'createMockRepository',
          },
          {
            file: 'src/testing/create-mock-transaction.ts',
            symbol: 'createMockTransaction',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-006',
      status: 'observed',
      commitment: 'will',
      title: 'Durable messaging',
      statement:
        'The ./optional/outbox entry point registers the outbox and inbox on ' +
        'a repository registration with DurableMessagingModule.forRoot; ' +
        'DurableMessaging.publish and once run in that registration’s ' +
        'transaction.',
      boundedBy: [
        'REPOSITORY-INV-023',
        'REPOSITORY-INV-024',
        'REPOSITORY-INV-027',
        'REPOSITORY-INV-029',
      ],
      evidence: {
        code: [
          {
            file: 'src/durable/durable-messaging.module.ts',
            symbol: 'DurableMessagingModule',
          },
          {
            file: 'src/durable/durable-messaging.service.ts',
            symbol: 'DurableMessaging#publish',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-008',
      status: 'observed',
      commitment: 'will',
      title: 'Read rows',
      statement:
        'find, findOne, findAndCount and count read an entity’s rows, ' +
        'filtered by where, sorted by order and paged by skip and take.',
      boundedBy: [
        'REPOSITORY-SEC-006',
        'REPOSITORY-SEC-007',
        'REPOSITORY-SEC-008',
        'REPOSITORY-SEC-009',
        'REPOSITORY-SEC-015',
        'REPOSITORY-SEC-020',
        'REPOSITORY-SEC-038',
        'REPOSITORY-SEC-043',
      ],
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#find',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#findOne',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#findAndCount',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#count',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-009',
      status: 'observed',
      commitment: 'will',
      title: 'The query model',
      statement:
        'Where and OrderBy build filters and sorts from the operators, ' +
        'compound and never clauses, with type guards for each clause kind.',
      boundedBy: ['REPOSITORY-SEC-006', 'REPOSITORY-SEC-008'],
      evidence: {
        code: [
          { file: 'src/repository/where.helpers.ts', symbol: 'Where' },
          { file: 'src/repository/order-by.helpers.ts', symbol: 'OrderBy' },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-010',
      status: 'observed',
      commitment: 'will',
      title: 'Join declared relations',
      statement:
        'A read names the declared relations it joins in join, and filters ' +
        'or sorts on their columns.',
      boundedBy: [
        'REPOSITORY-SEC-007',
        'REPOSITORY-SEC-027',
        'REPOSITORY-SEC-047',
        'REPOSITORY-SEC-048',
      ],
      evidence: {
        code: [
          {
            file: 'src/repository/interfaces/join-clause.interface.ts',
            symbol: 'JoinClause',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-011',
      status: 'observed',
      commitment: 'will',
      title: 'Create rows',
      statement: 'create and createMany insert new rows.',
      boundedBy: [
        'REPOSITORY-SEC-001',
        'REPOSITORY-SEC-004',
        'REPOSITORY-SEC-024',
        'REPOSITORY-SEC-045',
      ],
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#create',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#createMany',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-012',
      status: 'observed',
      commitment: 'will',
      title: 'Change a row',
      statement:
        'update merges data onto a stored row; replace writes the row ' +
        'whole.',
      boundedBy: [
        'REPOSITORY-SEC-001',
        'REPOSITORY-SEC-002',
        'REPOSITORY-SEC-003',
        'REPOSITORY-SEC-024',
        'REPOSITORY-SEC-044',
        'REPOSITORY-INV-002',
      ],
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#update',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#replace',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-013',
      status: 'observed',
      commitment: 'will',
      title: 'Insert or change by key',
      statement: 'upsert inserts a row, or changes the row its key names.',
      boundedBy: [
        'REPOSITORY-SEC-001',
        'REPOSITORY-SEC-003',
        'REPOSITORY-SEC-005',
        'REPOSITORY-SEC-044',
        'REPOSITORY-SEC-045',
      ],
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#upsert',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-014',
      status: 'observed',
      commitment: 'will',
      title: 'Delete rows',
      statement: 'delete and deleteMany remove stored rows.',
      boundedBy: [
        'REPOSITORY-SEC-002',
        'REPOSITORY-SEC-044',
        'REPOSITORY-SEC-054',
        'REPOSITORY-SEC-055',
        'REPOSITORY-INV-003',
      ],
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#delete',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#deleteMany',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-015',
      status: 'observed',
      commitment: 'will',
      title: 'Soft delete and restore',
      statement: 'softDelete sets a row’s delete date; restore clears it.',
      boundedBy: [
        'REPOSITORY-SEC-002',
        'REPOSITORY-SEC-015',
        'REPOSITORY-SEC-039',
        'REPOSITORY-INV-001',
        'REPOSITORY-INV-002',
      ],
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#softDelete',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#restore',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-016',
      status: 'observed',
      commitment: 'will',
      title: 'Reported entity metadata',
      statement: `A repository registered through forRoot exposes, as its metadata, the metadata its adapter reports: the entity’s name, type, URN, own columns and declared relations. What each adapter reports is its conformance run’s.`,
      boundedBy: ['REPOSITORY-SEC-077'],
      evidence: {
        code: [
          {
            file: 'src/repository/interfaces/repository-metadata.interface.ts',
            symbol: 'RepositoryMetadataInterface',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-017',
      status: 'observed',
      commitment: 'will',
      title: 'Register entities with adapters',
      statement:
        'RepositoryModule.forRoot and forRootAsync register each adapter ' +
        'with its entities, imports and module options, and bind every ' +
        'repository at startup.',
      boundedBy: [
        'REPOSITORY-SEC-067',
        'REPOSITORY-SEC-068',
        'REPOSITORY-SEC-071',
        'REPOSITORY-SEC-072',
        'REPOSITORY-SEC-073',
      ],
      evidence: {
        code: [
          { file: 'src/repository.module.ts', symbol: 'RepositoryModule' },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-018',
      status: 'observed',
      commitment: 'will',
      title: 'Inject a repository by key',
      statement:
        'RepositoryModule.forFeature exposes repositories by key to a ' +
        'module, injected with @InjectDynamicRepository or the token from ' +
        'getDynamicRepositoryToken.',
      boundedBy: ['REPOSITORY-SEC-075'],
      evidence: {
        code: [
          {
            file: 'src/decorators/inject-dynamic-repository.decorator.ts',
            symbol: 'InjectDynamicRepository',
          },
          {
            file: 'src/utils/get-dynamic-repository-token.ts',
            symbol: 'getDynamicRepositoryToken',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-019',
      status: 'observed',
      commitment: 'will',
      title: 'Write an adapter',
      statement:
        'An adapter extends RepositoryAdapter, implements its do* methods ' +
        'and metadata, and registers its entities through ' +
        'RepositoryAdapterInterface.',
      boundedBy: [
        'REPOSITORY-SEC-077',
        'REPOSITORY-SEC-078',
        'REPOSITORY-SEC-079',
        'REPOSITORY-INV-032',
        'REPOSITORY-INV-033',
      ],
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter',
          },
          {
            file: 'src/interfaces/repository-module.interface.ts',
            symbol: 'RepositoryAdapterInterface',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-020',
      status: 'observed',
      commitment: 'will',
      title: 'Repository hooks',
      statement:
        'Hook classes decorated with RepoHook and @Before…/@After… methods ' +
        'run around repository operations, registered per entity in forRoot ' +
        'or carried by a call’s ctx; a write hook with replace overrides ' +
        'the caller’s values.',
      boundedBy: [
        'REPOSITORY-SEC-061',
        'REPOSITORY-SEC-062',
        'REPOSITORY-SEC-063',
        'REPOSITORY-INV-008',
      ],
      evidence: {
        code: [
          {
            file: 'src/hooks/repository-hook.decorators.ts',
            symbol: 'RepoHook',
          },
          {
            file: 'src/hooks/repo-permeator-factory.ts',
            symbol: 'RepoPermeatorFactory',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-021',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-019',
      commitment: 'will',
      title: 'Row scope',
      statement:
        'An entity declared scoped has its rows scoped by a resolver, built ' +
        'on RowScopeBase or written to RowScopeInterface, from the scope on ' +
        'the caller’s RowScopeCtx.',
      boundedBy: [
        'REPOSITORY-SEC-001',
        'REPOSITORY-SEC-003',
        'REPOSITORY-SEC-006',
        'REPOSITORY-SEC-007',
        'REPOSITORY-SEC-008',
        'REPOSITORY-SEC-038',
        'REPOSITORY-SEC-040',
        'REPOSITORY-SEC-041',
        'REPOSITORY-SEC-043',
        'REPOSITORY-SEC-044',
        'REPOSITORY-SEC-045',
        'REPOSITORY-SEC-046',
        'REPOSITORY-SEC-049',
      ],
      evidence: {
        code: [
          { file: 'src/row-scope/row-scope-base.ts', symbol: 'RowScopeBase' },
          {
            file: 'src/row-scope/interfaces/row-scope.interface.ts',
            symbol: 'RowScopeInterface',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-022',
      status: 'observed',
      commitment: 'will',
      title: 'Object authority',
      statement:
        'An entity declared governed has every call decided by its ' +
        'authority from the caller’s actor, by action and by column; one ' +
        'declared open records why.',
      boundedBy: [
        'REPOSITORY-SEC-013',
        'REPOSITORY-SEC-014',
        'REPOSITORY-SEC-015',
        'REPOSITORY-SEC-016',
        'REPOSITORY-SEC-017',
        'REPOSITORY-SEC-020',
        'REPOSITORY-SEC-024',
      ],
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#authorize',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-023',
      status: 'observed',
      commitment: 'will',
      title: 'Append-only entities and correction chains',
      statement:
        'An entity with writePolicy append-only takes only creates; ' +
        'resolveCorrectionChain follows the records that correct one to the ' +
        'current one.',
      boundedBy: [
        'REPOSITORY-SEC-064',
        'REPOSITORY-SEC-065',
        'REPOSITORY-SEC-066',
      ],
      evidence: {
        code: [
          {
            file: 'src/write-policy/resolve-correction-chain.ts',
            symbol: 'resolveCorrectionChain',
          },
          {
            file: 'src/write-policy/interfaces/write-policy-registration.interface.ts',
            symbol: 'isAppendOnly',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-024',
      status: 'observed',
      commitment: 'will',
      title: 'An activity record of every write',
      statement:
        'An entity registered with activity records each write in an ' +
        'append-only store, with the changed columns’ values when values is ' +
        'set, less those omit names.',
      boundedBy: [
        'REPOSITORY-SEC-029',
        'REPOSITORY-SEC-058',
        'REPOSITORY-SEC-059',
        'REPOSITORY-SEC-060',
        'REPOSITORY-INV-007',
      ],
      evidence: {
        code: [
          {
            file: 'src/activity/activity-writer.ts',
            symbol: 'ActivityWriter#record',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-025',
      status: 'observed',
      commitment: 'will',
      title: 'Cascade writes to child rows',
      statement:
        'A relation opted in to cascade has its child rows created, ' +
        'updated, deleted, soft deleted and restored with the parent; a ' +
        'restore of a parent that is not deleted restores no child row.',
      boundedBy: [
        'REPOSITORY-SEC-050',
        'REPOSITORY-SEC-051',
        'REPOSITORY-SEC-052',
        'REPOSITORY-SEC-053',
        'REPOSITORY-SEC-054',
        'REPOSITORY-SEC-055',
        'REPOSITORY-SEC-056',
        'REPOSITORY-SEC-057',
      ],
      evidence: {
        code: [
          { file: 'src/cascade/cascade-writer.ts', symbol: 'CascadeWriter' },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-026',
      status: 'observed',
      commitment: 'will',
      title: 'Join the implementer’s transaction',
      statement:
        'TransactionScope.run opens a scope the repository joins through ' +
        'TrxCtx, with getOrStart, onCommit and onRollback, under the ' +
        'module’s defaultTimeout.',
      boundedBy: [
        'REPOSITORY-INV-009',
        'REPOSITORY-INV-010',
        'REPOSITORY-INV-011',
        'REPOSITORY-INV-012',
        'REPOSITORY-INV-019',
      ],
      evidence: {
        code: [
          {
            file: 'src/transaction/transaction-scope.ts',
            symbol: 'TransactionScope#run',
          },
          {
            file: 'src/transaction/transaction-manager.ts',
            symbol: 'TransactionManager#getOrStart',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-027',
      status: 'observed',
      commitment: 'will',
      title: 'Translated database errors',
      statement:
        'A database error the adapter describes reaches the caller as a ' +
        'RepositoryDatabaseException naming the database and its own code.',
      boundedBy: ['REPOSITORY-SEC-076'],
      evidence: {
        code: [
          {
            file: 'src/exceptions/repository-database.exception.ts',
            symbol: 'RepositoryDatabaseException',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-028',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-003',
      commitment: 'will',
      title: 'CASL rules as an authority',
      statement:
        'The ./optional/casl entry point’s CaslAuthority decides calls from ' +
        'CASL rules, and lists rule problems and gaps, with the subjects and ' +
        'actions it is given.',
      boundedBy: [
        'REPOSITORY-SEC-034',
        'REPOSITORY-SEC-035',
        'REPOSITORY-SEC-036',
        'REPOSITORY-SEC-037',
        'REPOSITORY-INV-006',
      ],
      evidence: {
        code: [{ file: 'src/casl/casl-authority.ts', symbol: 'CaslAuthority' }],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-029',
      status: 'observed',
      commitment: 'will',
      title: 'The adapter conformance suite',
      statement:
        'The ./conformance/adapter entry point runs the adapter contract ' +
        'against an adapter’s harness, fixtures and declared capabilities.',
      boundedBy: [
        'REPOSITORY-SEC-077',
        'REPOSITORY-SEC-078',
        'REPOSITORY-SEC-079',
        'REPOSITORY-INV-033',
      ],
      evidence: {
        code: [
          {
            file: 'src/conformance/run-repository-conformance.ts',
            symbol: 'runRepositoryConformance',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-030',
      status: 'observed',
      commitment: 'will',
      title: 'The published manifest',
      statement:
        'The ./manifest entry point exports this manifest for tooling, ' +
        'valid against the strict manifest schema.',
      evidence: {
        code: [{ file: 'src/manifest.ts', symbol: 'manifest' }],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-031',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-018',
      commitment: 'will',
      title: 'Column selection',
      statement:
        'A read names, with select, the own columns the repository asks the ' +
        'adapter for; with no select, within is a ceiling on the columns it ' +
        'is given.',
      boundedBy: [
        'REPOSITORY-SEC-020',
        'REPOSITORY-SEC-021',
        'REPOSITORY-SEC-022',
      ],
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#toReadableQuery',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-032',
      status: 'observed',
      commitment: 'will',
      title: 'Reading soft-deleted rows',
      statement: `A read or count with withDeleted hands the adapter withDeleted for the entity and with every relation it joins. Including the soft-deleted rows, the entity’s and its joined relations’, is the adapter’s, checked by its conformance run.`,
      boundedBy: ['REPOSITORY-SEC-043'],
      evidence: {
        code: [
          {
            file: 'src/repository/interfaces/repository-options.interface.ts',
            symbol: 'RepositoryFindOneOptions',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-033',
      status: 'observed',
      commitment: 'will',
      title: 'Cross-request optimistic locking',
      statement:
        'A write stating expectedVersion is refused when the row’s version ' +
        'differs from it.',
      boundedBy: ['REPOSITORY-INV-002'],
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#assertExpectedVersion',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-034',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-024',
      commitment: 'will',
      title: 'Domain actions on writes',
      statement:
        'A write names the domain operation it carries out with action, and ' +
        'is decided as that action too.',
      boundedBy: ['REPOSITORY-SEC-019'],
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#authorize',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-035',
      status: 'observed',
      commitment: 'will',
      title: 'Per-call context',
      statement:
        'Each call takes the caller’s ctx, which carries its actor, its row ' +
        'scope, its transaction and its hooks.',
      boundedBy: ['REPOSITORY-SEC-016', 'REPOSITORY-SEC-041'],
      evidence: {
        code: [
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#resolveActor',
          },
          {
            file: 'src/repository/repository-adapter.ts',
            symbol: 'RepositoryAdapter#resolveRowScopeContext',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-036',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-022',
      commitment: 'will',
      title: 'Startup refusal of undeclared entities',
      statement:
        'requireRowScopeDeclaration, requireWritePolicyDeclaration and ' +
        'authority.required each make an entity without that declaration a ' +
        'startup failure.',
      boundedBy: [
        'REPOSITORY-SEC-012',
        'REPOSITORY-SEC-049',
        'REPOSITORY-SEC-065',
      ],
      evidence: {
        code: [
          {
            file: 'src/authority/authority-boot-checks.ts',
            symbol: 'checkAuthorityDeclarationCompleteness',
          },
          {
            file: 'src/row-scope/row-scope-boot-checks.ts',
            symbol: 'checkDeclarationCompleteness',
          },
          {
            file: 'src/write-policy/write-policy-boot-checks.ts',
            symbol: 'checkWritePolicyCompleteness',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-037',
      status: 'observed',
      commitment: 'will',
      title: 'Every refusal carries a stable errorCode',
      statement: `Every refusal the repository itself throws, its base classes' included, carries a fixed errorCode an adopter can rely on; a refusal an implementer throws through RowScopeBase's refuse() keeps what it carries.`,
      boundedBy: [
        'REPOSITORY-INV-022',
        'REPOSITORY-SEC-001',
        'REPOSITORY-SEC-003',
        'REPOSITORY-SEC-004',
        'REPOSITORY-SEC-005',
        'REPOSITORY-SEC-006',
        'REPOSITORY-SEC-009',
        'REPOSITORY-SEC-015',
        'REPOSITORY-SEC-051',
        'REPOSITORY-SEC-064',
      ],
      evidence: {
        code: [
          {
            file: 'src/exceptions/repository-query.exception.ts',
            symbol: 'RepositoryQueryException',
          },
        ],
      },
    },
  ],
  retired: [
    {
      id: 'REPOSITORY-SEC-042',
      retiredIn: 'REPOSITORY-DEC-028',
      reason:
        'Stated twice: REPOSITORY-SEC-001, SEC-003, SEC-006, SEC-007 and ' +
        'SEC-008 each apply their check after the row-scope resolver.',
    },
  ],
  expectations: {
    options: [
      {
        path: 'RowScopeBase.joinable',
        absentMeans:
          'No join into or out of the scoped entity (REPOSITORY-SEC-047).',
        classification: 'override',
        entry: 'REPOSITORY-OVR-002',
      },
      {
        path: 'RowScopeBase.relax',
        absentMeans:
          'Every scope column is enforced on reads (REPOSITORY-SEC-043).',
        classification: 'override',
        entry: 'REPOSITORY-OVR-003',
      },
      {
        path: 'forRoot.entity.allowEagerRelations',
        absentMeans:
          'A result holding a relation the read did not join throws ' +
          '(REPOSITORY-SEC-009).',
        classification: 'override',
        entry: 'REPOSITORY-OVR-001',
      },
      {
        path: 'call.select',
        absentMeans:
          'The repository asks the adapter for every own column, less those ' +
          'the actor may not read.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-031',
      },
      {
        path: 'call.within',
        absentMeans:
          'No ceiling: the repository asks the adapter for what select names, ' +
          'or for every own column.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-031',
      },
      {
        path: 'call.withDeleted',
        absentMeans:
          'Soft-deleted rows are left out, on the entity and on every ' +
          'relation the read joins.',
        classification: 'unclassified',
      },
      {
        path: 'call.expectedVersion',
        absentMeans:
          'update and replace still guard on the version of the row passed; ' +
          'delete, softDelete and restore are not version-guarded.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-033',
      },
      {
        path: 'call.action',
        absentMeans:
          'The write is decided only as its own action (create, update, …).',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-034',
      },
      {
        path: 'call.ctx',
        absentMeans:
          'No actor and no scope: a governed entity refuses the call, and the ' +
          'row-scope resolver is handed no scope.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-035',
      },
      {
        path: 'forRoot.defaultTimeout',
        absentMeans: 'Transactions time out after 30000 ms.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-026',
      },
      {
        path: 'forRoot.requireRowScopeDeclaration',
        absentMeans: 'Off: an entity with no rowScope starts unscoped.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-036',
      },
      {
        path: 'forRoot.requireWritePolicyDeclaration',
        absentMeans: 'Off: an entity with no writePolicy is mutable.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-036',
      },
      {
        path: 'forRoot.authority.required',
        absentMeans:
          'Off: an entity with no authority declaration is open, with nobody ' +
          'having decided so.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-036',
      },
      {
        path: 'forRoot.entity.rowScope',
        absentMeans:
          'The entity is unscoped, unless requireRowScopeDeclaration is set.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-021',
      },
      {
        path: 'forRoot.entity.authority',
        absentMeans: 'The entity is open, unless authority.required is set.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-022',
      },
      {
        path: 'forRoot.entity.writePolicy',
        absentMeans:
          'The entity is mutable, unless requireWritePolicyDeclaration is set.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-023',
      },
      {
        path: 'forRoot.entity.activity',
        absentMeans: 'No activity records are written.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-024',
      },
      {
        path: 'forRoot.entity.activity.values',
        absentMeans: 'Records name the changed columns, not their values.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-024',
      },
      {
        path: 'forRoot.entity.activity.omit',
        absentMeans: 'With values, every changed column’s value is recorded.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-024',
      },
      {
        path: 'forRoot.entity.hooks',
        absentMeans: 'Only the hooks a call’s ctx carries run.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-020',
      },
      {
        path: 'hook.replace',
        absentMeans:
          'A write hook’s output is merged onto the payload, and the caller ' +
          'wins on conflict.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-020',
      },
      {
        path: 'forRoot.entity.relations.cascade',
        absentMeans:
          'The relation is not written with the entity; a payload holding it ' +
          'is refused (REPOSITORY-SEC-001).',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-025',
      },
      {
        path: 'Transactional.readOnly',
        absentMeans: 'The transaction commits when the operation succeeds.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-003',
      },
      {
        path: 'Transactional.timeout',
        absentMeans: 'The module’s defaultTimeout applies.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-003',
      },
      {
        path: 'CaslAuthority.subjects',
        absentMeans: 'Rules may name only the entities it governs.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-028',
      },
      {
        path: 'CaslAuthority.actions',
        absentMeans: 'Rules may name only the six repository actions.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-028',
      },
      {
        path: 'DurableMessaging.outbox',
        absentMeans: 'OutboxModule.forRoot() runs with its own defaults.',
        classification: 'feature-switch',
        entry: 'REPOSITORY-FEAT-006',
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
