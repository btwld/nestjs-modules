// ═══════════════════════════════════════════════════════════════════
// Module
// ═══════════════════════════════════════════════════════════════════
export { RepositoryModule } from './repository.module.js';

// ═══════════════════════════════════════════════════════════════════
// Repository Adapter
// ═══════════════════════════════════════════════════════════════════
export { RepositoryAdapter } from './repository/repository-adapter.js';
export {
  RepositoryBindingInterface,
  RepositoryFederationBinding,
} from './repository/interfaces/repository-binding.interface.js';
export { FederatedRelation } from './federation/federated-relation.interface.js';
export { FederationReader } from './federation/federation-reader.service.js';
export { FederationReadOptions } from './federation/federation-read-options.interface.js';
export { FederationRoot } from './federation/federation-root.interface.js';
export { FederatedWhere } from './federation/federated-where.js';

// ═══════════════════════════════════════════════════════════════════
// Repository Implementation Interfaces
// ═══════════════════════════════════════════════════════════════════
export {
  RelationConfig,
  RepositoryProviderOptions,
} from './interfaces/repository-provider-options.interface.js';
export {
  RepositoryAdapterInterface,
  DynamicRepositoryModule,
  TransactionFactoryDescriptor,
} from './interfaces/repository-module.interface.js';
export {
  RepositoryAdapterEntityOptions,
  RepositoryAdapterOptions,
  RepositoryAdapterRegistration,
  RepositoryRootAsyncOptions,
  RepositoryRootOptions,
  RepositoryRootRegistrationOptions,
  RepositoryAdapterRegistrations,
} from './interfaces/repository-root-options.interface.js';
export { RepositoryModuleOptionsInterface } from './interfaces/repository-module-options.interface.js';
export { RepositoryAuthorityOptionsInterface } from './interfaces/repository-authority-options.interface.js';

// ═══════════════════════════════════════════════════════════════════
// Row Scope
// ═══════════════════════════════════════════════════════════════════
export {
  RowScopeOperation,
  RowScopeQueryOperation,
  RowScopeWriteOperation,
  ScalarValue,
} from './row-scope/row-scope.types.js';
export {
  RowScopeColumn,
  RowScopeInterface,
  RowScopeQueryParams,
  RowScopeRepository,
  RowScopeWriteParams,
} from './row-scope/interfaces/row-scope.interface.js';
export { RowScopeCtx } from './row-scope/interfaces/row-scope-context.interface.js';
export { RowScopeBase } from './row-scope/row-scope-base.js';
export { RowScopeBaseOptions } from './row-scope/interfaces/row-scope-base-options.interface.js';
export {
  RowScopeRegistration,
  RowScopeScopedRegistration,
  RowScopeOpenRegistration,
} from './row-scope/interfaces/row-scope-registration.interface.js';
export {
  AuthorityRegistration,
  AuthorityGovernedRegistration,
  AuthorityOpenRegistration,
} from './authority/interfaces/authority-registration.interface.js';

// ═══════════════════════════════════════════════════════════════════
// Write Policy
// ═══════════════════════════════════════════════════════════════════
export {
  resolveCorrectionChain,
  CorrectionChainRecord,
} from './write-policy/resolve-correction-chain.js';
export {
  WritePolicyRegistration,
  WritePolicyAppendOnlyRegistration,
  WritePolicyMutableRegistration,
  isAppendOnly,
} from './write-policy/interfaces/write-policy-registration.interface.js';

// ═══════════════════════════════════════════════════════════════════
// Activity
// ═══════════════════════════════════════════════════════════════════
export {
  ActivityInterface,
  ActivityOperation,
  ACTIVITY_COLUMNS,
} from './activity/interfaces/activity.interface.js';
export { ActivityRegistration } from './activity/interfaces/activity-registration.interface.js';
export { ActivityBinding } from './activity/interfaces/activity-binding.interface.js';

// ═══════════════════════════════════════════════════════════════════
// Cascade and authority
// ═══════════════════════════════════════════════════════════════════
export { CascadeRelation } from './cascade/cascade-relation.interface.js';
export { CascadeRemoval, CascadeSync } from './cascade/cascade-writer.js';
export { AuthorizedCallInterface } from './authority/interfaces/authorized-call.interface.js';

// ═══════════════════════════════════════════════════════════════════
// Exceptions
// ═══════════════════════════════════════════════════════════════════
export { RepositoryDuplicateKeyException } from './exceptions/repository-duplicate-key.exception.js';
export { RepositoryDuplicateUrnException } from './exceptions/repository-duplicate-urn.exception.js';
export { EntityAlreadyExistsException } from './exceptions/entity-already-exists.exception.js';
export { EntityNotFoundException } from './exceptions/entity-not-found.exception.js';
export { PrimaryKeyImmutableException } from './exceptions/primary-key-immutable.exception.js';
export { RelationWriteException } from './exceptions/relation-write.exception.js';
export { DeleteDateWriteException } from './exceptions/delete-date-write.exception.js';
export { ReadOnlyScopeWriteException } from './exceptions/read-only-scope-write.exception.js';
export { CascadeWriteException } from './exceptions/cascade-write.exception.js';
export { UnknownColumnException } from './exceptions/unknown-column.exception.js';
export { InvalidColumnValueException } from './exceptions/invalid-column-value.exception.js';
export { RowScopeUnboundException } from './row-scope/exceptions/row-scope-unbound.exception.js';
export { RowScopeBootException } from './row-scope/exceptions/row-scope-boot.exception.js';
export { AuthorityRefusedException } from './authority/exceptions/authority-refused.exception.js';
export { AuthorityRefusedDetailsInterface } from './authority/exceptions/authority-refused-details.interface.js';
export { AuthorityUnboundException } from './authority/exceptions/authority-unbound.exception.js';
export { AuthorityBootException } from './authority/exceptions/authority-boot.exception.js';
export { AppendOnlyViolationException } from './write-policy/exceptions/append-only-violation.exception.js';
export { WritePolicyBootException } from './write-policy/exceptions/write-policy-boot.exception.js';
export { CorrectionChainDepthException } from './write-policy/exceptions/correction-chain-depth.exception.js';
export { CorrectionChainCycleException } from './write-policy/exceptions/correction-chain-cycle.exception.js';
export { ActivityBootException } from './activity/exceptions/activity-boot.exception.js';
export { ActivityWriteException } from './activity/exceptions/activity-write.exception.js';
export { ActivityWriteExceptionOptionsInterface } from './activity/exceptions/activity-write-exception-options.interface.js';
export { HookBootException } from './exceptions/hook-boot.exception.js';
export { RepositoryBootException } from './exceptions/repository-boot.exception.js';
export { RepositoryUnboundException } from './exceptions/repository-unbound.exception.js';
export { RepositoryInternalException } from './exceptions/repository-internal.exception.js';
export { RepositoryQueryException } from './exceptions/repository-query.exception.js';
export { RepositoryWriteRefusedException } from './exceptions/repository-write-refused.exception.js';
export { RepositoryQueryExceptionOptionsInterface } from './exceptions/repository-query-exception-options.interface.js';
export { EntityExceptionOptionsInterface } from './exceptions/entity-exception-options.interface.js';
export { RepositoryDatabaseException } from './exceptions/repository-database.exception.js';
export { RepositoryDatabaseErrorInterface } from './repository/interfaces/repository-database-error.interface.js';
export { OptimisticLockException } from './exceptions/optimistic-lock.exception.js';
export { SoftDeletedImmutableException } from './exceptions/soft-deleted-immutable.exception.js';
export { FederationException } from './federation/exceptions/federation.exception.js';
export { TransactionTimeoutException } from './exceptions/transaction-timeout.exception.js';
export { TransactionClosedException } from './exceptions/transaction-closed.exception.js';
export { TransactionDoomedException } from './exceptions/transaction-doomed.exception.js';
export { TransactionCommitException } from './exceptions/transaction-commit.exception.js';
export { TransactionHeuristicCommitException } from './exceptions/transaction-heuristic-commit.exception.js';
export { TransactionReadOnlyConflictException } from './exceptions/transaction-read-only-conflict.exception.js';
export { TransactionScopeFailedException } from './exceptions/transaction-scope-failed.exception.js';

// ═══════════════════════════════════════════════════════════════════
// Transaction
// ═══════════════════════════════════════════════════════════════════
export { TransactionFactoryInterface } from './interfaces/transaction-factory.interface.js';
export { TransactionManager } from './transaction/transaction-manager.js';
export { TransactionManagerInterface } from './transaction/interfaces/transaction-manager.interface.js';
export { TransactionFactoryRegistry } from './transaction/transaction-factory-registry.js';
export { TransactionQueue } from './transaction/transaction-queue.js';
export { TransactionScope } from './transaction/transaction-scope.js';
export { TransactionRunOptions } from './transaction/interfaces/transaction-run-options.interface.js';
export {
  RepoCtx,
  RepositoryContextInterface,
} from './context/interfaces/repository-context.interface.js';
export { TrxCtx } from './transaction/interfaces/transaction-context.interface.js';
export { TransactionalRunner } from './transaction/transactional-runner.js';
export {
  getTransactionalOptions,
  isTransactional,
  Transactional,
  TransactionalOptions,
} from './transaction/transactional.decorator.js';
export { TransactionInterceptor } from './interceptors/transaction.interceptor.js';

// ═══════════════════════════════════════════════════════════════════
// Permeators
// ═══════════════════════════════════════════════════════════════════
export {
  RepoPermeatorFactory,
  RepoPermeator,
  RunHooksFn,
  DescribeDatabaseErrorFn,
  FailedFn,
} from './hooks/repo-permeator-factory.js';

// ═══════════════════════════════════════════════════════════════════
// Hooks
// ═══════════════════════════════════════════════════════════════════

// Hook method types
export {
  // Read operations
  BeforeFindMethod,
  AfterFindMethod,
  BeforeFindOneMethod,
  AfterFindOneMethod,
  BeforeCountMethod,
  AfterCountMethod,
  BeforeFindAndCountMethod,
  AfterFindAndCountMethod,
  // Create operations
  BeforeCreateMethod,
  AfterCreateMethod,
  BeforeCreateManyMethod,
  AfterCreateManyMethod,
  // Update operations
  BeforeUpdateMethod,
  AfterUpdateMethod,
  BeforeUpsertMethod,
  AfterUpsertMethod,
  BeforeReplaceMethod,
  AfterReplaceMethod,
  // Delete operations
  BeforeDeleteMethod,
  AfterDeleteMethod,
  BeforeDeleteManyMethod,
  AfterDeleteManyMethod,
  // Lifecycle operations
  BeforeSoftDeleteMethod,
  AfterSoftDeleteMethod,
  BeforeRestoreMethod,
  AfterRestoreMethod,
  // High-level semantic operations
  BeforeReadMethod,
  AfterReadMethod,
  BeforeWriteMethod,
  AfterWriteMethod,
  BeforeTransitionMethod,
  AfterTransitionMethod,
  BeforeDestroyMethod,
  AfterDestroyMethod,
} from './hooks/hook-method.types.js';

// Hook decorators
export {
  // Repository hook method keys
  RepoHookMethodKey,
  // Repository hook type decorator
  RepoHook,
  // Write hook opt-in replace semantics
  RepoWriteHookOptions,
  RepoHookStrategy,
  // High-level semantic decorators
  BeforeRead,
  AfterRead,
  BeforeWrite,
  AfterWrite,
  BeforeTransition,
  AfterTransition,
  BeforeDestroy,
  AfterDestroy,
  // Fine-grained query decorators
  BeforeFind,
  AfterFind,
  BeforeFindOne,
  AfterFindOne,
  BeforeCount,
  AfterCount,
  BeforeFindAndCount,
  AfterFindAndCount,
  // Fine-grained create decorators
  BeforeCreate,
  AfterCreate,
  BeforeCreateMany,
  AfterCreateMany,
  // Fine-grained update decorators
  BeforeUpdate,
  AfterUpdate,
  BeforeUpsert,
  AfterUpsert,
  BeforeReplace,
  AfterReplace,
  // Fine-grained delete decorators
  BeforeDelete,
  AfterDelete,
  BeforeDeleteMany,
  AfterDeleteMany,
  // Fine-grained lifecycle decorators
  BeforeSoftDelete,
  AfterSoftDelete,
  BeforeRestore,
  AfterRestore,
} from './hooks/repository-hook.decorators.js';

// Hook specifications
export { RepoSpec } from './hooks/specifications/repo-spec.factory.js';
export { EntitySpecification } from './hooks/specifications/entity.specification.js';

// Repository interfaces
export { RepositoryInterface } from './repository/interfaces/repository.interface.js';
export { RepositoryEntityOptionInterface } from './repository/interfaces/repository-entity-option.interface.js';
export { RepositoryColumnMetadataInterface } from './repository/interfaces/repository-column-metadata.interface.js';
export { RepositoryMetadataInterface } from './repository/interfaces/repository-metadata.interface.js';
export { RepositoryRelationMetadataInterface } from './repository/interfaces/repository-relation-metadata.interface.js';

// Repository option types
export {
  RepositoryBaseOptions,
  RepositoryFindOneOptions,
  RepositoryFindOptions,
  RepositoryCountOptions,
  RepositoryWriteOptions,
  RepositoryCreateOptions,
  RepositoryUpdateOptions,
  RepositoryUpsertOptions,
  RepositoryDeleteOptions,
  RepositoryDeleteOneOptions,
  RepositoryRestoreOptions,
  RepositoryVersionGuardOptions,
} from './repository/interfaces/repository-options.interface.js';
export { RepositoryVersionGuardInterface } from './repository/interfaces/repository-version-guard.interface.js';

// Repository query types
export {
  EntityColumn,
  WhereOperator,
  WhereNullaryOperator,
  WhereScalarOperator,
  WhereTextOperator,
  WhereArrayOperator,
  WherePairOperator,
  WhereCompoundOperator,
  WhereConditionArr,
  SortOrder,
  OrderSortKey,
  OrderSortKeyArr,
  OrderClause,
} from './repository/repository.types.js';

// Order sort key interfaces
export {
  OrderSortKeyAsc,
  OrderSortKeyDesc,
} from './repository/interfaces/order-sort-key.interface.js';

// Join clause interface
export { JoinClause } from './repository/interfaces/join-clause.interface.js';

// Where clause interfaces
export {
  WhereConditionNullary,
  WhereConditionScalar,
  WhereConditionText,
  WhereConditionArray,
  WhereConditionPair,
  WhereCondition,
  WhereCompound,
  WhereNever,
  WhereClause,
  isWhereCondition,
  isWhereCompound,
  isWhereNever,
  isNullaryCondition,
  isArrayCondition,
  isPairCondition,
} from './repository/interfaces/where-clause.interface.js';

// Where clause helpers
export { Where } from './repository/where.helpers.js';

// Order clause helpers
export { OrderBy } from './repository/order-by.helpers.js';

// Repository utils
export { getDynamicRepositoryToken } from './utils/get-dynamic-repository-token.js';

// Repository decorators
export { InjectDynamicRepository } from './decorators/inject-dynamic-repository.decorator.js';

// Transaction interfaces
export { TransactionInterface } from './transaction/interfaces/transaction.interface.js';

// Context interfaces
export { TransactionContextInterface } from './transaction/interfaces/transaction-context.interface.js';
