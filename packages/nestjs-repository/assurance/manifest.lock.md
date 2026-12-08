# @concepta/nestjs-repository manifest lock

Generated from the manifest and the test results. Do not edit.

## REPOSITORY-FEAT-001

- kind: FEAT · status: accepted · decidedIn: REPOSITORY-DEC-026
- boundedBy: REPOSITORY-SEC-009, REPOSITORY-SEC-010
- statement: sha256:cfa989b9e506
- covers:
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a relation the read did not join
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a relation the read did not join
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a relation the read did not join

## REPOSITORY-FEAT-002

- kind: FEAT · status: accepted · decidedIn: REPOSITORY-DEC-046
- statement: sha256:74b98dc3a4ca
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/no-own-transaction.spec.ts › the repository and transactions > opens no transaction and defines no transaction context for a call outside one
  - packages/nestjs-repository/src/transaction/__tests__/no-own-transaction.spec.ts › the repository and transactions > opens none of its own for a call inside the caller’s

## REPOSITORY-FEAT-003

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-INV-009, REPOSITORY-INV-015, REPOSITORY-INV-016, REPOSITORY-INV-017
- statement: sha256:860c112b1501
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transactional-runner.spec.ts › TransactionalRunner > run > should wrap operation in transaction when @Transactional present
  - packages/nestjs-repository/src/transaction/__tests__/transactional.decorator.spec.ts › Transactional decorator > should apply metadata with readOnly=true

## REPOSITORY-FEAT-004

- kind: FEAT · status: observed
- statement: sha256:65da3be32961
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > onApplicationBootstrap > should also warn from the first run() call, as a fallback for a boot-time warning that never reached its logger transport
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > onApplicationBootstrap > should warn when no transaction factory is registered

## REPOSITORY-FEAT-005

- kind: FEAT · status: observed
- statement: sha256:9fd29a3ef14a
- covers:
  - packages/nestjs-repository/src/testing/__tests__/testing-helpers.spec.ts › the ./testing entry point > gives a mocked repository an implementer stubs and checks
  - packages/nestjs-repository/src/testing/__tests__/testing-helpers.spec.ts › the ./testing entry point > gives a mocked transaction that runs the work and records its commit hooks

## REPOSITORY-FEAT-006

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-INV-023, REPOSITORY-INV-024, REPOSITORY-INV-027, REPOSITORY-INV-029
- statement: sha256:b019a01aa582
- covers:
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > once > records the message and runs the work once
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > publish > writes the messages in the scope, and they commit with it

## REPOSITORY-FEAT-007

- kind: FEAT · status: accepted · decidedIn: REPOSITORY-DEC-046
- boundedBy: REPOSITORY-SEC-009, REPOSITORY-SEC-078
- statement: sha256:2e473f84bb7b
- covers: none

## REPOSITORY-FEAT-008

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-006, REPOSITORY-SEC-007, REPOSITORY-SEC-008, REPOSITORY-SEC-009, REPOSITORY-SEC-015, REPOSITORY-SEC-020, REPOSITORY-SEC-038, REPOSITORY-SEC-043
- statement: sha256:ce99d62dd08b
- covers:
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > passes own columns and joined relations to the adapter
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > passes own columns and joined relations to the adapter
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > passes own columns and joined relations to the adapter
  - packages/nestjs-repository/src/repository/__tests__/read-rows.spec.ts › reading rows > count counts the rows where matches, whatever page is asked for
  - packages/nestjs-repository/src/repository/__tests__/read-rows.spec.ts › reading rows > find reads the rows where matches, sorted by order and paged by skip and take
  - packages/nestjs-repository/src/repository/__tests__/read-rows.spec.ts › reading rows > findAndCount reads a page of the rows where matches, with the count of all of them
  - packages/nestjs-repository/src/repository/__tests__/read-rows.spec.ts › reading rows > findOne reads the first row where matches, by order

## REPOSITORY-FEAT-009

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-006, REPOSITORY-SEC-008
- statement: sha256:5ba0b82a5192
- covers:
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > passes own columns and joined relations to the adapter
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > passes own columns and joined relations to the adapter
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > passes own columns and joined relations to the adapter
  - packages/nestjs-repository/src/repository/__tests__/where.helpers.spec.ts › Where > instance API > never() should delegate to Where.never
  - packages/nestjs-repository/src/repository/__tests__/where.helpers.spec.ts › Where > type guards > isWhereCondition() > should return false for a compound clause

## REPOSITORY-FEAT-010

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-007, REPOSITORY-SEC-027, REPOSITORY-SEC-047, REPOSITORY-SEC-048
- statement: sha256:1d1181a583df
- covers:
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > passes own columns and joined relations to the adapter
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > passes own columns and joined relations to the adapter
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > passes own columns and joined relations to the adapter

## REPOSITORY-FEAT-011

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-001, REPOSITORY-SEC-004, REPOSITORY-SEC-024, REPOSITORY-SEC-045
- statement: sha256:d213b1d32991
- covers:
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > records each row of a createMany and a deleteMany, by its own key
  - packages/nestjs-repository/src/repository/__tests__/create-guard.spec.ts › create guard > allows a create with no primary key, without reading

## REPOSITORY-FEAT-012

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-INV-002, REPOSITORY-SEC-001, REPOSITORY-SEC-002, REPOSITORY-SEC-003, REPOSITORY-SEC-024, REPOSITORY-SEC-044
- statement: sha256:fb802b573a1b
- covers:
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > records a replace with every own column of the replaced row
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > allows data that repeats the same primary key

## REPOSITORY-FEAT-013

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-001, REPOSITORY-SEC-003, REPOSITORY-SEC-005, REPOSITORY-SEC-044, REPOSITORY-SEC-045
- statement: sha256:ad5da577fc43
- covers:
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > upsert > should allow upsert when no existing row is found
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › row scope bound through RepositoryModule.forRoot > writes to the caller's own row > upserts onto it

## REPOSITORY-FEAT-014

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-INV-003, REPOSITORY-SEC-002, REPOSITORY-SEC-044, REPOSITORY-SEC-054, REPOSITORY-SEC-055
- statement: sha256:9d868ec6d238
- covers:
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > records each row of a createMany and a deleteMany, by its own key
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > delete > should delegate to doDelete when expectedVersion matches

## REPOSITORY-FEAT-015

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-INV-001, REPOSITORY-INV-002, REPOSITORY-SEC-002, REPOSITORY-SEC-015, REPOSITORY-SEC-039
- statement: sha256:2b21fe18d4eb
- covers:
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > records a soft delete and a restore by the delete-date column
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > softDelete > should delegate to doSoftDelete for a live entity

## REPOSITORY-FEAT-016

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-077
- statement: sha256:75cf5a062792
- covers:
  - packages/nestjs-repository/src/repository/__tests__/exposed-metadata.spec.ts › a repository’s metadata > is what its adapter reports, as an app injects it

## REPOSITORY-FEAT-017

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-067, REPOSITORY-SEC-068, REPOSITORY-SEC-071, REPOSITORY-SEC-072, REPOSITORY-SEC-073
- statement: sha256:c264361aca93
- covers:
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryModule.forFeature > binds every adapter's repositories
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryModule.forFeature > registered with imports and module options > forRoot binds every adapter's repositories, with its imports and module options
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryModule.forFeature > registered with imports and module options > forRootAsync binds every adapter's repositories, with its imports and module options

## REPOSITORY-FEAT-018

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-075
- statement: sha256:e14259f1a689
- covers:
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryModule.forFeature > binds every adapter's repositories
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryModule.forFeature > keeps a repository out of a module that did not ask for it

## REPOSITORY-FEAT-019

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-INV-032, REPOSITORY-INV-033, REPOSITORY-SEC-077, REPOSITORY-SEC-078, REPOSITORY-SEC-079
- statement: sha256:2301811659ff
- covers:
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryModule.forFeature > binds every adapter's repositories
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryRegistryService > should throw when an adapter registers something other than a RepositoryAdapter

## REPOSITORY-FEAT-020

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-INV-008, REPOSITORY-SEC-061, REPOSITORY-SEC-062, REPOSITORY-SEC-063
- statement: sha256:91c0cafc5582
- covers:
  - packages/nestjs-repository/src/hooks/__tests__/hook-lifecycle.spec.ts › repository hooks > a write hook changing the data > lets a { replace: true } hook override the caller's value
  - packages/nestjs-repository/src/hooks/__tests__/hook-registration.spec.ts › repository hook registration > runs a registered hook on a context that carries none of its own

## REPOSITORY-FEAT-021

- kind: FEAT · status: accepted · decidedIn: REPOSITORY-DEC-019
- boundedBy: REPOSITORY-SEC-001, REPOSITORY-SEC-003, REPOSITORY-SEC-006, REPOSITORY-SEC-007, REPOSITORY-SEC-008, REPOSITORY-SEC-038, REPOSITORY-SEC-040, REPOSITORY-SEC-041, REPOSITORY-SEC-043, REPOSITORY-SEC-044, REPOSITORY-SEC-045, REPOSITORY-SEC-046, REPOSITORY-SEC-049
- statement: sha256:577d0277cb72
- covers:
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > rule 1 — reads inject the scope columns > adds an eq predicate for the scope column
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-ordering.spec.ts › row scope ordering guarantees > declared but unbound > does not refuse an entity declared open
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-ordering.spec.ts › row scope ordering guarantees > scope comes from the RowScopeCtx overlay > resolves the overlay for reads

## REPOSITORY-FEAT-022

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-013, REPOSITORY-SEC-014, REPOSITORY-SEC-015, REPOSITORY-SEC-016, REPOSITORY-SEC-017, REPOSITORY-SEC-020, REPOSITORY-SEC-024
- statement: sha256:d829afd91bd2
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'count': should run when the actor may take [ 'read' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'create': should run when the actor may take [ 'create' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'createMany': should run when the actor may take [ 'create' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'delete': should run when the actor may take [ 'delete' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'deleteMany': should run when the actor may take [ 'delete' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'find': should run when the actor may take [ 'read' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'findAndCount': should run when the actor may take [ 'read' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'findOne': should run when the actor may take [ 'read' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'replace': should run when the actor may take [ 'update' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'restore': should run when the actor may take [ 'restore' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'softDelete': should run when the actor may take [ 'softDelete' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'update': should run when the actor may take [ 'update' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'upsert': should run when the actor may take [ 'create', 'update' ]

## REPOSITORY-FEAT-023

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-064, REPOSITORY-SEC-065, REPOSITORY-SEC-066
- statement: sha256:f3a0de1715f3
- covers:
  - packages/nestjs-repository/src/write-policy/__tests__/append-only-guard.spec.ts › append-only guard > on an append-only entity > allows create
  - packages/nestjs-repository/src/write-policy/__tests__/resolve-correction-chain.spec.ts › resolveCorrectionChain > follows a chain to the end

## REPOSITORY-FEAT-024

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-INV-007, REPOSITORY-SEC-029, REPOSITORY-SEC-058, REPOSITORY-SEC-059, REPOSITORY-SEC-060
- statement: sha256:a0b6179c3bd9
- covers:
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > records a create with every own column it stored
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > values > records the new value of each changed column, less those omitted

## REPOSITORY-FEAT-025

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-050, REPOSITORY-SEC-051, REPOSITORY-SEC-052, REPOSITORY-SEC-053, REPOSITORY-SEC-054, REPOSITORY-SEC-055, REPOSITORY-SEC-056, REPOSITORY-SEC-057
- statement: sha256:5425e673f5e3
- covers:
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascading writes > create > sets the foreign key to the parent, whatever the payload held
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascading writes > delete > deletes related rows first, at every depth
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascading writes > restores no related row when the parent is not deleted
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascading writes > soft deletes and restores related rows at every depth
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascading writes > update > updates listed rows, creates new ones, and leaves the rest

## REPOSITORY-FEAT-026

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-INV-009, REPOSITORY-INV-010, REPOSITORY-INV-011, REPOSITORY-INV-012, REPOSITORY-INV-019
- statement: sha256:df7225f39b96
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > a scope the repository joins > runs onCommit callbacks after a run commits, and onRollback ones after a run fails
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > a scope the repository joins > times out a run after 30000 ms when the module sets no defaultTimeout
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > a scope the repository joins > times out a run with no timeout of its own after the module's defaultTimeout
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > run > should create the adapter transaction once, with the context the scope runs under

## REPOSITORY-FEAT-027

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-076
- statement: sha256:5a044081fa74
- covers:
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter.spec.ts › RepositoryAdapter > an adapter error > is wrapped by find in a RepositoryDatabaseException when the adapter reports it
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter.spec.ts › RepositoryAdapter > an adapter error > is wrapped by findOne in a RepositoryDatabaseException when the adapter reports it

## REPOSITORY-FEAT-028

- kind: FEAT · status: accepted · decidedIn: REPOSITORY-DEC-003
- boundedBy: REPOSITORY-INV-006, REPOSITORY-SEC-034, REPOSITORY-SEC-035, REPOSITORY-SEC-036, REPOSITORY-SEC-037
- statement: sha256:7bf7846dc9e9
- covers:
  - packages/nestjs-repository/src/casl/__tests__/casl-authority.spec.ts › CaslAuthority > names a rule may use > should list the same problems for rules checked before saving
  - packages/nestjs-repository/src/casl/__tests__/casl-authority.spec.ts › CaslAuthority > ruleGaps > should list each action on each subject it knows that no rule decides
  - packages/nestjs-repository/src/casl/__tests__/casl-authority.spec.ts › CaslAuthority > should govern a repository end to end

## REPOSITORY-FEAT-029

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-INV-033, REPOSITORY-SEC-077, REPOSITORY-SEC-078, REPOSITORY-SEC-079
- statement: sha256:562abee1a428
- covers:
  - packages/nestjs-repository/src/conformance/__tests__/run-repository-conformance.spec.ts › runRepositoryConformance > registers every section under the harness name

## REPOSITORY-FEAT-030

- kind: FEAT · status: observed
- statement: sha256:0b6352e91fd5
- covers:
  - packages/nestjs-repository/src/__tests__/manifest.spec.ts › the repository manifest > passes the strict manifest schema

## REPOSITORY-FEAT-031

- kind: FEAT · status: accepted · decidedIn: REPOSITORY-DEC-018
- boundedBy: REPOSITORY-SEC-020, REPOSITORY-SEC-021, REPOSITORY-SEC-022
- statement: sha256:1ee29ddce913
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > within > should read the columns within it the actor may read, leaving out the rest
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > passes own columns and joined relations to the adapter
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > passes own columns and joined relations to the adapter
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > passes own columns and joined relations to the adapter

## REPOSITORY-FEAT-032

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-043
- statement: sha256:521d4229dd12
- covers:
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › a read with withDeleted > find hands the adapter withDeleted with the relations it joins
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › a read with withDeleted > findAndCount hands the adapter withDeleted with the relations it joins
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › a read with withDeleted > findOne hands the adapter withDeleted with the relations it joins
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a count may take > hands the adapter only which rows match

## REPOSITORY-FEAT-033

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-INV-002
- statement: sha256:6e7a4b732c44
- covers:
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > delete > should delegate to doDelete when expectedVersion matches
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > update > should reject without calling doUpdate when expectedVersion mismatches

## REPOSITORY-FEAT-034

- kind: FEAT · status: accepted · decidedIn: REPOSITORY-DEC-024
- boundedBy: REPOSITORY-SEC-019
- statement: sha256:553aa8df1d30
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > a write naming its domain operation > should let it through when both allow it
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > a write naming its domain operation > should refuse it when the authority refuses the operation, its own action allowed

## REPOSITORY-FEAT-035

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-016, REPOSITORY-SEC-041
- statement: sha256:7b699fdc71a0
- covers:
  - packages/nestjs-repository/src/hooks/__tests__/hook-registration.spec.ts › repository hook registration > still runs a route-declared hook that was never registered
  - packages/nestjs-repository/src/repository/__tests__/per-call-context.spec.ts › a call on the caller’s ctx > is decided for its actor, scoped to its tenant, run in its transaction and through its hooks
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter.spec.ts › RepositoryAdapter > an adapter error > fails the caller’s transaction scope when the adapter reports it ended the transaction: true
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter.spec.ts › RepositoryAdapter > an adapter error > leaves the caller’s transaction scope when the adapter reports it ended the transaction: false
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-ordering.spec.ts › row scope ordering guarantees > scope comes from the RowScopeCtx overlay > resolves the overlay for reads

## REPOSITORY-FEAT-036

- kind: FEAT · status: accepted · decidedIn: REPOSITORY-DEC-022
- boundedBy: REPOSITORY-SEC-012, REPOSITORY-SEC-049, REPOSITORY-SEC-065
- statement: sha256:a81ed58a98fb
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > startup > should accept an open entity when declarations are required
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > startup > should refuse an undeclared entity when declarations are required
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-boot-checks.spec.ts › row scope boot checks > declaration completeness > fails an entity with no declaration
  - packages/nestjs-repository/src/write-policy/__tests__/write-policy-boot-checks.spec.ts › write policy boot checks > declaration completeness > fails on an undeclared entity

## REPOSITORY-FEAT-037

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-INV-022, REPOSITORY-SEC-001, REPOSITORY-SEC-003, REPOSITORY-SEC-004, REPOSITORY-SEC-005, REPOSITORY-SEC-006, REPOSITORY-SEC-009, REPOSITORY-SEC-015, REPOSITORY-SEC-051, REPOSITORY-SEC-064
- statement: sha256:9610f5a5c0d5
- covers:
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal an implementer throws through refuse() > keeps what it carries
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'OrderBy.relDot() on a path that is no…' carries 'REPOSITORY_QUERY_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'Where.and() with no condition' carries 'REPOSITORY_QUERY_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'Where.relDot() on a path that is not …' carries 'REPOSITORY_QUERY_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a compound operator it does not know' carries 'REPOSITORY_INTERNAL_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a filter on a relation the read does …' carries 'REPOSITORY_QUERY_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a filter past the branch limit' carries 'REPOSITORY_QUERY_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a guarded write naming a row that hol…' carries 'REPOSITORY_WRITE_REFUSED_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a join into row-scoped rows' carries 'REPOSITORY_QUERY_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a join on an unknown relation' carries 'REPOSITORY_QUERY_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a join that could reach rows outside …' carries 'REPOSITORY_QUERY_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a read with no scope value on the req…' carries 'AUTHORITY_REFUSED_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a second DurableMessagingModule.forRo…' carries 'REPOSITORY_BOOT_CHECK_FAILED'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a soft delete of an entity with no so…' carries 'REPOSITORY_WRITE_REFUSED_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a sort direction other than ASC or DE…' carries 'REPOSITORY_QUERY_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a sort through a to-many relation' carries 'REPOSITORY_QUERY_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a transaction for a key with no facto…' carries 'REPOSITORY_INTERNAL_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a where node it does not know' carries 'REPOSITORY_INTERNAL_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a write naming a row its scope does n…' carries 'ENTITY_NOT_FOUND'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a write naming a row that holds no de…' carries 'REPOSITORY_WRITE_REFUSED_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a write naming a row that holds no pr…' carries 'REPOSITORY_WRITE_REFUSED_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a write naming no row by its key' carries 'ENTITY_NOT_FOUND'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a write of a row scoped elsewhere' carries 'AUTHORITY_REFUSED_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a write under a row scope with no sco…' carries 'AUTHORITY_REFUSED_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a write whose hooks change how many r…' carries 'REPOSITORY_WRITE_REFUSED_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'a write with an unusable key' carries 'REPOSITORY_WRITE_REFUSED_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'an expected version on an entity with…' carries 'REPOSITORY_WRITE_REFUSED_ERROR'
  - packages/nestjs-repository/src/repository/__tests__/refusal-error-codes.spec.ts › a refusal the repository throws > for 'an upsert with an incomplete key' carries 'REPOSITORY_WRITE_REFUSED_ERROR'

## REPOSITORY-INV-001

- kind: INV · status: observed
- statement: sha256:d200096f6c6d
- covers:
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > on an entity with no soft-delete column > should refuse restore before the adapter
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > on an entity with no soft-delete column > should refuse softDelete before the adapter

## REPOSITORY-INV-002

- kind: INV · status: observed
- statement: sha256:c384cf7a5971
- covers:
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > a row passed without its version > should refuse update and replace without calling the adapter
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > an entity with no version column > should throw a usage RuntimeException when expectedVersion is supplied
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > delete > should pass a versionGuard when expectedVersion is supplied
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > delete > should reject without calling doDelete when expectedVersion mismatches
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > delete > should skip the versionGuard when expectedVersion is omitted
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > replace > should pass a versionGuard to doReplace even with no expectedVersion
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > replace > should reject without calling doReplace when expectedVersion mismatches
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > restore > should conflict rather than no-op on a stored row restored since, with a stale expectedVersion
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > restore > should pass a versionGuard when expectedVersion is supplied
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > restore > should skip the versionGuard when expectedVersion is omitted
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > softDelete > should conflict rather than no-op on a stored row deleted again since, with a stale expectedVersion
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > softDelete > should conflict rather than no-op on an already-soft-deleted entity with a stale expectedVersion
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > softDelete > should skip the versionGuard when expectedVersion is omitted
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > update > should overwrite a caller-supplied versionGuard rather than honor it
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > update > should pass a versionGuard to doUpdate even with no expectedVersion
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > update > should reject without calling doUpdate when expectedVersion mismatches

## REPOSITORY-INV-003

- kind: INV · status: observed
- statement: sha256:4d59a42f2652
- covers:
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascading without row scope > deletes no related row when a parent a deleteMany names is no longer stored

## REPOSITORY-INV-004

- kind: INV · status: observed
- statement: sha256:2d1e188b252d
- covers:
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a count may take > hands the adapter only which rows match
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a count may take > hands the adapter only which rows match when a row scope resolver pages

## REPOSITORY-INV-006

- kind: INV · status: observed
- statement: sha256:5dc78ea9bc93
- covers:
  - packages/nestjs-repository/src/casl/__tests__/casl-authority.spec.ts › CaslAuthority > should govern a repository end to end

## REPOSITORY-INV-007

- kind: INV · status: observed
- statement: sha256:5a9ccb8d77ca
- covers:
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > records a create with every own column it stored
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > records a delete with no changed columns
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > records a replace with every own column of the replaced row
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > records a soft delete and a restore by the delete-date column
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > records an update with the columns its payload named, less the key
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > records an upsert with the columns its payload named, less the key

## REPOSITORY-INV-008

- kind: INV · status: observed
- statement: sha256:92ac6983b3c1
- covers:
  - packages/nestjs-repository/src/hooks/__tests__/hook-lifecycle.spec.ts › repository hooks > order of execution > runs the hooks for restore in order
  - packages/nestjs-repository/src/hooks/__tests__/hook-lifecycle.spec.ts › repository hooks > runs several hooks on one method in the order they are declared

## REPOSITORY-INV-009

- kind: INV · status: observed
- statement: sha256:d2860649947e
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > run > should create the adapter transaction once, with the context the scope runs under

## REPOSITORY-INV-010

- kind: INV · status: observed
- statement: sha256:224f20e38413
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > rejecting a participant whose shared scope already failed > should carry the failure that doomed the scope as originalError
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > rejecting a participant whose shared scope already failed > should reject the other side of a concurrent pair when its sibling fails

## REPOSITORY-INV-011

- kind: INV · status: observed
- statement: sha256:49332b164d67
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transaction-manager.spec.ts › TransactionManager > getOrStart > should refuse an open transaction once the scope has failed, carrying the failure

## REPOSITORY-INV-012

- kind: INV · status: observed
- statement: sha256:2a4047a4a6bd
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transaction-manager.spec.ts › TransactionManager > getOrStart > should throw TransactionClosedException once the scope is closed
  - packages/nestjs-repository/src/transaction/__tests__/transaction-manager.spec.ts › TransactionManager > lifecycle state > should throw TransactionClosedException from enter() once closed

## REPOSITORY-INV-013

- kind: INV · status: observed
- statement: sha256:4d9e7b02b2ed
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transaction-manager.spec.ts › TransactionManager > commitAll > a commit the database refused > rejects with TransactionCommitException when the factory describes the error
  - packages/nestjs-repository/src/transaction/__tests__/transaction-manager.spec.ts › TransactionManager > commitAll > a commit the database refused > sends no database name or text in its message, keeping them in its context

## REPOSITORY-INV-014

- kind: INV · status: observed
- statement: sha256:9725222ac58e
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transaction-manager.spec.ts › TransactionManager > commitAll > should reject with TransactionHeuristicCommitException when a later datasource fails after an earlier one already committed

## REPOSITORY-INV-015

- kind: INV · status: observed
- statement: sha256:b5166baeb6d2
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > readOnly transactions > should join a read-write scope silently when the joining run does not specify readOnly
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > readOnly transactions > should join a readOnly scope silently when the joining run does not specify readOnly
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > readOnly transactions > should throw TransactionReadOnlyConflictException when a read-write run joins a readOnly scope

## REPOSITORY-INV-016

- kind: INV · status: observed
- statement: sha256:6ee3abd24164
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > timeout handling > should abort the signal with a TransactionTimeoutException on timeout
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > timeout handling > should throw TransactionTimeoutException on timeout

## REPOSITORY-INV-017

- kind: INV · status: observed
- statement: sha256:01e0400f8a87
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > readOnly transactions > should rollback on success when readOnly=true

## REPOSITORY-INV-018

- kind: INV · status: observed
- statement: sha256:89d8acc07b86
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > onCommit / onRollback callbacks > should flush onCommit callbacks after successful commit
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > onCommit / onRollback callbacks > should flush onRollback callbacks after error rollback

## REPOSITORY-INV-019

- kind: INV · status: observed
- statement: sha256:094054002376
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transaction-manager.spec.ts › TransactionManager > rollbackAll > should never reject, even when a rollback fails
  - packages/nestjs-repository/src/transaction/__tests__/transaction-manager.spec.ts › TransactionManager > rollbackAll > should still roll back the other transactions when one rollback fails
  - packages/nestjs-repository/src/transaction/__tests__/transaction-scope.spec.ts › TransactionScope > commit and rollback lifecycle > should surface the operation error, not a rollback failure that happens while handling it

## REPOSITORY-INV-020

- kind: INV · status: observed
- statement: sha256:ca4bdf5513b4
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/transaction-manager.spec.ts › TransactionManager > serialization for single-connection factories (supportsConcurrentTransactions: false) > should make a second manager wait for the first to commit before starting on the same key

## REPOSITORY-INV-021

- kind: INV · status: observed
- statement: sha256:e2b13ed3a614
- covers:
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryRegistryService > should throw when two adapters register one transaction key

## REPOSITORY-INV-022

- kind: INV · status: observed
- statement: sha256:6d8607342786
- covers:
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'ActivityBootException' has errorCode='ACTIVITY_BOOT_CHECK_FAILED'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'ActivityBootException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'ActivityWriteException' has errorCode='ACTIVITY_WRITE_FAILED'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'ActivityWriteException' has fault='internal'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AppendOnlyViolationException' has errorCode='APPEND_ONLY_VIOLATION'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AppendOnlyViolationException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthorityBootException' has errorCode='AUTHORITY_BOOT_CHECK_FAILED_ERROR'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthorityBootException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthorityRefusedException' has errorCode='AUTHORITY_REFUSED_ERROR'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthorityRefusedException' has fault='client'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthorityUnboundException' has errorCode='AUTHORITY_UNBOUND_ERROR'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthorityUnboundException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'CascadeWriteException' has errorCode='CASCADE_WRITE_REFUSED'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'CascadeWriteException' has fault='client'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'CaslAuthorityRulesInvalidException' has errorCode='CASL_AUTHORITY_RULES_INVALID_ERROR'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'CaslAuthorityRulesInvalidException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'CorrectionChainCycleException' has errorCode='CORRECTION_CHAIN_CYCLE_ERROR'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'CorrectionChainCycleException' has fault='internal'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'CorrectionChainDepthException' has errorCode='CORRECTION_CHAIN_DEPTH'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'CorrectionChainDepthException' has fault='internal'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'DeleteDateWriteException' has errorCode='DELETE_DATE_WRITE_REFUSED_ERROR'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'DeleteDateWriteException' has fault='client'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'EntityAlreadyExistsException' has errorCode='ENTITY_ALREADY_EXISTS'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'EntityAlreadyExistsException' has fault='client'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'EntityNotFoundException' has errorCode='ENTITY_NOT_FOUND'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'EntityNotFoundException' has fault='client'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'HookBootException' has errorCode='HOOK_BOOT_CHECK_FAILED'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'HookBootException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'InvalidColumnValueException' has errorCode='INVALID_COLUMN_VALUE'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'InvalidColumnValueException' has fault='client'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'OptimisticLockException' has errorCode='OPTIMISTIC_LOCK_CONFLICT'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'OptimisticLockException' has fault='client'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'PrimaryKeyImmutableException' has errorCode='PRIMARY_KEY_IMMUTABLE'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'PrimaryKeyImmutableException' has fault='client'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'ReadOnlyScopeWriteException' has errorCode='READ_ONLY_SCOPE_WRITE_ERROR'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'ReadOnlyScopeWriteException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RelationWriteException' has errorCode='RELATION_WRITE_REFUSED'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RelationWriteException' has fault='client'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryBootException' has errorCode='REPOSITORY_BOOT_CHECK_FAILED'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryBootException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryDatabaseException' has errorCode='REPOSITORY_DATABASE_ERROR'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryDatabaseException' has fault='internal'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryDuplicateKeyException' has errorCode='DUPLICATE_REPOSITORY_KEY'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryDuplicateKeyException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryDuplicateUrnException' has errorCode='DUPLICATE_REPOSITORY_URN'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryDuplicateUrnException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryInternalException' has errorCode='REPOSITORY_INTERNAL_ERROR'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryInternalException' has fault='internal'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryQueryException' has errorCode='REPOSITORY_QUERY_ERROR'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryQueryException' has fault='internal'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryUnboundException' has errorCode='REPOSITORY_UNBOUND'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryUnboundException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryWriteRefusedException' has errorCode='REPOSITORY_WRITE_REFUSED_ERROR'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RepositoryWriteRefusedException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RowScopeBootException' has errorCode='ROW_SCOPE_BOOT_CHECK_FAILED'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RowScopeBootException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RowScopeUnboundException' has errorCode='ROW_SCOPE_UNBOUND'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RowScopeUnboundException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'SoftDeletedImmutableException' has errorCode='SOFT_DELETED_IMMUTABLE'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'SoftDeletedImmutableException' has fault='client'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TransactionClosedException' has errorCode='TRANSACTION_CLOSED'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TransactionClosedException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TransactionCommitException' has errorCode='TRANSACTION_COMMIT_REFUSED'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TransactionCommitException' has fault='internal'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TransactionDoomedException' has errorCode='TRANSACTION_DOOMED'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TransactionDoomedException' has fault='internal'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TransactionHeuristicCommitException' has errorCode='TRANSACTION_HEURISTIC_COMMIT'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TransactionHeuristicCommitException' has fault='internal'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TransactionReadOnlyConflictException' has errorCode='TRANSACTION_READ_ONLY_CONFLICT'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TransactionReadOnlyConflictException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TransactionScopeFailedException' has errorCode='TRANSACTION_SCOPE_FAILED'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TransactionScopeFailedException' has fault='internal'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TransactionTimeoutException' has errorCode='TRANSACTION_TIMEOUT'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TransactionTimeoutException' has fault='internal'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'UnknownColumnException' has errorCode='UNKNOWN_COLUMN'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'UnknownColumnException' has fault='client'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'UnsupportedDurableDriverException' has errorCode='DURABLE_DRIVER_UNSUPPORTED'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'UnsupportedDurableDriverException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'WritePolicyBootException' has errorCode='WRITE_POLICY_BOOT_CHECK_FAILED'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > 'WritePolicyBootException' has fault='usage'
  - packages/nestjs-repository/src/__tests__/exception-fault.spec.ts › exception fault classification > every RuntimeException subclass in this package is listed above

## REPOSITORY-INV-023

- kind: INV · status: observed
- statement: sha256:bb20eddb3275
- covers:
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > publish > writes the messages in the scope, and they commit with it

## REPOSITORY-INV-024

- kind: INV · status: observed
- statement: sha256:af5c564d0ef0
- covers:
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > once > refuses a call outside a run, without running the work
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > publish > refuses a call outside a run, writing nothing

## REPOSITORY-INV-025

- kind: INV · status: observed
- statement: sha256:ee88b5a780db
- covers:
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > once > drops the inbox record when the work throws
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > publish > leaves nothing behind when the scope rolls back

## REPOSITORY-INV-026

- kind: INV · status: observed
- statement: sha256:b597861441fe
- covers:
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > publish > does not wake the relay when the scope rolls back
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > publish > wakes the relay only after the scope commits

## REPOSITORY-INV-027

- kind: INV · status: observed
- statement: sha256:bd382f46504b
- covers:
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > once > fails the run when its transaction cannot start, even if the caller catches it
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > once > fails the run when the work throws, even if the caller catches it
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > publish > fails the scope when its transaction cannot start, even if the caller catches it
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > publish > fails the scope when its write fails, even if the caller catches it

## REPOSITORY-INV-028

- kind: INV · status: observed
- statement: sha256:94063dc46334
- covers:
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > once > records the message and runs the work once

## REPOSITORY-INV-029

- kind: INV · status: observed
- statement: sha256:f8336ded559a
- covers:
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > startup > refuses a registration its driver cannot bind

## REPOSITORY-INV-030

- kind: INV · status: observed
- statement: sha256:4c949f6bc55c
- covers:
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > startup > refuses a key nothing is registered under

## REPOSITORY-INV-031

- kind: INV · status: observed
- statement: sha256:c9d947e2630a
- covers:
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > startup > fails startup on a second forRoot() with the same outbox options too
  - packages/nestjs-repository/src/durable/__tests__/durable-messaging.spec.ts › DurableMessaging > startup > refuses a second forRoot() in the same application

## REPOSITORY-INV-032

- kind: INV · status: observed
- statement: sha256:0f568ff8e376
- covers:
  - packages/nestjs-repository/src/__tests__/adapter-registration.spec.ts › what forRoot registers from an adapter > binds each entity’s repository under its token
  - packages/nestjs-repository/src/__tests__/adapter-registration.spec.ts › what forRoot registers from an adapter > registers the transaction factories the adapter returns

## REPOSITORY-INV-033

- kind: INV · status: candidate
- statement: sha256:21c3854c457a
- covers: none

## REPOSITORY-INV-034

- kind: INV · status: observed
- statement: sha256:8e9ab3451398
- covers:
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryRegistryService > should throw at init when a transaction factory depends on something request-scoped

## REPOSITORY-OVR-001

- kind: OVR · status: accepted · decidedIn: REPOSITORY-DEC-031
- statement: sha256:ca0fe06dbc20
- covers:
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > with allowEagerRelations > refuses a relation loaded eagerly inside an unjoined relation
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > with allowEagerRelations > refuses an unjoined relation holding a value that is not a row
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > with allowEagerRelations > refuses an unjoined relation holding more than its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > with allowEagerRelations > returns a declared relation nobody joined, holding its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > with allowEagerRelations > still refuses a property that is not a relation

## REPOSITORY-OVR-002

- kind: OVR · status: accepted · decidedIn: REPOSITORY-DEC-031
- statement: sha256:31f4391450bc
- covers:
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › a join between entities scoped on the same terms > reaches the adapter between two joinable classes on the same column and key
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › a join between entities scoped on the same terms > reaches the adapter when both share a joinable resolver and the join matches its column

## REPOSITORY-OVR-003

- kind: OVR · status: accepted · decidedIn: REPOSITORY-DEC-031
- statement: sha256:8963c16e4a04
- covers:
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > relax — a caller that reads more broadly than it writes > leaves the caller's clause alone when every column is relaxed
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > relax — a caller that reads more broadly than it writes > needs no value for a relaxed column on a read, but does on a write

## REPOSITORY-SEC-001

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-032
- statement: sha256:31ef28059679
- covers:
  - packages/nestjs-repository/src/repository/__tests__/create-guard.spec.ts › create guard > a primary key that is also a join column > refuses a key supplied through the relation object
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > refuses on replace a key sent through a relation object
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > refuses on update a key sent through a relation object
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a relation a row-scope resolver adds > is refused on a write
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > accepts a date as a key value
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > accepts binary as a key value
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > every write entry point > refuses on create before the adapter is reached
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > every write entry point > refuses on createMany before the adapter is reached
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > every write entry point > refuses on replace before the adapter is reached
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > every write entry point > refuses on update before the adapter is reached
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > every write entry point > refuses on upsert before the adapter is reached
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > names the foreign key column to send instead
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > only the entity’s own columns reach the adapter > leaves off a property with no value
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > only the entity’s own columns reach the adapter > never passes on a property inherited from the payload’s prototype
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > only the entity’s own columns reach the adapter > never passes on a symbol-keyed property of the payload
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > only the entity’s own columns reach the adapter > refuses a function in place of a column value
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > only the entity’s own columns reach the adapter > refuses a property that is not a column
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses a one-to-many
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses a one-to-many as null
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses an empty one-to-many
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses an inverse relation
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses an object in a foreign key column
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses an object in a primary key column
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses an owning relation as a bare key
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses an owning relation as null
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses an owning relation object

## REPOSITORY-SEC-002

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-032
- statement: sha256:f5d4fd4d60f9
- covers:
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > a relation on the entity argument > is left out of replace
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > a relation on the entity argument > is left out of update
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > delete hands the adapter no relation property
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > deleteMany hands the adapter no relation property
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > leaves off a property with no value, without mutating the caller
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > leaves out a property that is not a column
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > refuses a function in a key column of the entity
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > refuses an object in a key column of the entity
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > restore hands the adapter no relation property
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > softDelete hands the adapter no relation property
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a relation a row-scope resolver adds > is removed before delete reaches the adapter
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a relation a row-scope resolver adds > is removed before deleteMany reaches the adapter
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a relation a row-scope resolver adds > is removed before restore reaches the adapter
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a relation a row-scope resolver adds > is removed before softDelete reaches the adapter
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > only the entity’s own columns reach the adapter > adds nothing an entity class initializes to the target
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > only the entity’s own columns reach the adapter > never passes on a symbol-keyed property of the row an update targets
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > only the entity’s own columns reach the adapter > reduces the row an update targets to its columns

## REPOSITORY-SEC-003

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-038
- statement: sha256:bff72e84f145
- covers:
  - packages/nestjs-repository/src/hooks/__tests__/hook-retarget.spec.ts › a delete-family hook handing on another row > acts on the row delete names, whatever key its hook hands on
  - packages/nestjs-repository/src/hooks/__tests__/hook-retarget.spec.ts › a delete-family hook handing on another row > acts on the row deleteMany names, whatever key its hook hands on
  - packages/nestjs-repository/src/hooks/__tests__/hook-retarget.spec.ts › a delete-family hook handing on another row > acts on the row restore names, whatever key its hook hands on
  - packages/nestjs-repository/src/hooks/__tests__/hook-retarget.spec.ts › a delete-family hook handing on another row > acts on the row softDelete names, whatever key its hook hands on
  - packages/nestjs-repository/src/hooks/__tests__/hook-retarget.spec.ts › a delete-family hook handing on another row > is refused on delete when it changes the named row’s key in place
  - packages/nestjs-repository/src/hooks/__tests__/hook-retarget.spec.ts › a delete-family hook handing on another row > is refused on delete when it supplies a key the named row lacks
  - packages/nestjs-repository/src/hooks/__tests__/hook-retarget.spec.ts › a delete-family hook handing on another row > is refused on deleteMany when it changes the named row’s key in place
  - packages/nestjs-repository/src/hooks/__tests__/hook-retarget.spec.ts › a delete-family hook handing on another row > is refused on deleteMany when it hands on more rows than were named
  - packages/nestjs-repository/src/hooks/__tests__/hook-retarget.spec.ts › a delete-family hook handing on another row > is refused on deleteMany when it supplies a key the named row lacks
  - packages/nestjs-repository/src/hooks/__tests__/hook-retarget.spec.ts › a delete-family hook handing on another row > is refused on restore when it changes the named row’s key in place
  - packages/nestjs-repository/src/hooks/__tests__/hook-retarget.spec.ts › a delete-family hook handing on another row > is refused on restore when it supplies a key the named row lacks
  - packages/nestjs-repository/src/hooks/__tests__/hook-retarget.spec.ts › a delete-family hook handing on another row > is refused on softDelete when it changes the named row’s key in place
  - packages/nestjs-repository/src/hooks/__tests__/hook-retarget.spec.ts › a delete-family hook handing on another row > is refused on softDelete when it supplies a key the named row lacks
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > a hook that rewrites the primary key > is refused on replace, though the caller named no key
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > a hook that rewrites the primary key > is refused on update, though the caller named no key
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > a payload whose key changes between reads > writes on replace the key the check saw
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > a payload whose key changes between reads > writes on update the key the check saw
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > allows data that repeats the same primary key
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > compares a binary primary key by its bytes
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > compares a date primary key by its time
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > refuses a replace whose data names a different row
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > refuses an update whose data names a different row
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a named row without its primary key > is refused on delete
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a named row without its primary key > is refused on delete when the row scope resolver drops it
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a named row without its primary key > is refused on deleteMany
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a named row without its primary key > is refused on deleteMany when the row scope resolver drops it
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a named row without its primary key > is refused on replace
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a named row without its primary key > is refused on restore
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a named row without its primary key > is refused on restore when the row scope resolver drops it
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a named row without its primary key > is refused on softDelete
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a named row without its primary key > is refused on softDelete when the row scope resolver drops it
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a named row without its primary key > is refused on update
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a primary key a row-scope resolver changes > is refused on delete
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a primary key a row-scope resolver changes > is refused on deleteMany
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a primary key a row-scope resolver changes > is refused on replace
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a primary key a row-scope resolver changes > is refused on restore
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a primary key a row-scope resolver changes > is refused on softDelete
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a primary key a row-scope resolver changes > is refused on update
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a primary key a row-scope resolver changes > is refused on upsert

## REPOSITORY-SEC-004

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-040
- statement: sha256:3f8a46289e9b
- covers:
  - packages/nestjs-repository/src/repository/__tests__/create-guard.spec.ts › create guard > a primary key that is also a join column > reads the key column
  - packages/nestjs-repository/src/repository/__tests__/create-guard.spec.ts › create guard > allows a create with no primary key, without reading
  - packages/nestjs-repository/src/repository/__tests__/create-guard.spec.ts › create guard > reads with withDeleted — a soft-deleted row still holds its key
  - packages/nestjs-repository/src/repository/__tests__/create-guard.spec.ts › create guard > refuses a create whose primary key already names a row
  - packages/nestjs-repository/src/repository/__tests__/create-guard.spec.ts › create guard > refuses a createMany naming one new key twice, before anything is written
  - packages/nestjs-repository/src/repository/__tests__/create-guard.spec.ts › create guard > refuses through createMany, before anything is written

## REPOSITORY-SEC-005

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-039
- statement: sha256:726d7509b001
- covers:
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > a row soft deleted after it was read > is refused by replace with { name: 'x' }, without calling the adapter’s write
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > a row soft deleted after it was read > is refused by replace with { name: 'x', dateDeleted: null }, without calling the adapter’s write
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > a row soft deleted after it was read > is refused by update with { dateDeleted: null }, without calling the adapter’s write
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > a row soft deleted after it was read > is refused by update with { name: 'x' }, without calling the adapter’s write
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > a row soft deleted after it was read > lets replace write a row that is still live
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > a row soft deleted after it was read > lets update write a row that is still live
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > upsert > should check the existing row with withDeleted: true
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > upsert > should check the row a hook names, when the caller named a different key
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > upsert > should check the row a hook names, when the caller named no key
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > upsert > should reject one setting the delete date back to null
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > upsert > should reject when the existing row at the primary key is soft-deleted

## REPOSITORY-SEC-006

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-033
- statement: sha256:cfa62bc04660
- covers:
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > checks what a row scope resolver returns
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a filter on a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a filter on a relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a filter on an unknown field
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a select of a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a sort on a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a filter on a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a filter on a relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a filter on an unknown field
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a select of a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a sort on a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a filter on a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a filter on a relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a filter on an unknown field
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a select of a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a sort on a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a filter on a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a filter on a relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a filter on an unknown field
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a select of a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a sort on a relation
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a read may name about a joined relation > refuses a filter on a field that is not a column of the relation
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a read may name about a joined relation > refuses a sort direction that is neither ascending nor descending
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a read may name about a joined relation > refuses a sort on a field that is not a column of the relation

## REPOSITORY-SEC-007

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-033
- statement: sha256:91e196a1a7f6
- covers:
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a filter on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a filter on an unjoined relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a filter on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a join on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a sort on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a sort on a to-many relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a filter on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a filter on an unjoined relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a filter on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a join on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a sort on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a sort on a to-many relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a filter on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a filter on an unjoined relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a filter on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a join on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a sort on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a sort on a to-many relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a filter on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a filter on an unjoined relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a filter on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a join on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a sort on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a sort on a to-many relation

## REPOSITORY-SEC-008

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-033
- statement: sha256:36f3b3da0d5f
- covers:
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a read may name about a joined relation > refuses a filter too complex to translate, whatever the adapter
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a read may name about a joined relation > refuses an OR of more branches than the limit, as an AND that expands to them

## REPOSITORY-SEC-009

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-033
- statement: sha256:c7acf4e84132
- covers:
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on create when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on createMany when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on delete when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on deleteMany when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on replace when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on restore when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on softDelete when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on update when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on upsert when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a joined relation holding more than its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a joined relation left off the row
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a joined relation set to undefined
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a joined to-many relation holding more than its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a relation the read did not join
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a row holding a property that is not a column
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a row holding an own column its read did not select
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a row scope resolver that drops the select
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a row scope resolver that selects a column it was not handed
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > sends no name of a hidden column the driver returned
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a joined relation holding more than its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a joined relation left off the row
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a joined relation set to undefined
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a joined to-many relation holding more than its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a relation the read did not join
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a row holding a property that is not a column
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a row holding an own column its read did not select
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a row scope resolver that drops the select
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a row scope resolver that selects a column it was not handed
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > sends no name of a hidden column the driver returned
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a joined relation holding more than its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a joined relation left off the row
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a joined relation set to undefined
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a joined to-many relation holding more than its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a relation the read did not join
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a row holding a property that is not a column
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a row holding an own column its read did not select
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a row scope resolver that drops the select
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a row scope resolver that selects a column it was not handed
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > sends no name of a hidden column the driver returned

## REPOSITORY-SEC-010

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-011
- statement: sha256:70d38af32a79
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > a junction an authority governs > should refuse at startup an eager entity with a relation through it
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > eager relations > should refuse at startup an eager entity with a relation into governed rows
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › row scope startup checks > refuses to start when an entity allowing eager relations relates to a scoped one

## REPOSITORY-SEC-011

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-034
- statement: sha256:366384f42679
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > an open or undeclared entity > 'open': should never consult an authority
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > an open or undeclared entity > 'undeclared': should never consult an authority
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > startup > should accept an undeclared entity when declarations are not required

## REPOSITORY-SEC-012

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-022
- statement: sha256:3b55364f82ad
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > startup > should refuse an undeclared entity when declarations are required

## REPOSITORY-SEC-013

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-015
- statement: sha256:01274db8d07f
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > startup > should refuse an authority declared request-scoped
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > startup > should refuse an authority request-scoped through a dependency
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > startup > should refuse replacing an attached authority

## REPOSITORY-SEC-014

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-001
- statement: sha256:5bf4b7e0493c
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > startup > should refuse every call before its authority is attached

## REPOSITORY-SEC-015

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-044
- statement: sha256:9c79630206e0
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'count': should refuse, writing nothing, without 'read'
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'count': should run when the actor may take [ 'read' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'create': should refuse, writing nothing, without 'create'
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'create': should run when the actor may take [ 'create' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'createMany': should refuse, writing nothing, without 'create'
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'createMany': should run when the actor may take [ 'create' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'delete': should refuse, writing nothing, without 'delete'
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'delete': should run when the actor may take [ 'delete' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'deleteMany': should refuse, writing nothing, without 'delete'
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'deleteMany': should run when the actor may take [ 'delete' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'find': should refuse, writing nothing, without 'read'
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'find': should run when the actor may take [ 'read' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'findAndCount': should refuse, writing nothing, without 'read'
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'findAndCount': should run when the actor may take [ 'read' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'findOne': should refuse, writing nothing, without 'read'
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'findOne': should run when the actor may take [ 'read' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'replace': should refuse, writing nothing, without 'update'
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'replace': should run when the actor may take [ 'update' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'restore': should refuse, writing nothing, without 'restore'
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'restore': should run when the actor may take [ 'restore' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'softDelete': should refuse, writing nothing, without 'softDelete'
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'softDelete': should run when the actor may take [ 'softDelete' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'update': should refuse, writing nothing, without 'update'
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'update': should run when the actor may take [ 'update' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'upsert': should refuse, writing nothing, without 'create'
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'upsert': should refuse, writing nothing, without 'update'
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'upsert': should run when the actor may take [ 'create', 'update' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > restore: should refuse the same whether the stored row is deleted or not
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > softDelete: should refuse the same whether the stored row is deleted or not

## REPOSITORY-SEC-016

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-001
- statement: sha256:19293a4008be
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'count': should refuse a call with no actor
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'create': should refuse a call with no actor
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'createMany': should refuse a call with no actor
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'delete': should refuse a call with no actor
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'deleteMany': should refuse a call with no actor
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'find': should refuse a call with no actor
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'findAndCount': should refuse a call with no actor
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'findOne': should refuse a call with no actor
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'replace': should refuse a call with no actor
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'restore': should refuse a call with no actor
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'softDelete': should refuse a call with no actor
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'update': should refuse a call with no actor
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'upsert': should refuse a call with no actor

## REPOSITORY-SEC-017

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-034
- statement: sha256:901889201d5a
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > should refuse a create naming a stored key before revealing it is taken
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > the columns a write reads from the row it is given > should refuse before any hook or read runs

## REPOSITORY-SEC-018

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-014
- statement: sha256:e9c330a9f7a0
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'count': should run when the actor may take [ 'read' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'create': should run when the actor may take [ 'create' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'createMany': should run when the actor may take [ 'create' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'delete': should run when the actor may take [ 'delete' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'deleteMany': should run when the actor may take [ 'delete' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'find': should run when the actor may take [ 'read' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'findAndCount': should run when the actor may take [ 'read' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'findOne': should run when the actor may take [ 'read' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'replace': should run when the actor may take [ 'update' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'restore': should run when the actor may take [ 'restore' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'softDelete': should run when the actor may take [ 'softDelete' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'update': should run when the actor may take [ 'update' ]
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > 'upsert': should run when the actor may take [ 'create', 'update' ]

## REPOSITORY-SEC-019

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-024
- statement: sha256:09fd27c78913
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > a write naming its domain operation > should refuse it when the authority refuses the operation, its own action allowed

## REPOSITORY-SEC-020

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-007
- statement: sha256:0100b8e79bbc
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > should refuse 'counting by' a column the actor may not read
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > should refuse 'filtering deep inside a compound on' a column the actor may not read
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > should refuse 'filtering on' a column the actor may not read
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > should refuse 'selecting' a column the actor may not read
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > should refuse 'sorting on' a column the actor may not read

## REPOSITORY-SEC-021

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-007
- statement: sha256:23a0490729f7
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > should read only the readable columns when the caller selects none
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > should refuse a read when the actor may read no column

## REPOSITORY-SEC-022

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-018
- statement: sha256:4cf74dae57ee
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > within > should hand on no select when it names every column the actor may read
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > within > should hand the row scope resolver the read already narrowed
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > within > should read the columns within it the actor may read, leaving out the rest
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > within > should refuse a read when the actor may read no column within it
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > within > should refuse an empty one from an actor limited to some columns
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > within > should refuse an empty one, rather than read every column
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > within > should refuse one naming no column of the entity

## REPOSITORY-SEC-023

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-006
- statement: sha256:b75e681c2130
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > reads > should not count the columns row scope adds against the caller

## REPOSITORY-SEC-024

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-009
- statement: sha256:86ed30098656
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > writes > should refuse a replace when any column is not writable, since it erases what it omits

## REPOSITORY-SEC-025

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-021
- statement: sha256:bd8b1db82cd6
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > the columns a write reads from the row it is given > should refuse before any hook or read runs

## REPOSITORY-SEC-026

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-008
- statement: sha256:b2692f427ff3
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > write results > should return only the primary key to an actor who may not read

## REPOSITORY-SEC-027

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-010
- statement: sha256:2d8b8dd864c6
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > joins > should hold only the readable columns of joined rows
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > joins > should refuse a join into rows the actor may not read

## REPOSITORY-SEC-028

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-001
- statement: sha256:e76c19ebe0a0
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > a governed entity > should name the action and entity key in the message, and why and who in the context

## REPOSITORY-SEC-029

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-005
- statement: sha256:3b19f42368ab
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-internal-calls.spec.ts › calls the repository makes itself > activity records > should record a decided write without deciding the record

## REPOSITORY-SEC-030

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-005
- statement: sha256:ff4de7213938
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-internal-calls.spec.ts › calls the repository makes itself > row scope's check that a row is the caller's > should let an actor who may only update update a row of theirs

## REPOSITORY-SEC-031

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-005
- statement: sha256:58aba91facf0
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > cascade > should delete related rows without reading them

## REPOSITORY-SEC-032

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-012
- statement: sha256:952f375ad475
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > cascade > the foreign key a cascade links a related row by > should not be counted against the actor on a cascaded create
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > cascade > the foreign key a cascade links a related row by > should not be counted against the actor on a cascaded update
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > cascade > the foreign key a cascade links a related row by > should still be checked when the caller writes the related row itself

## REPOSITORY-SEC-033

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-016
- statement: sha256:1f2148db66c3
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-internal-calls.spec.ts › calls the repository makes itself > row scope's check that a row is the caller's > should decide a later read on the same ctx as its caller
  - packages/nestjs-repository/src/authority/__tests__/authority-internal-calls.spec.ts › calls the repository makes itself > row scope's check that a row is the caller's > should decide another repository handed the check’s options by a hook
  - packages/nestjs-repository/src/authority/__tests__/authority-internal-calls.spec.ts › calls the repository makes itself > row scope's check that a row is the caller's > should decide the same repository handed the check’s options by a hook

## REPOSITORY-SEC-034

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-001
- statement: sha256:ed8186745a0c
- covers:
  - packages/nestjs-repository/src/casl/__tests__/casl-authority.spec.ts › CaslAuthority > should let a deny win whatever order the rules come in
  - packages/nestjs-repository/src/casl/__tests__/casl-authority.spec.ts › CaslAuthority > should refuse when no rule allows

## REPOSITORY-SEC-035

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-034
- statement: sha256:6b763057766d
- covers:
  - packages/nestjs-repository/src/casl/__tests__/casl-authority.spec.ts › CaslAuthority > should report a pending decision only when every deny that applies is one

## REPOSITORY-SEC-036

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-023
- statement: sha256:126d3a5c3eb3
- covers:
  - packages/nestjs-repository/src/casl/__tests__/casl-authority.spec.ts › CaslAuthority > names a rule may use > should refuse rules naming a subject it neither governs nor declares
  - packages/nestjs-repository/src/casl/__tests__/casl-authority.spec.ts › CaslAuthority > should refuse every call on the ctx when the rules cannot be read

## REPOSITORY-SEC-037

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-034
- statement: sha256:8b9b65b825b1
- covers:
  - packages/nestjs-repository/src/casl/__tests__/casl-authority.spec.ts › CaslAuthority > should ask for the rules once per ctx, so every check in a call agrees
  - packages/nestjs-repository/src/casl/__tests__/casl-authority.spec.ts › CaslAuthority > should never answer one actor from the rules of another on the same ctx

## REPOSITORY-SEC-038

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-035
- statement: sha256:f9077839693f
- covers:
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-invocation.spec.ts › row scope invocation guarantee > batch operations > invokes the resolver once per createMany element
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-invocation.spec.ts › row scope invocation guarantee > batch operations > invokes the resolver once per deleteMany element, with each row as its own target
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-invocation.spec.ts › row scope invocation guarantee > batch operations > refuses the whole batch when any element is refused
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-invocation.spec.ts › row scope invocation guarantee > invokes the resolver before the adapter sees the call

## REPOSITORY-SEC-039

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-043
- statement: sha256:e93050cd46a2
- covers:
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > softDelete > should no-op on a stored row deleted since the caller read it live
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > softDelete > should soft delete a stored row restored since the caller read it deleted
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › row scope bound through RepositoryModule.forRoot > refuses a restore of another tenant's row the same whether it is deleted or not
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › row scope bound through RepositoryModule.forRoot > refuses a soft delete of another tenant's row the same whether it is deleted or not
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-ordering.spec.ts › row scope ordering guarantees > restore of a row that is not deleted > still consults the resolver, even though the write is a no-op
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-ordering.spec.ts › row scope ordering guarantees > softDelete of an already soft-deleted row > still consults the resolver, even though the write is a no-op

## REPOSITORY-SEC-040

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-035
- statement: sha256:79d8baf99d7c
- covers:
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-ordering.spec.ts › row scope ordering guarantees > declared but unbound > refuses reads rather than running them unscoped
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-ordering.spec.ts › row scope ordering guarantees > declared but unbound > refuses writes rather than running them unscoped

## REPOSITORY-SEC-041

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-035
- statement: sha256:c3995cc22c9d
- covers:
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-ordering.spec.ts › row scope ordering guarantees > a hook that reassigns options.ctx > cannot change which principal the resolver enforces against
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-ordering.spec.ts › row scope ordering guarantees > scope comes from the RowScopeCtx overlay > resolves the overlay for reads
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-ordering.spec.ts › row scope ordering guarantees > scope comes from the RowScopeCtx overlay > resolves the overlay for writes

## REPOSITORY-SEC-043

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-035
- statement: sha256:fc37aff63f19
- covers:
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > rule 1 — reads inject the scope columns > adds an eq predicate for the scope column
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > rule 1 — reads inject the scope columns > conjoins onto the caller clause rather than replacing it
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > rule 1 — reads inject the scope columns > reads nothing when the scope resolves to no columns

## REPOSITORY-SEC-044

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-035
- statement: sha256:aa171db3067f
- covers:
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > rule 2 — the write pre-check > queries on the primary key and the scope column together
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > rule 2 — the write pre-check > refuses a target outside the scope
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > rule 2 — the write pre-check > refuses a target with no resolvable key

## REPOSITORY-SEC-045

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-035
- statement: sha256:44ded7103ed3
- covers:
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > rule 4 — the scope column takes precedence > refuses a value scoped elsewhere
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > rule 4 — the scope column takes precedence > refuses every write when the scope resolves to no columns
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > rule 4 — the scope column takes precedence > stamps when the value omits the column

## REPOSITORY-SEC-046

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-035
- statement: sha256:5768c2189cad
- covers:
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > relax — a caller that reads more broadly than it writes > needs no value for a relaxed column on a read, but does on a write
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > relax — a caller that reads more broadly than it writes > still cannot write outside its own scope
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-base.spec.ts › RowScopeBase > relax — a caller that reads more broadly than it writes > still stamps its full scope on a create

## REPOSITORY-SEC-047

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-035
- statement: sha256:4f82fe5b8270
- covers:
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › a join between entities scoped on the same terms > is refused through a junction, though it joins on the scope column

## REPOSITORY-SEC-048

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-035
- statement: sha256:087184931f41
- covers:
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › a join between entities scoped on the same terms > answers the client without naming a scope column
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › a join between entities scoped on the same terms > is refused through a junction, though it joins on the scope column
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › a join between entities scoped on the same terms > is refused, with the fix, when the join leaves out the scope column

## REPOSITORY-SEC-049

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-035
- statement: sha256:4dc90245ede9
- covers:
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-boot-checks.spec.ts › row scope boot checks > attaching a resolver > refuses a scope column the entity does not have, naming it
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-boot-checks.spec.ts › row scope boot checks > attaching a resolver > refuses an entity with no primary key, naming it
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-boot-checks.spec.ts › row scope boot checks > declaration completeness > fails an entity with no declaration
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-boot-checks.spec.ts › row scope boot checks > relations into a scoped entity > fails a many-to-many whose junction rows are scoped
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-boot-checks.spec.ts › row scope boot checks > relations into a scoped entity > fails an owning relation as well as an inverse one

## REPOSITORY-SEC-050

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-036
- statement: sha256:fcabfef41aec
- covers:
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascading writes > create > sets the foreign key to the parent, whatever the payload held

## REPOSITORY-SEC-051

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-036
- statement: sha256:4279d5606eab
- covers:
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascading writes > create > refuses a list for a to-one relation
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascading writes > create > refuses an object for a to-many relation

## REPOSITORY-SEC-052

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-012
- statement: sha256:47d6a8e0643d
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > cascade > should create nothing when a related entity refuses the create
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > cascade > should update nothing when a related entity refuses what the update could do

## REPOSITORY-SEC-053

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-017
- statement: sha256:d0a3fb48a91f
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > cascade > the columns of related rows > should create nothing when a related row writes a column the actor may not create
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > cascade > the columns of related rows > should refuse a column a related row’s hook adds that the actor may not write

## REPOSITORY-SEC-054

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-020
- statement: sha256:3c2303a1edfe
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > cascade > a parent without related rows > should delete nothing when a related entity refuses the delete

## REPOSITORY-SEC-055

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-036
- statement: sha256:f44f4f3898e7
- covers:
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascading writes > delete > deletes related rows first, at every depth

## REPOSITORY-SEC-056

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-020
- statement: sha256:486457062efd
- covers:
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascade startup checks > refuses a many-to-many relation
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascade startup checks > refuses a relation whose foreign key the entity holds
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascade startup checks > refuses a relation whose rows are not registered
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascade startup checks > refuses a soft-deleted entity cascading to rows without a delete date
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascade startup checks > refuses cascade relations that lead back to where they started

## REPOSITORY-SEC-057

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-036
- statement: sha256:d42de111eb8d
- covers:
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascade startup checks > into append-only rows > is allowed from an append-only entity, whose creates cascade
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascade startup checks > into append-only rows > is refused from an entity that can change

## REPOSITORY-SEC-058

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-042
- statement: sha256:5e1c3fa0c59c
- covers:
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > hooks > runs the store's own hooks on every record
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > records each row of a createMany and a deleteMany, by its own key
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > records nothing for a read, a refused write, or an already soft-deleted row
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > records nothing for a restore of a row that was never deleted
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > one record per stored row a write altered > writes the record with the caller's ctx

## REPOSITORY-SEC-059

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-036
- statement: sha256:aa79f6a86732
- covers:
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > a record that cannot be stored > fails the write as a server error when the store breaks
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > a record that cannot be stored > fails the write with the store's refusal status, the change already stored

## REPOSITORY-SEC-060

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-036
- statement: sha256:371e68067b78
- covers:
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > startup refusals > refuses a store that is itself recorded
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > startup refusals > refuses a store that is not append-only
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > startup refusals > refuses a store with no row scope declared for a scoped entity
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > startup refusals > refuses a store without every activity column
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > startup refusals > refuses an entity with no primary key
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > startup refusals > refuses an omitted column the entity does not have
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > startup refusals > refuses an unregistered store
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > startup refusals > refuses omitted columns without values
  - packages/nestjs-repository/src/activity/__tests__/activity.spec.ts › activity > startup refusals > refuses the entity as its own store

## REPOSITORY-SEC-061

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-036
- statement: sha256:20a393460278
- covers:
  - packages/nestjs-repository/src/hooks/__tests__/hook-registration.spec.ts › repository hook registration > declared with no hook resolver at all > refuses to bind, so no row can be written unhooked
  - packages/nestjs-repository/src/hooks/__tests__/hook-registration.spec.ts › repository hook registration > runs a registered hook on a context that carries none of its own
  - packages/nestjs-repository/src/hooks/__tests__/hook-registration.spec.ts › repository hook registration > runs a registered hook when the call carries no context at all

## REPOSITORY-SEC-062

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-036
- statement: sha256:1079cad1a608
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-internal-calls.spec.ts › calls the repository makes itself > row scope's check that a row is the caller's > should decide another repository handed the check’s options by a hook
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > a hook handing the read another actor > should decide a join as the caller on 'count'
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > a hook handing the read another actor > should decide a join as the caller on 'find'
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > a hook handing the read another actor > should decide a join as the caller on 'findAndCount'
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > a hook handing the read another actor > should decide a join as the caller on 'findOne'
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > a hook handing the read another actor > should decide the root as the caller on 'count'
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > a hook handing the read another actor > should decide the root as the caller on 'find'
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > a hook handing the read another actor > should decide the root as the caller on 'findAndCount'
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > a hook handing the read another actor > should decide the root as the caller on 'findOne'
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > a write hook handing its ctx to another repository > should have the other repository decide it as the caller
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > cascade > the columns of related rows > should refuse a column a related row’s hook adds that the actor may not write
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › a caller relaxed on reads > joins, judged per caller on the columns each enforces > refuses a user's join though a hook hands the read a tenant admin's ctx

## REPOSITORY-SEC-063

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-036
- statement: sha256:fbeb77712e30
- covers:
  - packages/nestjs-repository/src/hooks/__tests__/hook-boot-checks.spec.ts › hook boot checks > checkHooksUsable > fails a hook decorated for another subsystem
  - packages/nestjs-repository/src/hooks/__tests__/hook-boot-checks.spec.ts › hook boot checks > checkHooksUsable > fails a hook the container cannot resolve
  - packages/nestjs-repository/src/hooks/__tests__/hook-boot-checks.spec.ts › hook boot checks > checkHooksUsable > fails a hook with no class-level decorator
  - packages/nestjs-repository/src/hooks/__tests__/hook-registration.spec.ts › repository hook registration > declared with no hook resolver at all > refuses to bind, so no row can be written unhooked
  - packages/nestjs-repository/src/hooks/__tests__/hook-registration.spec.ts › repository hook registration > refuses the same class registered twice for one entity

## REPOSITORY-SEC-064

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-029
- statement: sha256:1950368520a5
- covers:
  - packages/nestjs-repository/src/write-policy/__tests__/append-only-guard.spec.ts › append-only guard > on an append-only entity > refuses 'delete'
  - packages/nestjs-repository/src/write-policy/__tests__/append-only-guard.spec.ts › append-only guard > on an append-only entity > refuses 'deleteMany'
  - packages/nestjs-repository/src/write-policy/__tests__/append-only-guard.spec.ts › append-only guard > on an append-only entity > refuses 'replace'
  - packages/nestjs-repository/src/write-policy/__tests__/append-only-guard.spec.ts › append-only guard > on an append-only entity > refuses 'restore'
  - packages/nestjs-repository/src/write-policy/__tests__/append-only-guard.spec.ts › append-only guard > on an append-only entity > refuses 'softDelete'
  - packages/nestjs-repository/src/write-policy/__tests__/append-only-guard.spec.ts › append-only guard > on an append-only entity > refuses 'update'
  - packages/nestjs-repository/src/write-policy/__tests__/append-only-guard.spec.ts › append-only guard > on an append-only entity > refuses 'upsert'

## REPOSITORY-SEC-065

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-036
- statement: sha256:7c38dc72d8d5
- covers:
  - packages/nestjs-repository/src/write-policy/__tests__/write-policy-boot-checks.spec.ts › write policy boot checks > declaration completeness > fails on an undeclared entity
  - packages/nestjs-repository/src/write-policy/__tests__/write-policy-boot-checks.spec.ts › write policy boot checks > soft delete on an append-only entity > fails when an append-only entity carries one

## REPOSITORY-SEC-066

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-041
- statement: sha256:b06a4cf5c15d
- covers:
  - packages/nestjs-repository/src/write-policy/__tests__/resolve-correction-chain.spec.ts › resolveCorrectionChain > cycles > refuses a chain longer than maxDepth corrections
  - packages/nestjs-repository/src/write-policy/__tests__/resolve-correction-chain.spec.ts › resolveCorrectionChain > cycles > refuses a self-reference
  - packages/nestjs-repository/src/write-policy/__tests__/resolve-correction-chain.spec.ts › resolveCorrectionChain > cycles > refuses a two-record cycle

## REPOSITORY-SEC-067

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-037
- statement: sha256:53c4ccbf2a27
- covers:
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryRegistryService > should throw on a key registered by two adapters
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryRegistryService > should throw on duplicate keys

## REPOSITORY-SEC-068

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-037
- statement: sha256:36487f266bce
- covers:
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryRegistryService > should throw when two keys register the same rows

## REPOSITORY-SEC-069

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-037
- statement: sha256:50b83f01c23c
- covers:
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > refuses count on a repository that was never bound
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > refuses create on a repository that was never bound
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > refuses createMany on a repository that was never bound
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > refuses delete on a repository that was never bound
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > refuses deleteMany on a repository that was never bound
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > refuses find on a repository that was never bound
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > refuses findAndCount on a repository that was never bound
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > refuses findOne on a repository that was never bound
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > refuses replace on a repository that was never bound
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > refuses restore on a repository that was never bound
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > refuses softDelete on a repository that was never bound
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > refuses update on a repository that was never bound
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > refuses upsert on a repository that was never bound

## REPOSITORY-SEC-070

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-015
- statement: sha256:0482af58d549
- covers:
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > attaches a resolver once
  - packages/nestjs-repository/src/repository/__tests__/repository-binding.spec.ts › repository binding > binds once

## REPOSITORY-SEC-071

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-037
- statement: sha256:a7ae5aee1936
- covers:
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryRegistryService > should throw when an adapter registers something other than a RepositoryAdapter
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryRegistryService > should throw when forRoot is imported more than once
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryRegistryService > should throw when one adapter is listed twice

## REPOSITORY-SEC-072

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-037
- statement: sha256:32e6a9a1cbf3
- covers:
  - packages/nestjs-repository/src/repository/__tests__/repository-boot-checks.spec.ts › checkColumnsAreNotRelations > refuses a column carrying a relation name
  - packages/nestjs-repository/src/repository/__tests__/repository-boot-checks.spec.ts › checkForeignKeyColumns > refuses a foreign key held only by its relation property
  - packages/nestjs-repository/src/repository/__tests__/repository-boot-checks.spec.ts › checkNoAccessorColumns > refuses a primary key backed by a getter or setter
  - packages/nestjs-repository/src/repository/__tests__/repository-boot-checks.spec.ts › checkSinglePrimaryKey > refuses a composite primary key

## REPOSITORY-SEC-073

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-047
- statement: sha256:d526bdd9cd3a
- covers:
  - packages/nestjs-repository/src/__tests__/repository-attachment.spec.ts › what binds and attaches a repository > offers no way to bind or attach a repository from outside the package
  - packages/nestjs-repository/src/__tests__/repository-attachment.spec.ts › what binds and attaches a repository > refuses to start with a resolver attached before forRoot attaches the singleton it declares
  - packages/nestjs-repository/src/__tests__/repository-attachment.spec.ts › what binds and attaches a repository > refuses to start with a resolver attached before startup, where the declared one is request-scoped
  - packages/nestjs-repository/src/__tests__/repository-attachment.spec.ts › what binds and attaches a repository > refuses to start with an authority attached before forRoot attaches the singleton it declares
  - packages/nestjs-repository/src/__tests__/repository-attachment.spec.ts › what binds and attaches a repository > refuses to start with an authority attached before startup, where the declared one is request-scoped
  - packages/nestjs-repository/src/__tests__/repository-attachment.spec.ts › what binds and attaches a repository > starts with a resolver forRoot attached from its declaration
  - packages/nestjs-repository/src/__tests__/repository-attachment.spec.ts › what binds and attaches a repository > starts with an authority forRoot attached from its declaration
  - packages/nestjs-repository/src/authority/__tests__/authority-binding.spec.ts › authority binding > startup > should refuse an authority request-scoped through a dependency
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › row scope startup checks > refuses to start when forRootAsync settings depend on something request-scoped
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › row scope startup checks > refuses to start when the resolver depends on something request-scoped

## REPOSITORY-SEC-074

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-037
- statement: sha256:688edaa13493
- covers:
  - packages/nestjs-repository/src/__tests__/declaration-copy.spec.ts › declarations an adapter rewrites > binds the cascade forRoot was given, not the rewritten one
  - packages/nestjs-repository/src/__tests__/declaration-copy.spec.ts › declarations an adapter rewrites > binds the hooks forRoot was given, not the rewritten ones
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › row scope declared through an adapter that rewrites its entries > binds the declaration forRoot was given, not the rewritten one

## REPOSITORY-SEC-075

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-037
- statement: sha256:63966ccc46f4
- covers:
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryModule.forFeature > keeps a repository out of a module that did not ask for it
  - packages/nestjs-repository/src/services/__tests__/repository-registry.service.spec.ts › RepositoryModule.forFeature > refuses a key forRoot did not register

## REPOSITORY-SEC-076

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-037
- statement: sha256:ca2ab7ee0d05
- covers:
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter.spec.ts › RepositoryAdapter > an adapter error > answers find with a generic message, never the database’s own
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter.spec.ts › RepositoryAdapter > an adapter error > answers findOne with a generic message, never the database’s own
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter.spec.ts › RepositoryAdapter > an adapter error > is wrapped by find in a RepositoryDatabaseException when the adapter reports it
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter.spec.ts › RepositoryAdapter > an adapter error > is wrapped by find in a RepositoryQueryException that keeps it as the cause
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter.spec.ts › RepositoryAdapter > an adapter error > is wrapped by findOne in a RepositoryDatabaseException when the adapter reports it
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter.spec.ts › RepositoryAdapter > an adapter error > is wrapped by findOne in a RepositoryQueryException that keeps it as the cause
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter.spec.ts › RepositoryAdapter > an adapter error > sends, through find, no database name or text in a database error’s message
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter.spec.ts › RepositoryAdapter > an adapter error > sends, through findOne, no database name or text in a database error’s message

## REPOSITORY-SEC-077

- kind: SEC · status: candidate
- statement: sha256:2b5c9c1e59e5
- covers: none

## REPOSITORY-SEC-078

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-046
- statement: sha256:c7079b12ecb9
- covers:
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > count hands on join unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > count hands on where unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > count hands on withDeleted unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > count with no options hands on nothing added
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > find > hands on join unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > find > hands on order unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > find > hands on select unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > find > hands on skip unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > find > hands on take unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > find > hands on where unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > find > hands on withDeleted unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > find with no options hands on nothing added
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findAndCount > hands on join unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findAndCount > hands on order unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findAndCount > hands on select unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findAndCount > hands on skip unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findAndCount > hands on take unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findAndCount > hands on where unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findAndCount > hands on withDeleted unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findAndCount with no options hands on nothing added
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findOne > hands on join unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findOne > hands on order unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findOne > hands on select unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findOne > hands on skip unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findOne > hands on take unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findOne > hands on where unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findOne > hands on withDeleted unchanged
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › the query a read hands the adapter > findOne with no options hands on nothing added

## REPOSITORY-SEC-079

- kind: SEC · status: candidate
- statement: sha256:8a442f62ea13
- covers: none

## REPOSITORY-SEC-080

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-044
- statement: sha256:66dbb80f94e8
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > writes > should refuse 'a batch create, on any of its rows' setting the delete date, even for an actor who may soft delete
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > writes > should refuse 'a create' setting the delete date, even for an actor who may soft delete
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > writes > should refuse 'a replace' setting the delete date, even for an actor who may soft delete
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > writes > should refuse 'an update' setting the delete date, even for an actor who may soft delete
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > writes > should refuse 'an upsert' setting the delete date, even for an actor who may soft delete
  - packages/nestjs-repository/src/authority/__tests__/authority-columns.spec.ts › authority over columns > writes > should refuse a delete date as data, before the columns the actor may write
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > cascade > the columns of related rows > should create nothing when a related row sets its delete date
  - packages/nestjs-repository/src/repository/__tests__/delete-date-write.spec.ts › a delete date in the data of a write > create: refuses a delete date with a value, writing nothing
  - packages/nestjs-repository/src/repository/__tests__/delete-date-write.spec.ts › a delete date in the data of a write > createMany: refuses a delete date with a value, writing nothing
  - packages/nestjs-repository/src/repository/__tests__/delete-date-write.spec.ts › a delete date in the data of a write > refuses a delete date a row-scope resolver sets
  - packages/nestjs-repository/src/repository/__tests__/delete-date-write.spec.ts › a delete date in the data of a write > replace: refuses a delete date with a value, writing nothing
  - packages/nestjs-repository/src/repository/__tests__/delete-date-write.spec.ts › a delete date in the data of a write > update: refuses a delete date with a value, writing nothing
  - packages/nestjs-repository/src/repository/__tests__/delete-date-write.spec.ts › a delete date in the data of a write > upsert: refuses a delete date with a value, writing nothing

## REPOSITORY-SEC-081

- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-045
- statement: sha256:e68f486e9607
- covers:
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > create: is refused the same whether or not a transaction exists
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > create: is refused with no transaction factory registered, reaching nothing
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > createMany: is refused the same whether or not a transaction exists
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > createMany: is refused with no transaction factory registered, reaching nothing
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > delete: is refused the same whether or not a transaction exists
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > delete: is refused with no transaction factory registered, reaching nothing
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > deleteMany: is refused the same whether or not a transaction exists
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > deleteMany: is refused with no transaction factory registered, reaching nothing
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > replace: is refused the same whether or not a transaction exists
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > replace: is refused with no transaction factory registered, reaching nothing
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > restore: is refused the same whether or not a transaction exists
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > restore: is refused with no transaction factory registered, reaching nothing
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > softDelete: is refused the same whether or not a transaction exists
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > softDelete: is refused with no transaction factory registered, reaching nothing
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > update: is refused the same whether or not a transaction exists
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > update: is refused with no transaction factory registered, reaching nothing
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > upsert: is refused the same whether or not a transaction exists
  - packages/nestjs-repository/src/transaction/__tests__/read-only-writes.spec.ts › a write inside a read-only scope > upsert: is refused with no transaction factory registered, reaching nothing
