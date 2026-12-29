import { HttpStatus, type PlainLiteralObject, type Type } from '@nestjs/common';

import {
  ActionEnum,
  type Actor,
  ActorCtx,
  AppContextHost,
  type AuthorityInterface,
  type DeepPartial,
  isObject,
  RuntimeException,
  type RuntimeExceptionOptions,
  type HookMethodFilter,
  type HookMethodKeyType,
  type HookResolverService,
  type HookWithSpec,
  HooksCtx,
  normalizeActor,
  normalizeHookOption,
} from '@concepta/nestjs-core';

import { ActivityWriter } from '../activity/activity-writer.js';
import { AuthorityBootException } from '../authority/exceptions/authority-boot.exception.js';
import { type AuthorityRefusedDetailsInterface } from '../authority/exceptions/authority-refused-details.interface.js';
import { AuthorityRefusedException } from '../authority/exceptions/authority-refused.exception.js';
import { AuthorityUnboundException } from '../authority/exceptions/authority-unbound.exception.js';
import {
  type AuthorityRegistration,
  isAuthorityGoverned,
} from '../authority/interfaces/authority-registration.interface.js';
import { type AuthorizedCallInterface } from '../authority/interfaces/authorized-call.interface.js';
import {
  isInternalCall,
  linkedCall,
  linkedColumns,
} from '../authority/internal-call.js';
import { type CascadeRelation } from '../cascade/cascade-relation.interface.js';
import {
  type CascadeRemoval,
  type CascadeSync,
  CascadeWriter,
} from '../cascade/cascade-writer.js';
import { RepoCtx } from '../context/interfaces/repository-context.interface.js';
import { DeleteDateWriteException } from '../exceptions/delete-date-write.exception.js';
import { EntityAlreadyExistsException } from '../exceptions/entity-already-exists.exception.js';
import { type EntityExceptionOptionsInterface } from '../exceptions/entity-exception-options.interface.js';
import { EntityNotFoundException } from '../exceptions/entity-not-found.exception.js';
import { HookBootException } from '../exceptions/hook-boot.exception.js';
import { InvalidColumnValueException } from '../exceptions/invalid-column-value.exception.js';
import { OptimisticLockException } from '../exceptions/optimistic-lock.exception.js';
import { PrimaryKeyImmutableException } from '../exceptions/primary-key-immutable.exception.js';
import { ReadOnlyScopeWriteException } from '../exceptions/read-only-scope-write.exception.js';
import { RelationWriteException } from '../exceptions/relation-write.exception.js';
import { RepositoryBootException } from '../exceptions/repository-boot.exception.js';
import { RepositoryInternalException } from '../exceptions/repository-internal.exception.js';
import { RepositoryQueryException } from '../exceptions/repository-query.exception.js';
import { RepositoryUnboundException } from '../exceptions/repository-unbound.exception.js';
import { RepositoryWriteRefusedException } from '../exceptions/repository-write-refused.exception.js';
import { SoftDeletedImmutableException } from '../exceptions/soft-deleted-immutable.exception.js';
import { UnknownColumnException } from '../exceptions/unknown-column.exception.js';
import { FederationException } from '../federation/exceptions/federation.exception.js';
import { type FederatedRelation } from '../federation/federated-relation.interface.js';
import { splitFederatedWhere } from '../federation/federated-where.js';
import { type FederationRoot } from '../federation/federation-root.interface.js';
import { RepoPermeatorFactory } from '../hooks/repo-permeator-factory.js';
import { RepoHook } from '../hooks/repository-hook.decorators.js';
import { RowScopeBootException } from '../row-scope/exceptions/row-scope-boot.exception.js';
import { RowScopeUnboundException } from '../row-scope/exceptions/row-scope-unbound.exception.js';
import { RowScopeCtx } from '../row-scope/interfaces/row-scope-context.interface.js';
import {
  isRowScopeScoped,
  type RowScopeRegistration,
} from '../row-scope/interfaces/row-scope-registration.interface.js';
import { type RowScopeInterface } from '../row-scope/interfaces/row-scope.interface.js';
import {
  enforcedScopeColumns,
  RowScopeOperation,
  type RowScopeQueryOperation,
  type RowScopeWriteOperation,
} from '../row-scope/row-scope.types.js';
import { TrxCtx } from '../transaction/interfaces/transaction-context.interface.js';
import { AppendOnlyViolationException } from '../write-policy/exceptions/append-only-violation.exception.js';
import {
  isAppendOnly,
  type WritePolicyRegistration,
} from '../write-policy/interfaces/write-policy-registration.interface.js';

import { type FederatedCaller } from './interfaces/federated-caller.interface.js';
import { type JoinClause } from './interfaces/join-clause.interface.js';
import { type RepositoryAttachmentsInterface } from './interfaces/repository-attachments.interface.js';
import { type RepositoryBindingInterface } from './interfaces/repository-binding.interface.js';
import { type RepositoryDatabaseErrorInterface } from './interfaces/repository-database-error.interface.js';
import { type RepositoryMetadataInterface } from './interfaces/repository-metadata.interface.js';
import {
  type RepositoryFindOptions,
  type RepositoryFindOneOptions,
  type RepositoryCountOptions,
  type RepositoryCreateOptions,
  type RepositoryUpdateOptions,
  type RepositoryUpsertOptions,
  type RepositoryDeleteOptions,
  type RepositoryDeleteOneOptions,
  type RepositoryRestoreOptions,
  type RepositoryVersionGuardOptions,
} from './interfaces/repository-options.interface.js';
import { type RepositoryVersionGuardInterface } from './interfaces/repository-version-guard.interface.js';
import { type RepositoryInterface } from './interfaces/repository.interface.js';
import {
  type WhereClause,
  type WhereCondition,
  isWhereCondition,
  isWhereCompound,
  isWhereNever,
} from './interfaces/where-clause.interface.js';
import { SortOrder, WhereCompoundOperator } from './repository.types.js';
import { Where } from './where.helpers.js';

// Module-scoped: the root cause (CoreModule not imported) is identical no
// matter how many repositories/entities hit it, so warn once per process
// rather than once per repository construction.
let warnedHooksNotWired = false;

/**
 * What `RepositoryModule.forRoot()` bound and attached to each repository.
 * Module-scoped and never exported, so only the functions below can write it.
 */
const ATTACHMENTS = new WeakMap<object, RepositoryAttachmentsInterface>();

/** A repository nothing was bound or attached to. */
const UNATTACHED: RepositoryAttachmentsInterface = {
  hasHookResolver: false,
  hooks: [],
};

/** What was bound and attached to `repository`. */
function attachmentsOf(repository: object): RepositoryAttachmentsInterface {
  return ATTACHMENTS.get(repository) ?? UNATTACHED;
}

/** The actions a read is decided for: reading soft-deleted rows too when it includes them. */
function readActions(withDeleted: boolean | undefined): ActionEnum[] {
  return withDeleted
    ? [ActionEnum.READ, ActionEnum.READ_SOFT_DELETED]
    : [ActionEnum.READ];
}

/**
 * The columns a call allowed `read` may return: those `read` allows, and of
 * them only those reading soft-deleted rows allows too, when it was decided.
 * A column set that is absent means every column.
 */
function readableColumns(
  allowed: ReadonlyMap<string, ReadonlySet<string> | undefined>,
): ReadonlySet<string> | undefined {
  const read = allowed.get(ActionEnum.READ);
  const softDeleted = allowed.get(ActionEnum.READ_SOFT_DELETED);
  if (!softDeleted) return read;
  if (!read) return softDeleted;
  return new Set([...read].filter((column) => softDeleted.has(column)));
}

/**
 * The read action that refused `columns`: `readSoftDeleted` when `read`
 * allows every one of them, so only reading soft-deleted rows left them out;
 * otherwise `read`.
 */
function readRefusal(
  actions: ReadonlyMap<string, ReadonlySet<string> | undefined>,
  columns: readonly string[],
): ActionEnum {
  const read = actions.get(ActionEnum.READ);
  return actions.has(ActionEnum.READ_SOFT_DELETED) &&
    (!read || columns.every((column) => read.has(column)))
    ? ActionEnum.READ_SOFT_DELETED
    : ActionEnum.READ;
}

/**
 * Bind an entity's declarations: its row scope, hooks, write policy and eager
 * opt-in, as its `RepositoryModule.forRoot()` entry declares them. Until it
 * runs, the repository refuses every operation.
 *
 * Package-private: called by `RepositoryModule.forRoot()` only, never by an
 * adapter, so no adapter can drop a declaration. Binds once: enforcement that
 * can be swapped at runtime is not enforcement.
 */
export function bindRepository<Entity extends PlainLiteralObject>(
  repository: RepositoryAdapter<Entity>,
  binding: RepositoryBindingInterface,
): void {
  const { entityKey } = repository;
  const attachments = attachmentsOf(repository);
  if (attachments.binding) {
    throw new RepositoryBootException([
      `"${entityKey}" is already bound. A repository is bound once, ` +
        'at startup, and cannot be rebound.',
    ]);
  }

  const hooks = (binding.hooks ?? []).map(normalizeHookOption);

  // Refused rather than deduplicated: listing a class twice for one entity
  // has no reading that differs from listing it once, so it is a typo, and
  // running it twice would be silent — a doubled stamp looks identical.
  const duplicate = hooks.find(
    (config, i) => hooks.findIndex((c) => c.hook === config.hook) !== i,
  );
  if (duplicate) {
    throw new HookBootException([
      `Hook "${duplicate.hook.name}" is registered more than once for ` +
        `"${entityKey}". Remove the duplicate.`,
    ]);
  }

  if (hooks.length && !attachments.hasHookResolver) {
    throw new HookBootException([
      `"${entityKey}" declares hooks but no HookResolverService is ` +
        'available to run them. Import CoreModule (e.g. ' +
        'CoreModule.forRoot()).',
    ]);
  }

  ATTACHMENTS.set(repository, { ...attachments, hooks, binding });
}

/**
 * Attach the row scope resolver instance, after the binding declared the
 * entity scoped, recording the declaration it was attached from.
 *
 * Separate from the binding because the instance comes from DI, through a
 * provider of its own. Until it is attached, the entity refuses every
 * operation rather than run unscoped. Attaches once.
 *
 * Refuses an entity without a primary key or without one of the resolver's
 * `scopeColumns` — checked per entity, since one resolver may serve many.
 *
 * Package-private: called by `RepositoryModule.forRoot()` only.
 */
export function attachRowScope<Entity extends PlainLiteralObject>(
  repository: RepositoryAdapter<Entity>,
  rowScope: RowScopeInterface,
  origin?: RowScopeRegistration,
): void {
  const { entityKey, metadata } = repository;
  const attachments = attachmentsOf(repository);
  if (attachments.rowScope) {
    throw new RowScopeBootException([
      `"${entityKey}" already has a row scope resolver bound. ` +
        'Resolvers are bound once, at startup, and cannot be replaced.',
    ]);
  }

  const resolver = rowScope.constructor.name;
  const columns = new Set(metadata.columns.map(({ name }) => name));
  const failures = [
    ...(metadata.columns.some(({ isPrimary }) => isPrimary)
      ? []
      : [
          `"${entityKey}" has a row scope but no primary key column, ` +
            'so a write cannot be checked against the one row it names.',
        ]),
    ...(rowScope.scopeColumns ?? [])
      .map(({ column }) => column)
      .filter((column) => !columns.has(column))
      .map(
        (column) =>
          `${resolver} scopes by "${column}", which is not a column of ` +
          `"${entityKey}". Add it to the entity, or give ` +
          `"${entityKey}" a resolver of its own.`,
      ),
  ];
  if (failures.length > 0) {
    throw new RowScopeBootException(failures);
  }

  ATTACHMENTS.set(repository, {
    ...attachments,
    rowScope,
    rowScopeOrigin: origin,
  });
}

/**
 * Attach the authority instance, after the binding declared the entity
 * governed, recording the declaration it was attached from.
 *
 * Separate from the binding because the instance comes from DI, through a
 * provider of its own. Until it is attached, the entity refuses every
 * operation rather than run undecided. Attaches once.
 *
 * Package-private: called by `RepositoryModule.forRoot()` only.
 */
export function attachAuthority<Entity extends PlainLiteralObject>(
  repository: RepositoryAdapter<Entity>,
  authority: AuthorityInterface,
  origin?: AuthorityRegistration,
): void {
  const attachments = attachmentsOf(repository);
  if (attachments.authority) {
    throw new AuthorityBootException([
      `"${repository.entityKey}" already has an authority attached. ` +
        'Authorities are attached once, at startup, and cannot be replaced.',
    ]);
  }

  ATTACHMENTS.set(repository, {
    ...attachments,
    authority,
    authorityOrigin: origin,
  });
}

/**
 * Whether `repository`'s resolver and authority, where attached, were
 * attached from the declarations it was bound with. Read by the startup
 * check.
 */
export function attachedFromDeclarations<Entity extends PlainLiteralObject>(
  repository: RepositoryAdapter<Entity>,
): { rowScope: boolean; authority: boolean } {
  const { binding, rowScopeOrigin, authorityOrigin } =
    attachmentsOf(repository);
  return {
    rowScope:
      rowScopeOrigin !== undefined && rowScopeOrigin === binding?.rowScope,
    authority:
      authorityOrigin !== undefined && authorityOrigin === binding?.authority,
  };
}

/**
 * Abstract repository adapter that implements entity hydration.
 *
 * Concrete repository implementations should extend this class and implement
 * the protected `do*` methods. **Never override a public operation method**
 * (`find`, `create`, `update`, …): those are where hooks, row scope and the
 * soft-delete guards are invoked, so an override bypasses all of them for
 * every entity the driver serves.
 *
 * @example
 * ```typescript
 * class MyDriverRepository<Entity extends PlainLiteralObject>
 *   extends RepositoryAdapter<Entity> {
 *   protected async doFind(options?: RepositoryFindOptions<Entity>) {
 *     return this.client.select(translate(options));
 *   }
 *
 *   protected async doCreate(entity: DeepPartial<Entity>) {
 *     return this.client.insert(entity);
 *   }
 * }
 * ```
 */
export abstract class RepositoryAdapter<
  Entity extends PlainLiteralObject,
> implements RepositoryInterface<Entity> {
  abstract readonly metadata: RepositoryMetadataInterface<Entity>;

  readonly entityKey: string;

  private _permeator?: RepoPermeatorFactory<Entity>;
  private _cascade?: CascadeWriter;
  private _activity?: ActivityWriter;
  private readonly _warnedDuplicates = new Set<Type>();

  constructor(
    entityKey: string,
    protected readonly hookResolver?: HookResolverService,
  ) {
    this.entityKey = entityKey;
    ATTACHMENTS.set(this, {
      hasHookResolver: hookResolver !== undefined,
      hooks: [],
    });

    if (!hookResolver && !warnedHooksNotWired) {
      warnedHooksNotWired = true;
      process.emitWarning(
        `Repository "${entityKey}" was constructed without a HookResolverService — ` +
          'route hooks (@UseHooks) will not run for this repository, or any ' +
          'other, until CoreModule is imported, and hooks registered on an ' +
          'entity fail startup. Import CoreModule (e.g. CoreModule.forRoot()).',
        { code: 'REPOSITORY_HOOKS_NOT_WIRED' },
      );
    }
  }

  /** The entity's declarations, once `RepositoryModule.forRoot()` bound them. */
  private get _binding(): RepositoryBindingInterface | undefined {
    return attachmentsOf(this).binding;
  }

  /** The bound hooks. */
  private get _hooks(): HookWithSpec[] {
    return attachmentsOf(this).hooks;
  }

  /** The attached row scope resolver. */
  private get _rowScope(): RowScopeInterface | undefined {
    return attachmentsOf(this).rowScope;
  }

  /** The attached authority. */
  private get _authority(): AuthorityInterface | undefined {
    return attachmentsOf(this).authority;
  }

  /**
   * Whether an authority is attached. Read by the startup check that every
   * governed entity got one.
   */
  get hasAuthority(): boolean {
    return this._authority !== undefined;
  }

  /**
   * The bound authority declaration, or `undefined` if the entity declared
   * none. Read by the boot checks.
   */
  get authorityDeclaration(): AuthorityRegistration | undefined {
    return this._binding?.authority;
  }

  /**
   * Whether a resolver is attached. Read by the startup check that every
   * scoped entity got one.
   */
  get hasRowScopeResolver(): boolean {
    return this._rowScope !== undefined;
  }

  /**
   * The bound row scope declaration, or `undefined` if the entity declared
   * none. Read by the boot checks.
   */
  get rowScopeDeclaration(): RowScopeRegistration | undefined {
    return this._binding?.rowScope;
  }

  /**
   * The bound write policy, or `undefined` if the entity declared none. Read
   * by the guard and the boot checks.
   */
  get writePolicyDeclaration(): WritePolicyRegistration | undefined {
    return this._binding?.writePolicy;
  }

  /**
   * Whether a result may hold declared relations nobody joined, loaded by the
   * adapter on its own. Adapters read this to decide whether to load them.
   */
  get allowsEagerRelations(): boolean {
    return this._binding?.allowEagerRelations ?? false;
  }

  /**
   * The relations whose rows, or whose junction rows, have a row scope, each
   * with the repository of its rows when those are the scoped ones. Read by
   * the join refusal and the boot checks.
   */
  get relationsIntoScoped(): ReadonlyMap<
    string,
    RepositoryAdapter<PlainLiteralObject> | undefined
  > {
    return this._binding?.relationsIntoScoped ?? new Map();
  }

  /**
   * The relations whose rows, or whose junction rows, an authority governs,
   * each with the repositories of those rows. Read by the join check and the
   * boot checks.
   */
  get relationsIntoGoverned(): ReadonlyMap<
    string,
    readonly RepositoryAdapter<PlainLiteralObject>[]
  > {
    return this._binding?.relationsIntoGoverned ?? new Map();
  }

  /**
   * Decide `actions` on this entity for the actor on `ctx`, exactly as its
   * own operations do, for a call that reaches its rows through another
   * entity: a join, or a cascade deciding its related rows before the root
   * is written.
   *
   * Refuses as its operations do. Returns what was allowed, or `undefined`
   * when no authority governs the entity.
   */
  async authorizeReach(
    actions: ActionEnum[],
    ctx: PlainLiteralObject | undefined,
  ): Promise<AuthorizedCallInterface | undefined> {
    this.requireBinding();
    return this.authorize(actions, { ctx });
  }

  /**
   * Decide this entity's delete, soft delete or restore on every entity its
   * cascades reach, however deep, when the operation starts: the decision
   * then depends only on the call, never on which related rows are stored.
   */
  private async authorizeCascadeRemoval(
    operation: CascadeRemoval,
    ctx: PlainLiteralObject | undefined,
  ): Promise<void> {
    await this.cascade.authorizeRemoval(operation, ctx, new Set([this]));
  }

  /**
   * Decide a cascading delete, soft delete or restore that reaches this
   * entity: `action` here, then in turn on every entity this one's cascades
   * reach, skipping those in `decided`.
   */
  async authorizeRemovalReach(
    action: ActionEnum,
    operation: CascadeRemoval,
    ctx: PlainLiteralObject | undefined,
    decided: Set<object>,
  ): Promise<void> {
    await this.authorizeReach([action], ctx);
    await this.cascade.authorizeRemoval(operation, ctx, decided);
  }

  /**
   * Decide a cascade's write of `values` to this entity's rows, before the
   * row they belong to is written: `actions` as `authorizeReach` does; the
   * own columns each value names, against what create allows, and update
   * too when the value may name a stored row; on `replace`, every column but
   * the primary key against update for such a value, since a replaced row is
   * written whole; and in turn each value's own cascade relations.
   *
   * With `byKey`, a value names a stored row only by its primary key, so one
   * without it can only be created; otherwise any value may name one.
   * `linked` is the foreign key the cascade sets, which is not counted.
   * Hooks have not run on `values` yet, so anything but own columns is left
   * to the write, and each row is checked again when it is written.
   */
  async authorizeCascade(
    actions: ActionEnum[],
    values: readonly DeepPartial<Entity>[],
    mode: 'create' | CascadeSync,
    ctx: PlainLiteralObject | undefined,
    linked: readonly string[],
    byKey: boolean,
  ): Promise<void> {
    this.requireBinding();
    const call = await this.authorize(
      actions,
      linkedCall({ ctx }, this, linked),
    );
    const only = (kept: ActionEnum[]) =>
      call && {
        ...call,
        actions: new Map(
          [...call.actions].filter(([action]) =>
            kept.some((one) => one === action),
          ),
        ),
      };

    const columns = new Set(this.metadata.columns.map(({ name }) => name));
    const primaryColumn = this.getPrimaryColumn();
    for (const value of values) {
      const { own, children } = this.cascade.peel(value);
      const named: PlainLiteralObject = Object.fromEntries(
        Object.entries(own).filter(
          ([key, column]) => columns.has(key) && column !== undefined,
        ),
      );
      const mayBeStored =
        !byKey ||
        primaryColumn === undefined ||
        named[primaryColumn] !== undefined;

      this.assertNoDeleteDate([named]);

      if (!mayBeStored) {
        this.assertWritable(only([ActionEnum.CREATE]), [named]);
        await this.cascade.authorize(children, 'create', ctx);
        continue;
      }

      this.assertWritable(only([ActionEnum.CREATE, ActionEnum.UPDATE]), [
        named,
      ]);
      if (mode === 'replace') {
        this.assertReplaceable(only([ActionEnum.UPDATE]));
      }
      await this.cascade.authorize(children, mode, ctx);
    }
  }

  /**
   * The relations read through their own repositories instead of a join, by
   * name.
   */
  get federatedRelations(): ReadonlyMap<string, FederatedRelation> {
    return this._binding?.federation?.relations ?? new Map();
  }

  /**
   * The relations whose rows are written with this entity, through their own
   * repositories, by name.
   */
  get cascadeRelations(): ReadonlyMap<string, CascadeRelation> {
    return this._binding?.cascade ?? new Map();
  }

  private get cascade(): CascadeWriter {
    this._cascade ??= new CascadeWriter(
      this.entityKey,
      this.cascadeRelations,
      this.metadata.name,
    );
    return this._cascade;
  }

  /** Records this entity's writes, when its entry declares `activity`. */
  private get activity(): ActivityWriter | undefined {
    const binding = this._binding?.activity;
    if (!binding) return undefined;
    this._activity ??= new ActivityWriter(
      {
        key: this.entityKey,
        name: this.metadata.name,
        urn: this.metadata.urn,
        columns: this.metadata.columns.map((column) => column.name),
        deleteDateColumn: this.getDeleteDateColumn(),
      },
      binding,
    );
    return this._activity;
  }

  /**
   * The bound hooks, for the boot checks to validate.
   */
  get boundHooks(): readonly HookWithSpec[] {
    return this._hooks;
  }

  /**
   * The binding, refusing every operation until `RepositoryModule.forRoot()`
   * has bound it. Called first by every public operation, so a repository
   * built outside `RepositoryModule.forRoot()` cannot run.
   */
  protected requireBinding(): RepositoryBindingInterface {
    if (!this._binding) {
      throw new RepositoryUnboundException(this.entityKey);
    }
    return this._binding;
  }

  /**
   * A join of `name` whose rows are scoped, for this caller, on the same terms
   * as this entity's: both resolvers are `joinable`, and each scope column the
   * target enforces is enforced here too, read from the same key. Returns the
   * target's enforced columns the join does not match to themselves, and the
   * columns it does join on. `undefined` for any other relation — including a
   * many-to-many.
   */
  private sharedScopeJoin(
    name: string,
    scope: PlainLiteralObject | undefined,
  ): { missing: string[]; columns: string[] } | undefined {
    const relation = this.metadata.relations?.find(
      (each) => each.name === name,
    );
    const own = this._rowScope;
    const theirs = this.relationsIntoScoped.get(name)?._rowScope;

    if (
      !relation ||
      relation.through ||
      !own?.joinable ||
      !theirs?.joinable ||
      !theirs.scopeColumns?.length
    ) {
      return undefined;
    }

    const ours = enforcedScopeColumns(own, scope);
    const theirColumns = enforcedScopeColumns(theirs, scope);

    if (
      !theirColumns.every((their) =>
        ours.some(
          ({ column, key }) => column === their.column && key === their.key,
        ),
      )
    ) {
      return undefined;
    }

    const pairs = relation.joinOn ?? [relation.on];
    return {
      missing: theirColumns
        .map(({ column }) => column)
        .filter(
          (column) =>
            !pairs.some(({ from, to }) => from === column && to === column),
        ),
      columns: pairs.map(({ from }) => from),
    };
  }

  /**
   * Resolve the attached resolver, refusing to serve a scoped entity whose
   * resolver never arrived — one depending on a request-scoped provider, or
   * used before startup finished — rather than run it unscoped.
   */
  private requireRowScope(): RowScopeInterface | undefined {
    if (this._rowScope) return this._rowScope;

    if (isRowScopeScoped(this.rowScopeDeclaration)) {
      throw new RowScopeUnboundException(this.entityKey);
    }

    return undefined;
  }

  /**
   * The attached authority, refusing to serve a governed entity whose
   * authority never arrived rather than run it undecided.
   */
  private requireAuthority(): AuthorityInterface | undefined {
    if (this._authority) return this._authority;

    if (isAuthorityGoverned(this.authorityDeclaration)) {
      throw new AuthorityUnboundException(this.entityKey);
    }

    return undefined;
  }

  /**
   * Refuse the call unless the entity's authority allows the caller every
   * one of `actions` on it.
   *
   * Called at each operation's entry, before hooks, and before any read the
   * operation makes for itself, so a refusal never depends on what is stored.
   * The actor is read from the caller's own `ctx`, for the reason row scope
   * resolves its scope there: a hook cannot choose who is decided.
   *
   * A call the repository makes itself (see `internalCall`) is not decided:
   * the write it belongs to already was.
   *
   * Returns what was allowed, for the column checks, or `undefined` when
   * nothing decides the call. A write also asks whether the actor may read,
   * without refusing, to know which columns its result may hold.
   *
   * A write naming its domain operation passes it as `domainAction`, decided
   * as that action too, its columns included.
   */
  private async authorize(
    actions: ActionEnum[],
    options: PlainLiteralObject | undefined,
    domainAction?: string,
  ): Promise<AuthorizedCallInterface | undefined> {
    const authority = this.requireAuthority();
    if (!authority || isInternalCall(options, this)) return undefined;

    const ctx: PlainLiteralObject | undefined = options?.ctx;
    const actor = this.resolveActor(ctx);
    if (!ctx || !actor) {
      const [action = ActionEnum.READ] = actions;
      throw new AuthorityRefusedException(this.entityKey, action, {
        refusal: 'no-actor',
      });
    }

    const asked: string[] = [
      ...actions,
      ...(typeof domainAction === 'string' &&
      !actions.some((action) => action === domainAction)
        ? [domainAction]
        : []),
    ];

    const columns = this.metadata.columns.map((column) => column.name);
    const allowed = new Map<string, ReadonlySet<string> | undefined>();
    const gates = new Map<string, Readonly<Partial<Record<string, string>>>>();
    for (const action of asked) {
      const decision = await authority.decide(ctx, {
        actor,
        subject: this.entityKey,
        action,
        columns,
      });

      if (decision.effect !== 'allow') {
        throw new AuthorityRefusedException(this.entityKey, action, {
          refusal: 'authority',
          actor,
          gate: decision.gate,
        });
      }

      allowed.set(action, decision.columns && new Set(decision.columns));
      if (decision.gates) gates.set(action, decision.gates);
    }

    const linked = new Set(linkedColumns(options, this));
    if (allowed.has(ActionEnum.READ)) {
      return {
        actor,
        actions: allowed,
        readable: readableColumns(allowed),
        gates,
        linked,
      };
    }

    const read = await authority.decide(ctx, {
      actor,
      subject: this.entityKey,
      action: ActionEnum.READ,
      columns,
    });
    if (read.effect === 'allow' && read.gates) {
      gates.set(ActionEnum.READ, read.gates);
    }

    return {
      actor,
      actions: allowed,
      readable:
        read.effect === 'allow'
          ? read.columns && new Set(read.columns)
          : new Set(),
      gates,
      linked,
    };
  }

  /**
   * The gates of `columns` refused under `action`, as a refusal's details
   * carry them: each named as refused, after `prefix`.
   */
  private columnGates(
    call: AuthorizedCallInterface,
    action: string,
    columns: readonly string[],
    prefix = '',
  ): Pick<AuthorityRefusedDetailsInterface, 'gates'> {
    const byColumn = call.gates.get(action);
    const gates = Object.fromEntries(
      columns.flatMap((column) => {
        const gate = byColumn?.[column];
        return gate === undefined ? [] : [[`${prefix}${column}`, gate]];
      }),
    );

    return Object.keys(gates).length ? { gates } : {};
  }

  /**
   * Refuse a read naming a column the actor may not read, in what it selects,
   * filters or sorts on; and when it selects nothing, select only what the
   * actor may read, within `within` when given. `within` becomes that select
   * here, so nothing after this, row scope or the driver, sees it.
   *
   * Checked on the query as the caller and its hooks shaped it, before row
   * scope adds its own columns, so the actor needs no rights on those.
   */
  private toReadableQuery<Options extends RepositoryFindOneOptions<Entity>>(
    call: AuthorizedCallInterface | undefined,
    options: Options,
  ): Options {
    const { within } = options;
    const query = { ...options };
    Reflect.deleteProperty(query, 'within');

    const columns = this.metadata.columns.map((column) => column.name);
    const ceiling = within?.map(String);
    const unknown = (ceiling ?? []).filter(
      (column) => !columns.includes(column),
    );
    if (unknown.length > 0) {
      throw new UnknownColumnException(this.entityKey, unknown, {
        message: 'Cannot read %s — not a column of this entity: %s',
        messageParams: [this.entityKey, unknown.join(', ')],
        ...this.entityNamed,
      });
    }

    const readable = call?.readable;
    if (call && readable) this.assertReadableColumns(call, readable, query);

    // An empty select reads every column, in every driver, so it selects
    // nothing here either.
    if (query.select?.length) return query;

    const select = columns.filter(
      (column) =>
        (!ceiling || ceiling.includes(column)) &&
        (!readable || readable.has(column)),
    );
    if (select.length === 0) {
      if (call && readable) {
        // The columns the read was limited to, none of them readable.
        const refused = columns.filter(
          (column) =>
            (!ceiling || ceiling.includes(column)) && !readable.has(column),
        );
        const action = readRefusal(call.actions, refused);
        throw new AuthorityRefusedException(this.entityKey, action, {
          refusal: 'authority',
          actor: call.actor,
          ...(refused.length ? { columns: refused } : {}),
          ...this.columnGates(call, action, refused),
        });
      }
      // An empty select would read every column, past the ceiling.
      throw new RepositoryQueryException(this.entityKey, {
        message: 'Cannot read %s within no column: `within` names none',
        messageParams: [this.entityKey],
        fault: 'usage',
        entityName: this.metadata.name,
      });
    }

    return select.length === columns.length ? query : { ...query, select };
  }

  /** Refuse a read naming a column the actor may not read. */
  private assertReadableColumns(
    call: AuthorizedCallInterface,
    readable: ReadonlySet<string>,
    options: RepositoryFindOneOptions<Entity>,
  ): void {
    const leaves = options.where ? this.whereConditions(options.where) : [];
    const order = options.order ?? [];
    const related = new Set([
      ...(options.join ?? []).map(({ relation }) => relation),
      ...[...leaves, ...order].flatMap(({ relation }) =>
        relation ? [relation] : [],
      ),
    ]);
    const named = [
      ...(options.select ?? []).map(String),
      ...leaves.filter((leaf) => !leaf.relation).map((leaf) => leaf.field),
      ...order.filter((key) => !key.relation).map((key) => key.field),
      // A relation is matched by this entity's columns, so joining, filtering
      // or sorting by one reads them.
      ...[...related].flatMap((name) => this.relationColumns(name)),
    ];
    const refused = [...new Set(named)].filter(
      (column) => !readable.has(column),
    );
    if (refused.length > 0) {
      const action = readRefusal(call.actions, refused);
      throw new AuthorityRefusedException(this.entityKey, action, {
        refusal: 'authority',
        actor: call.actor,
        columns: refused,
        ...this.columnGates(call, action, refused),
      });
    }
  }

  /** This entity's columns `relation` is matched by. */
  private relationColumns(relation: string): string[] {
    const federated = this.federatedRelations.get(relation);
    if (federated) return [federated.relation.on.from];
    const reported = this.metadata.relations?.find(
      ({ name }) => name === relation,
    );
    return reported
      ? (reported.joinOn ?? [reported.on]).map(({ from }) => from)
      : [];
  }

  /**
   * Decide each relation `query` joins whose rows an authority governs, as
   * the caller of `ctx`, the `ctx` the call arrived with. A filter or sort on
   * a column of one the actor may not read is refused.
   *
   * Returns the columns each joined relation's rows may hold, for
   * `toReadableJoins`. A federated relation is read through its own
   * repository, which decides it there.
   */
  private async authorizeJoins(
    query: RepositoryFindOneOptions<Entity>,
    ctx: PlainLiteralObject | undefined,
  ): Promise<Map<string, ReadonlySet<string>>> {
    const readable = new Map<string, ReadonlySet<string>>();
    const leaves = query.where ? this.whereConditions(query.where) : [];

    for (const { relation } of query.join ?? []) {
      if (this.federatedRelations.has(relation)) continue;

      let target: AuthorizedCallInterface | undefined;
      for (const reached of this.relationsIntoGoverned.get(relation) ?? []) {
        const decided = await reached.authorizeReach(
          readActions(query.withDeleted),
          ctx,
        );
        if (
          reached.metadata.urn ===
          this.metadata.relations?.find(({ name }) => name === relation)
            ?.targetUrn
        ) {
          target = decided;
        }
      }
      const columns = target?.readable;
      if (!target || !columns) continue;
      readable.set(relation, columns);

      const refused = [
        ...new Set(
          [...leaves, ...(query.order ?? [])]
            .filter((key) => key.relation === relation)
            .map((key) => key.field)
            .filter((field) => !columns.has(field)),
        ),
      ];
      if (refused.length > 0) {
        const action = readRefusal(target.actions, refused);
        throw new AuthorityRefusedException(this.entityKey, action, {
          refusal: 'authority',
          actor: target.actor,
          columns: refused.map((field) => `${relation}.${field}`),
          ...this.columnGates(target, action, refused, `${relation}.`),
        });
      }
    }

    return readable;
  }

  /**
   * `rows`, with each joined relation's rows holding only the columns the
   * actor may read of them. A join cannot name the columns it reads, so they
   * are removed from what the driver returned, which is the caller's alone.
   */
  private toReadableJoins(
    rows: (Entity | null)[],
    readable: ReadonlyMap<string, ReadonlySet<string>>,
  ): void {
    if (readable.size === 0) return;

    for (const row of rows) {
      if (!row) continue;
      const values: PlainLiteralObject = row;
      for (const [relation, columns] of readable) {
        const related: unknown = values[relation];
        for (const each of Array.isArray(related) ? related : [related]) {
          if (!isObject(each)) continue;
          for (const field of Object.keys(each)) {
            if (!columns.has(field)) Reflect.deleteProperty(each, field);
          }
        }
      }
    }
  }

  /**
   * Refuse `values` if any writes a column the actor may not write for one of
   * the call's actions. The primary key is not checked: it names the row, and
   * no write can change it. Nor is the foreign key a cascade links a related
   * row by: the repository sets it to the parent's key.
   *
   * Checked before row scope stamps its columns, so the actor needs no rights
   * on those.
   */
  private assertWritable(
    call: AuthorizedCallInterface | undefined,
    values: PlainLiteralObject[],
  ): void {
    if (!call) return;

    const primaryColumn = this.getPrimaryColumn();
    const written = [
      ...new Set(values.flatMap((value) => Object.keys(value))),
    ].filter((column) => column !== primaryColumn && !call.linked.has(column));

    for (const [action, writable] of call.actions) {
      const refused = writable
        ? written.filter((column) => !writable.has(column))
        : [];
      if (refused.length > 0) {
        throw new AuthorityRefusedException(this.entityKey, action, {
          refusal: 'authority',
          actor: call.actor,
          columns: refused,
          ...this.columnGates(call, action, refused),
        });
      }
    }
  }

  /**
   * Refuse `values` setting the delete date to anything but `null`: a write
   * that set it would soft delete the row without the cascade, row-scope
   * operation or activity record of `softDelete`, which is the one write
   * that sets it. Governed or not, as the other data-in checks are.
   */
  private assertNoDeleteDate(values: PlainLiteralObject[]): void {
    const column = this.getDeleteDateColumn();
    if (column === undefined) return;

    if (values.some((value) => isObject(value) && value[column] != null)) {
      throw new DeleteDateWriteException(
        this.entityKey,
        column,
        this.entityNamed,
      );
    }
  }

  /**
   * Refuse a write whose row lacks a column the write reads from it, the
   * version it checks or the delete date that says whether the row is live,
   * when the actor may not read that column: a row they read holds only what
   * they may read, so the missing column is theirs to be refused, not a
   * mistake of the code passing it. Decided at the call's entry, from the
   * row the call passes, never from what is stored.
   */
  private assertReadsHeld(
    call: AuthorizedCallInterface | undefined,
    entity: PlainLiteralObject,
    reads: { version: boolean; deleteDate: boolean },
  ): void {
    const readable = call?.readable;
    if (!call || !readable) return;

    const versionColumn = this.getVersionColumn();
    const deleteDateColumn = this.getDeleteDateColumn();
    const refused = [
      ...(reads.version && versionColumn && entity[versionColumn] == null
        ? [versionColumn]
        : []),
      ...(reads.deleteDate && deleteDateColumn && !(deleteDateColumn in entity)
        ? [deleteDateColumn]
        : []),
    ].filter((column) => !readable.has(column));

    if (refused.length > 0) {
      throw new AuthorityRefusedException(this.entityKey, ActionEnum.READ, {
        refusal: 'authority',
        actor: call.actor,
        columns: refused,
        ...this.columnGates(call, ActionEnum.READ, refused),
      });
    }
  }

  /**
   * Refuse a replace unless the actor may write every column but the primary
   * key: a replace erases what it leaves out, so it writes them all.
   */
  private assertReplaceable(call: AuthorizedCallInterface | undefined): void {
    if (!call) return;

    const primaryColumn = this.getPrimaryColumn();
    this.assertWritable(call, [
      Object.fromEntries(
        this.metadata.columns
          .filter((column) => column.name !== primaryColumn)
          .map((column) => [column.name, true]),
      ),
    ]);
  }

  /**
   * `row`, a write's result, holding only its primary key and the columns
   * the actor may read. Relations a cascade wrote are left to their own
   * repositories, which have already narrowed them.
   *
   * Removes the rest from the row the driver returned, which is the
   * caller's alone.
   */
  private toReadableRow(
    call: AuthorizedCallInterface | undefined,
    row: Entity,
  ): Entity {
    const readable = call?.readable;
    if (!readable) return row;

    const primaryColumn = this.getPrimaryColumn();
    for (const { name } of this.metadata.columns) {
      if (name !== primaryColumn && !readable.has(name)) {
        Reflect.deleteProperty(row, name);
      }
    }
    return row;
  }

  /**
   * The actor on the caller's `ctx`, copied so nothing downstream can change
   * what was decided, or `undefined` when there is none.
   */
  private resolveActor(ctx?: PlainLiteralObject): Actor | undefined {
    if (!ctx) return undefined;

    const appCtx = AppContextHost.from(ctx);
    if (!appCtx.supports(ActorCtx)) return undefined;

    return normalizeActor(appCtx.with(ActorCtx));
  }

  /**
   * The entity's class name, as the options of a refusal about this entity,
   * which keeps it in its context: a refusal's message names the entity key
   * (`entityKey`), never the class.
   */
  protected get entityNamed(): EntityExceptionOptionsInterface {
    return { entityName: this.metadata.name };
  }

  /**
   * A `RuntimeException` about this entity. Its message names the entity key
   * (`entityKey`), never the class; its context holds the key and the class
   * name.
   */
  protected entityError(options: RuntimeExceptionOptions): RuntimeException {
    const error = new RuntimeException(options);
    error.context = {
      ...error.context,
      entityKey: this.entityKey,
      entityName: this.metadata.name,
    };
    return error;
  }

  /**
   * The repository's refusal of a query it was given. The message is sent
   * as given, as before: no generic safe message replaces it.
   */
  private queryRefusal(
    options: RuntimeExceptionOptions,
  ): RepositoryQueryException {
    return new RepositoryQueryException(this.entityKey, {
      safeMessage: undefined,
      ...options,
      ...this.entityNamed,
    });
  }

  /** The repository's refusal of a write it cannot carry out as given. */
  private writeRefusal(
    options: RuntimeExceptionOptions,
  ): RepositoryWriteRefusedException {
    return new RepositoryWriteRefusedException(this.entityKey, {
      ...options,
      ...this.entityNamed,
    });
  }

  protected get permeator(): RepoPermeatorFactory<Entity> {
    if (!this._permeator) {
      this._permeator = new RepoPermeatorFactory<Entity>(
        this.runHooks.bind(this),
        this.entityKey,
        (error) => this.describeDatabaseError(error),
        (error, ctx) => this.failIfEnded(error, ctx),
      );
    }
    return this._permeator;
  }

  /**
   * Whether the database ended, or may have ended, the transaction a call
   * ran in when the call failed with `error`, such as a deadlock it rolls
   * the whole transaction back for. The driver reports; the default reports
   * nothing.
   */
  protected endsTransaction(_error: unknown): boolean {
    return false;
  }

  /**
   * Refuse a write whose `ctx` is in a read-only transaction scope, at the
   * write's entry: the scope's rollback keeps nothing out when no transaction
   * factory is registered, so the write never runs.
   */
  private assertNotReadOnly(
    operation: string,
    ctx: PlainLiteralObject | undefined,
  ): void {
    const host = AppContextHost.from(ctx);
    if (host.supports(TrxCtx) && host.with(TrxCtx).trx.isReadOnly) {
      throw new ReadOnlyScopeWriteException(
        this.entityKey,
        operation,
        this.entityNamed,
      );
    }
  }

  /**
   * Fail the caller's transaction scope when the database ended its
   * transaction, so no later call in the scope runs outside it.
   */
  private failIfEnded(error: unknown, ctx: PlainLiteralObject | undefined) {
    if (!this.endsTransaction(error)) return;
    const host = AppContextHost.from(ctx);
    if (host.supports(TrxCtx)) host.with(TrxCtx).trx.markFailed(error);
  }

  /**
   * What the driver can report about `error` when its database raised it, or
   * `undefined` otherwise. A reported error reaches the caller as a
   * `RepositoryDatabaseException`; any other opaque error as a
   * `RepositoryQueryException`. The default reports nothing, which is right
   * only for errors that aren't the store's: every driver overrides it to
   * report its store's own.
   */
  protected describeDatabaseError(
    _error: unknown,
  ): RepositoryDatabaseErrorInterface | undefined {
    return undefined;
  }

  /**
   * Build the ambient context for hook execution.
   *
   * Chains overlays via prototype inheritance so that hook methods
   * can access locals, hooks, entity, and trx through the chain.
   *
   * `entity` is installed on a fresh child scoped to this one call, not on
   * `ctx` itself — unlike trx/hooks (stable for the whole scope/request),
   * it differs per repository per call, so it can't use `defineOverlay`'s
   * idempotent "declare once" semantics without pinning to whichever
   * repository happened to touch `ctx` first.
   *
   * A call with no `ctx` still gets a host, so `RepoCtx` is present and an
   * entity-scoped specification can be evaluated. Row scope is unaffected: it
   * reads the caller's own `options.ctx`, never this, which is what stops a
   * hook deciding which principal is enforced.
   */
  protected entityCtx(ctx?: PlainLiteralObject): PlainLiteralObject {
    const appCtx = AppContextHost.from(ctx);

    const repoScoped = AppContextHost.from(Object.create(appCtx));
    repoScoped.defineOverlay(RepoCtx, { entity: this.entityKey });

    return repoScoped
      .require(RepoCtx)
      .withRepo()
      .optional()
      .withHooks()
      .optional()
      .withTrx();
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Row scope invocation
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Invoke the bound scope resolver for a read, and hand the driver what it
   * returns.
   *
   * Called from inside each operation's permeate callback, so scoping lands
   * after hooks and immediately before `do*` — a hook cannot run after scope
   * has been applied.
   *
   * `scope` is resolved from the caller's context *before* hooks ran, which is
   * what stops a hook returning `{ ...options, ctx: other }` from choosing
   * which principal is enforced. `options.ctx` stays exactly as hooks left it,
   * since that is what the driver will run under.
   *
   * What it returns is then checked by `assertReadable`, so a resolver cannot
   * name anything a caller could not.
   *
   * A read a hook turned on to soft-deleted rows is decided for them here, as
   * the caller of `caller`, the options the call arrived with.
   */
  private async applyQueryScope<
    Options extends RepositoryFindOneOptions<Entity>,
  >(
    operation: RowScopeQueryOperation,
    options: Options,
    scope: PlainLiteralObject | undefined,
    call: AuthorizedCallInterface | undefined,
    caller: PlainLiteralObject,
  ): Promise<Options> {
    const decided =
      call &&
      options.withDeleted &&
      !call.actions.has(ActionEnum.READ_SOFT_DELETED)
        ? await this.authorize(readActions(true), caller)
        : call;
    const readable = this.toReadableQuery(decided, options);
    const rowScope = this.requireRowScope();
    const scoped = rowScope
      ? await rowScope.scopeQuery({
          operation,
          options: readable,
          repository: this,
          ctx: readable.ctx,
          scope,
        })
      : readable;

    this.assertReadable(scoped, operation, scope);
    this.assertSelectKept(readable, scoped);
    if (decided) this.assertWithDeletedKept(readable, scoped);

    return scoped;
  }

  /**
   * Refuse a resolver's read that includes soft-deleted rows when the read it
   * was handed did not, on an entity an authority governs: the authority
   * never decided them for the caller.
   */
  private assertWithDeletedKept(
    handed: RepositoryFindOneOptions<Entity>,
    returned: RepositoryFindOneOptions<Entity>,
  ): void {
    if (!returned.withDeleted || handed.withDeleted) return;

    throw new RepositoryQueryException(this.entityKey, {
      message:
        'The row scope resolver of %s turned a read on to soft-deleted rows',
      entityName: this.metadata.name,
      messageParams: [this.entityKey],
      fault: 'usage',
    });
  }

  /**
   * Refuse a resolver's read that selects more than the read it was handed.
   * With no select, or a column outside the one it was handed, it would read
   * columns the caller's read left out.
   */
  private assertSelectKept(
    handed: RepositoryFindOneOptions<Entity>,
    returned: RepositoryFindOneOptions<Entity>,
  ): void {
    const narrowed = (handed.select ?? []).map(String);
    if (narrowed.length === 0) return;

    const selected = (returned.select ?? []).map(String);
    const added = selected.filter((column) => !narrowed.includes(column));
    if (selected.length > 0 && added.length === 0) return;

    throw new RepositoryQueryException(this.entityKey, {
      message:
        'The row scope resolver of %s widened the columns a read selects: %s',
      entityName: this.metadata.name,
      messageParams: [
        this.entityKey,
        added.length > 0 ? added.join(', ') : 'every column',
      ],
      fault: 'usage',
    });
  }

  /**
   * Refuse a read that names anything but this entity's own columns and the
   * relations it joins — the read-side counterpart of `toOwnColumns`.
   *
   * - A field selected, filtered or sorted on must be one of the entity's own
   *   columns. A relation is not a column: a driver may read one as a join or
   *   a count over the related table, which the related entity's row scope
   *   never sees.
   * - A relation joined, or tagged on a filter or sort, must be declared.
   * - A relation whose rows have a row scope cannot be joined: the joined
   *   rows would come back unscoped. Unless both resolvers are joinable, this
   *   one enforces for the caller every column the target does, and the join
   *   matches each — see `sharedScopeJoin`.
   * - A relation tagged on a filter or sort must also be joined, so a read
   *   only ever reaches the relations it names in `join`, and its field must
   *   be one of that relation's own columns.
   * - A sort on a relation is on a to-one relation: a row holds many rows of
   *   a to-many relation, so there is no one value to sort it by.
   * - A sort direction is ascending or descending.
   * - A filter stays within the complexity every driver can translate.
   */
  private assertReadable(
    options: RepositoryFindOneOptions<Entity>,
    operation: RowScopeQueryOperation,
    scope: PlainLiteralObject | undefined,
  ): void {
    const relations = new Set(
      (this.metadata.relations ?? []).map((relation) => relation.name),
    );
    const columns = new Set(this.metadata.columns.map((column) => column.name));

    const leaves = options.where ? this.whereConditions(options.where) : [];
    const order = options.order ?? [];

    const fields = [
      ...(options.select ?? []).map(String),
      ...leaves.filter((leaf) => !leaf.relation).map((leaf) => leaf.field),
      ...order.filter((key) => !key.relation).map((key) => key.field),
    ];
    const unknown = [...new Set(fields)].filter((field) => !columns.has(field));
    if (unknown.length > 0) {
      throw new UnknownColumnException(this.entityKey, unknown, {
        message:
          'Cannot read %s — not a column of this entity: %s. Select, filter ' +
          'and sort on its own columns, and on a relation through join',
        messageParams: [this.entityKey, unknown.join(', ')],
        ...this.entityNamed,
      });
    }

    const joined = (options.join ?? []).map((join) => join.relation);
    const tagged = [
      ...leaves.map((leaf) => leaf.relation),
      ...order.map((key) => key.relation),
    ].filter((relation) => relation !== undefined);

    const undeclared = [...joined, ...tagged].find(
      (relation) => !relations.has(relation),
    );
    if (undeclared !== undefined) {
      throw this.queryRefusal({
        message: 'Unknown relation "%s" on entity "%s"',
        messageParams: [undeclared, this.entityKey],
        httpStatus: HttpStatus.BAD_REQUEST,
        fault: 'client',
      });
    }

    // A federated relation is read through the related entity's own
    // repository, under its row scope, so joining it bypasses nothing. Nor
    // does a join between rows scoped on the same terms.
    const intoScoped = joined.find(
      (relation) =>
        this.relationsIntoScoped.has(relation) &&
        !this.federatedRelations.has(relation) &&
        this.sharedScopeJoin(relation, scope)?.missing.length !== 0,
    );
    const shared =
      intoScoped === undefined
        ? undefined
        : this.sharedScopeJoin(intoScoped, scope);
    if (intoScoped !== undefined && shared !== undefined) {
      const joinOn = [...new Set([...shared.missing, ...shared.columns])];
      // Neither message names a scope column, as RowScopeBase's refusals
      // don't: the columns the join leaves out, and the join that would fix
      // it, are in the context, for the logs.
      const message =
        'Cannot join "%s" of %s: the join could reach rows outside the ' +
        'scope of the rows it reads';
      const messageParams = [intoScoped, this.entityKey];
      const refusal = this.queryRefusal({
        message,
        messageParams,
        safeMessage: message,
        safeMessageParams: messageParams,
        httpStatus: HttpStatus.BAD_REQUEST,
        fault: 'client',
      });
      refusal.context = {
        ...refusal.context,
        relation: intoScoped,
        missing: shared.missing,
        joinOn,
      };
      throw refusal;
    }
    if (intoScoped !== undefined) {
      throw this.queryRefusal({
        message:
          'Cannot join "%s" of %s: the rows it reads have a row scope, which ' +
          'a join would bypass. Read them through their own repository.',
        messageParams: [intoScoped, this.entityKey],
        httpStatus: HttpStatus.BAD_REQUEST,
        fault: 'client',
      });
    }

    const unjoined = tagged.find((relation) => !joined.includes(relation));
    if (unjoined !== undefined) {
      throw this.queryRefusal({
        message:
          'Cannot filter or sort on relation "%s" of %s without joining it. ' +
          'Add it to join.',
        messageParams: [unjoined, this.entityKey],
        httpStatus: HttpStatus.BAD_REQUEST,
        fault: 'client',
      });
    }

    for (const relation of this.metadata.relations ?? []) {
      const targetColumns = new Set(
        relation.targetColumns.map((column) => column.name),
      );
      const unknownRelated = [
        ...new Set(
          [...leaves, ...order]
            .filter((key) => key.relation === relation.name)
            .map((key) => key.field)
            .filter((field) => !targetColumns.has(field)),
        ),
      ];
      if (unknownRelated.length > 0) {
        throw new UnknownColumnException(this.entityKey, unknownRelated, {
          message:
            'Cannot read %s.%s — not a column of %s: %s. ' +
            'Filter and sort on its own columns',
          messageParams: [
            this.entityKey,
            relation.name,
            this._binding?.relatedKeys?.get(relation.name) ??
              'the related entity',
            unknownRelated.join(', '),
          ],
          ...this.entityNamed,
        });
      }
    }

    this.assertFederatedReadable(options, joined, operation);

    const toMany = order.find(
      (key) =>
        key.relation !== undefined &&
        this.metadata.relations?.find(({ name }) => name === key.relation)
          ?.cardinality === 'many',
    );
    if (toMany?.relation !== undefined) {
      throw this.queryRefusal({
        message:
          'Cannot sort %s by "%s.%s": each row holds many %s, so there is ' +
          'no one value to sort it by. Sort by a to-one relation or an own ' +
          'column',
        messageParams: [
          this.entityKey,
          toMany.relation,
          toMany.field,
          toMany.relation,
        ],
        httpStatus: HttpStatus.BAD_REQUEST,
        fault: 'client',
      });
    }

    // Read untyped: the type admits only the two directions, a caller's
    // runtime value need not.
    const direction = order.find((key) => {
      const { order: value }: PlainLiteralObject = key;
      return value !== SortOrder.ASC && value !== SortOrder.DESC;
    });
    if (direction !== undefined) {
      throw this.queryRefusal({
        message: 'Cannot sort %s on "%s": the direction must be ASC or DESC',
        messageParams: [this.entityKey, direction.field],
        httpStatus: HttpStatus.BAD_REQUEST,
        fault: 'client',
      });
    }

    // Refuses a filter too complex to translate here, whatever the driver.
    if (options.where) this.toDnf(options.where);
  }

  /**
   * Refuse what a federated relation cannot answer exactly. It is read from
   * its own repository, so the root's store cannot sort by it, and a filter on
   * it must stand on its own (see `splitFederatedWhere`). Attaching it needs
   * the root column it is read by, so a read that returns rows must select it.
   */
  private assertFederatedReadable(
    options: RepositoryFindOneOptions<Entity>,
    joined: string[],
    operation: RowScopeQueryOperation,
  ): void {
    const federated = this.federatedRelations;
    if (federated.size === 0) return;

    const sorted = (options.order ?? [])
      .map((key) => key.relation)
      .find((relation) => relation !== undefined && federated.has(relation));
    if (sorted !== undefined) {
      throw new FederationException({
        message:
          'Cannot sort %s by federated relation "%s": it is read from its ' +
          'own repository. Sort by a column of %s',
        messageParams: [this.metadata.name, sorted, this.metadata.name],
        httpStatus: HttpStatus.BAD_REQUEST,
        fault: 'client',
      });
    }

    const select =
      operation === RowScopeOperation.COUNT
        ? undefined
        : options.select?.map(String);
    const unselected = joined
      .map((name) => federated.get(name)?.relation)
      .find(
        (relation) => relation && select && !select.includes(relation.on.from),
      );
    if (unselected) {
      throw new FederationException({
        message:
          'Cannot join federated relation "%s" without selecting "%s", the ' +
          'column of %s it is read by',
        messageParams: [
          unselected.name,
          unselected.on.from,
          this.metadata.name,
        ],
        httpStatus: HttpStatus.BAD_REQUEST,
        fault: 'client',
      });
    }

    splitFederatedWhere(options.where, new Set(federated.keys()));
  }

  /**
   * The federated relations a read joins.
   */
  private federatedJoins(join: JoinClause[] = []): FederatedRelation[] {
    const federated = this.federatedRelations;
    return join
      .map((clause) => federated.get(clause.relation))
      .filter((relation) => relation !== undefined);
  }

  /**
   * `query` as the driver runs it: without federated joins, and with each
   * filter on a federated relation turned into a condition on this entity's
   * own column. The driver then pages, sorts and counts the whole read.
   *
   * The related repositories are read under the `ctx` the call arrived with,
   * for the reason `applyQueryScope` resolves the scope before hooks run: a
   * hook must not choose which principal is enforced (see `callerCtx`).
   */
  private async toDriverQuery<Options extends RepositoryFindOneOptions<Entity>>(
    query: Options,
    caller: FederatedCaller,
  ): Promise<Options> {
    const federation = this.requireBinding().federation;
    if (!federation || this.federatedJoins(query.join).length === 0) {
      return query;
    }

    const join = (query.join ?? []).filter(
      (clause) => !federation.relations.has(clause.relation),
    );
    const root: FederationRoot = {
      rows: (columns, where, take) =>
        this.doFind({
          select: this.metadata.columns
            .filter((column) => columns.includes(column.name))
            .map((column) => column.name),
          where,
          join: join.length ? join : undefined,
          withDeleted: query.withDeleted,
          ctx: query.ctx,
          take,
        }),
    };

    const where = await federation.reader.rootWhere(
      root,
      splitFederatedWhere(query.where, new Set(federation.relations.keys())),
      federation.relations,
      {
        ctx: () => this.callerCtx(caller),
        withDeleted: query.withDeleted,
        maxKeys: federation.maxKeys,
      },
    );

    return { ...query, where, join: join.length ? join : undefined };
  }

  /**
   * Attach the federated relations `query` joins to the rows its driver
   * returned, read under the `ctx` the call arrived with (see
   * `toDriverQuery`).
   */
  private async attachFederated(
    rows: (Entity | null)[],
    query: RepositoryFindOneOptions<Entity>,
    caller: FederatedCaller,
  ): Promise<void> {
    const federation = this.requireBinding().federation;
    const relations = this.federatedJoins(query.join);
    if (!federation || relations.length === 0) return;

    await federation.reader.hydrate(
      rows.filter((row) => row !== null),
      relations,
      splitFederatedWhere(query.where, new Set(federation.relations.keys())),
      {
        ctx: () => this.callerCtx(caller),
        withDeleted: query.withDeleted,
        maxKeys: federation.maxKeys,
      },
    );
  }

  /**
   * The `ctx` the call arrived with, refused when its row scope is no longer
   * the one resolved before hooks ran. Returning another `ctx` from a hook
   * never reaches here. Called before every related read, so this catches a
   * hook, this entity's or a related one's, redefining a mutable
   * `RowScopeCtx` on the caller's own `ctx`.
   */
  private callerCtx({
    ctx,
    scope,
  }: FederatedCaller): PlainLiteralObject | undefined {
    const now = this.resolveRowScopeContext(ctx);
    const unchanged =
      now === undefined || scope === undefined
        ? now === scope
        : Object.keys(now).length === Object.keys(scope).length &&
          Object.keys(now).every((key) => now[key] === scope[key]);

    if (!unchanged) {
      throw new FederationException({
        message:
          'A hook changed the row scope on the ctx of a read of %s, so its ' +
          'federated relations cannot be read under it. Define RowScopeCtx ' +
          'with { immutable: true }',
        messageParams: [this.metadata.name],
        fault: 'usage',
      });
    }
    return ctx;
  }

  /**
   * Throw when a row the driver returned is not what the call asked for. A row
   * holds each relation in `join`, holding that relation's own columns, and may
   * hold its own columns, only those in `select` when it names any; with
   * `allowEagerRelations`, also any other declared relation, holding its own
   * columns too. A joined relation that is absent or `undefined` is refused;
   * any other property whose value is `undefined` carries nothing and is not
   * counted.
   */
  private assertRows(
    rows: (Entity | null)[],
    join: JoinClause[] = [],
    select: readonly unknown[] = [],
  ): void {
    const columns = new Set(this.metadata.columns.map((column) => column.name));
    const selected = new Set(select.map(String));
    const relationColumns = new Map(
      (this.metadata.relations ?? []).map((relation) => [
        relation.name,
        new Set(relation.targetColumns.map((column) => column.name)),
      ]),
    );
    const joined = new Set(join.map((clause) => clause.relation));
    const unexpected = new Set<string>();
    const missing = new Set<string>();

    for (const row of rows) {
      if (!row) continue;
      const values: PlainLiteralObject = row;

      for (const name of joined) {
        if (values[name] === undefined) missing.add(name);
      }

      for (const key of Object.keys(values)) {
        const value: unknown = values[key];
        if (value === undefined) continue;
        if (columns.has(key)) {
          if (selected.size > 0 && !selected.has(key)) unexpected.add(key);
          continue;
        }

        const targetColumns = relationColumns.get(key);
        if (targetColumns && (joined.has(key) || this.allowsEagerRelations)) {
          for (const related of Array.isArray(value) ? value : [value]) {
            if (related === null) continue;
            if (!isObject(related)) {
              unexpected.add(key);
              continue;
            }
            const relatedValues: PlainLiteralObject = related;
            for (const field of Object.keys(relatedValues)) {
              if (
                relatedValues[field] !== undefined &&
                !targetColumns.has(field)
              ) {
                unexpected.add(`${key}.${field}`);
              }
            }
          }
          continue;
        }

        unexpected.add(key);
      }
    }

    if (missing.size > 0) {
      throw new RepositoryQueryException(this.entityKey, {
        message:
          'The driver returned %s rows without relations their read joins: %s',
        messageParams: [this.entityKey, [...missing].join(', ')],
        entityName: this.metadata.name,
      });
    }

    if (unexpected.size > 0) {
      throw new RepositoryQueryException(this.entityKey, {
        message: "Result for '%s' holds properties nothing asked for",
        messageParams: [this.entityKey],
        entityName: this.metadata.name,
        properties: [...unexpected],
      });
    }
  }

  /** `row`, once `assertRows` has checked it. */
  private checkedRow(row: Entity): Entity {
    this.assertRows([row]);
    return row;
  }

  /**
   * Throw when a batch write returned other than one row per input: every
   * row after it would be paired with the wrong input.
   */
  private assertRowCount(
    operation: string,
    rows: readonly unknown[],
    inputs: readonly unknown[],
  ): void {
    if (rows.length === inputs.length) return;

    throw new RepositoryQueryException(this.entityKey, {
      message: 'The driver returned %d rows for %d %s %s inputs',
      messageParams: [rows.length, inputs.length, this.entityKey, operation],
      entityName: this.metadata.name,
    });
  }

  /**
   * The driver's `row` with the related rows a cascade wrote, each already
   * checked by its own repository.
   */
  private withRelated(row: Entity, related: PlainLiteralObject): Entity {
    return Object.assign<Entity, PlainLiteralObject>(row, related);
  }

  /**
   * Every condition in a where clause, at any depth.
   */
  private whereConditions(clause: WhereClause): WhereCondition[] {
    if (isWhereCondition(clause)) return [clause];
    if (isWhereCompound(clause)) {
      return clause.conditions.flatMap((child) => this.whereConditions(child));
    }
    return [];
  }

  /**
   * Resolve the row scope overlay from the caller's context.
   *
   * Read at the public entry point, before hooks run, so what a resolver
   * enforces against cannot be influenced by anything downstream. An absent
   * overlay yields `undefined` and leaves the resolver to fail closed.
   */
  private resolveRowScopeContext(
    ctx?: PlainLiteralObject,
  ): PlainLiteralObject | undefined {
    if (!ctx) return undefined;

    const appCtx = AppContextHost.from(ctx);
    // A plain copy: the overlay's own values inherit from the context, so a
    // key the overlay lacks would otherwise read whatever the context holds.
    return appCtx.supports(RowScopeCtx)
      ? { ...appCtx.with(RowScopeCtx) }
      : undefined;
  }

  /**
   * Invoke the bound scope resolver for a write, and hand the driver what it
   * returns. A resolver refuses by throwing.
   *
   * `target` is the existing row the call is aimed at, where there is one:
   * the stored row `update`/`replace` were given, or the row an `upsert`'s
   * payload names after hooks.
   *
   * The row is pinned before this runs — see `toStoredRow` and, for
   * `update`/`replace`, `assertKeyUnchanged`.
   *
   * The delete/lifecycle operations act on the returned `value` rather than on
   * `target`, so that is the one to check. See `RowScopeWriteParams`.
   */
  private async applyWriteScope<Value extends PlainLiteralObject>(
    operation: RowScopeWriteOperation,
    value: Value,
    target: PlainLiteralObject | undefined,
    ctx: PlainLiteralObject | undefined,
  ): Promise<Value> {
    const rowScope = this.requireRowScope();
    if (!rowScope) return value;

    return rowScope.scopeWrite({
      operation,
      value,
      target,
      repository: this,
      ctx,
      scope: this.resolveRowScopeContext(ctx),
    });
  }

  /**
   * Batch form: the callback is invoked once per element, and a refusal of any
   * one element rejects the whole call. All-or-nothing is the only safe
   * default — a partially applied batch would leave the caller unable to tell
   * which rows were written without re-reading them.
   */
  private async applyWriteScopeMany<Value extends PlainLiteralObject>(
    operation: RowScopeWriteOperation,
    values: Value[],
    targets: (PlainLiteralObject | undefined)[],
    ctx: PlainLiteralObject | undefined,
  ): Promise<Value[]> {
    if (!this.requireRowScope()) return values;

    const scoped: Value[] = [];
    for (const [index, value] of values.entries()) {
      scoped.push(
        await this.applyWriteScope(operation, value, targets[index], ctx),
      );
    }

    return scoped;
  }

  // Query operations

  /**
   * A copy of a read's options for its hooks. The call was decided on the
   * caller's own object, which may carry a mark for a call the repository
   * makes itself; a hook is handed the copy, unmarked, so passing it to
   * any repository, this one included, is decided as its caller.
   */
  private hookOptions<Options extends PlainLiteralObject>(
    options: Options,
  ): Options {
    return { ...options };
  }

  async find(options: RepositoryFindOptions<Entity> = {}): Promise<Entity[]> {
    this.requireBinding();
    const call = await this.authorize(
      readActions(options.withDeleted),
      options,
    );
    const scope = this.resolveRowScopeContext(options.ctx);

    return this.permeator.find.permeate(
      this.hookOptions(options),
      async (scoped) => {
        const query = await this.applyQueryScope(
          RowScopeOperation.FIND,
          scoped,
          scope,
          call,
          options,
        );
        const joins = await this.authorizeJoins(query, options.ctx);
        const rows = await this.doFind(
          await this.toDriverQuery(query, { ctx: options.ctx, scope }),
        );
        await this.attachFederated(rows, query, { ctx: options.ctx, scope });
        this.assertRows(rows, query.join, query.select);
        this.toReadableJoins(rows, joins);
        return rows;
      },
      this.entityCtx(options.ctx),
    );
  }

  protected abstract doFind(
    options?: RepositoryFindOptions<Entity>,
  ): Promise<Entity[]>;

  async findOne(
    options: RepositoryFindOneOptions<Entity>,
  ): Promise<Entity | null> {
    this.requireBinding();
    const call = await this.authorize(
      readActions(options.withDeleted),
      options,
    );
    const scope = this.resolveRowScopeContext(options.ctx);

    return this.permeator.findOne.permeate(
      this.hookOptions(options),
      async (scoped) => {
        const query = await this.applyQueryScope(
          RowScopeOperation.FIND_ONE,
          scoped,
          scope,
          call,
          options,
        );
        const joins = await this.authorizeJoins(query, options.ctx);
        const row = await this.doFindOne(
          await this.toDriverQuery(query, { ctx: options.ctx, scope }),
        );
        await this.attachFederated([row], query, { ctx: options.ctx, scope });
        this.assertRows([row], query.join, query.select);
        this.toReadableJoins([row], joins);
        return row;
      },
      this.entityCtx(options.ctx),
    );
  }

  protected abstract doFindOne(
    options: RepositoryFindOneOptions<Entity>,
  ): Promise<Entity | null>;

  async count(options: RepositoryFindOptions<Entity> = {}): Promise<number> {
    this.requireBinding();
    const call = await this.authorize(
      readActions(options.withDeleted),
      options,
    );
    const scope = this.resolveRowScopeContext(options.ctx);

    return this.permeator.count.permeate(
      this.hookOptions(options),
      async (scoped) => {
        const query = await this.applyQueryScope(
          RowScopeOperation.COUNT,
          scoped,
          scope,
          call,
          options,
        );
        await this.authorizeJoins(query, options.ctx);
        const { where, join, withDeleted, ctx } = await this.toDriverQuery(
          query,
          { ctx: options.ctx, scope },
        );
        // Only these decide how many rows match. The rest shape or page the
        // rows, so the driver is never handed them to interpret.
        return this.doCount({ where, join, withDeleted, ctx });
      },
      this.entityCtx(options.ctx),
    );
  }

  protected abstract doCount(options?: RepositoryCountOptions): Promise<number>;

  /**
   * Find entities and return with total count.
   */
  async findAndCount(
    options: RepositoryFindOptions<Entity> = {},
  ): Promise<[Entity[], number]> {
    this.requireBinding();
    const call = await this.authorize(
      readActions(options.withDeleted),
      options,
    );
    const scope = this.resolveRowScopeContext(options.ctx);

    return this.permeator.findAndCount.permeate(
      this.hookOptions(options),
      async (scoped) => {
        const query = await this.applyQueryScope(
          RowScopeOperation.FIND_AND_COUNT,
          scoped,
          scope,
          call,
          options,
        );
        const joins = await this.authorizeJoins(query, options.ctx);
        const [rows, total] = await this.doFindAndCount(
          await this.toDriverQuery(query, { ctx: options.ctx, scope }),
        );
        await this.attachFederated(rows, query, { ctx: options.ctx, scope });
        this.assertRows(rows, query.join, query.select);
        this.toReadableJoins(rows, joins);
        return [rows, total];
      },
      this.entityCtx(options.ctx),
    );
  }

  protected abstract doFindAndCount(
    options?: RepositoryFindOptions<Entity>,
  ): Promise<[Entity[], number]>;

  // Create operations

  async create(
    entity: DeepPartial<Entity>,
    options?: RepositoryCreateOptions,
  ): Promise<Entity> {
    this.requireBinding();
    this.assertNotReadOnly('create', options?.ctx);
    const call = await this.authorize(
      [ActionEnum.CREATE],
      options,
      options?.action,
    );
    return this.permeator.create.permeate(
      entity,
      async (scoped) => {
        const { own, children } = this.cascade.peel(scoped);
        const values = this.toOwnColumns(own);
        this.assertNoDeleteDate([values]);
        this.assertWritable(call, [values]);
        await this.cascade.authorize(children, 'create', options?.ctx);
        const value = this.toOwnColumns(
          await this.applyWriteScope(
            RowScopeOperation.CREATE,
            values,
            undefined,
            options?.ctx,
          ),
        );
        this.assertNoDeleteDate([value]);
        await this.assertNotExisting(value, options?.ctx);
        const row = this.checkedRow(await this.doCreate(value, options));
        await this.activity?.record('create', [row], options?.ctx);
        const related = await this.cascade.create(row, children, options?.ctx);
        return this.withRelated(this.toReadableRow(call, row), related);
      },
      this.entityCtx(options?.ctx),
    );
  }

  protected abstract doCreate(
    entity: DeepPartial<Entity>,
    options?: RepositoryCreateOptions,
  ): Promise<Entity>;

  async createMany(
    entities: DeepPartial<Entity>[],
    options?: RepositoryCreateOptions,
  ): Promise<Entity[]> {
    this.requireBinding();
    this.assertNotReadOnly('createMany', options?.ctx);
    const call = await this.authorize(
      [ActionEnum.CREATE],
      options,
      options?.action,
    );
    return this.permeator.createMany.permeate(
      entities,
      async (scoped) => {
        const peeled = scoped.map((entity) => this.cascade.peel(entity));
        const owned = peeled.map(({ own }) => this.toOwnColumns(own));
        this.assertNoDeleteDate(owned);
        this.assertWritable(call, owned);
        for (const { children } of peeled) {
          await this.cascade.authorize(children, 'create', options?.ctx);
        }
        const values = (
          await this.applyWriteScopeMany(
            RowScopeOperation.CREATE_MANY,
            owned,
            [],
            options?.ctx,
          )
        ).map((entity) => this.toOwnColumns(entity));
        this.assertNoDeleteDate(values);
        this.assertDistinctNewKeys(values);
        for (const value of values) {
          await this.assertNotExisting(value, options?.ctx);
        }
        const rows = await this.doCreateMany(values, options);
        this.assertRows(rows);
        this.assertRowCount('createMany', rows, values);
        await this.activity?.record('create', rows, options?.ctx);
        const written: Entity[] = [];
        for (const [index, row] of rows.entries()) {
          const related = await this.cascade.create(
            row,
            peeled[index]?.children ?? new Map(),
            options?.ctx,
          );
          written.push(
            this.withRelated(this.toReadableRow(call, row), related),
          );
        }
        return written;
      },
      this.entityCtx(options?.ctx),
    );
  }

  protected abstract doCreateMany(
    entities: DeepPartial<Entity>[],
    options?: RepositoryCreateOptions,
  ): Promise<Entity[]>;

  // Update operations

  async update(
    entity: Entity,
    data: DeepPartial<Entity>,
    options?: RepositoryUpdateOptions,
  ): Promise<Entity> {
    this.requireBinding();
    this.assertNotReadOnly('update', options?.ctx);
    this.assertAppendable('update');
    const call = await this.authorize(
      [ActionEnum.UPDATE],
      options,
      options?.action,
    );
    const stored = this.toStoredRow(entity);
    this.assertNamesRow(stored, 'update');
    this.assertReadsHeld(call, stored, { version: true, deleteDate: true });
    const versionGuard = this.resolveVersionGuard(stored, options, 'guard');
    this.assertMutable(stored);
    return this.permeator.update.permeate(
      data,
      async (scoped) => {
        const { own, children } = this.cascade.peel(scoped);
        // Checked on the hooks' output and again on the resolver's, since
        // either could move the write to another row.
        const values = this.toOwnColumns(own);
        this.assertNoDeleteDate([values]);
        this.assertKeyUnchanged(stored, values);
        this.assertWritable(call, [values]);
        await this.cascade.authorize(children, 'merge', options?.ctx);
        const written = this.toOwnColumns(
          await this.applyWriteScope(
            RowScopeOperation.UPDATE,
            values,
            stored,
            options?.ctx,
          ),
        );
        this.assertNoDeleteDate([written]);
        this.assertKeyUnchanged(stored, written);
        await this.assertStoredMutable(stored, options?.ctx);
        const row = this.checkedRow(
          await this.doUpdate(stored, written, { ...options, versionGuard }),
        );
        await this.activity?.record('update', [row], options?.ctx, written);
        const related = await this.cascade.sync(
          row,
          children,
          'merge',
          options?.ctx,
        );
        return this.withRelated(this.toReadableRow(call, row), related);
      },
      this.entityCtx(options?.ctx),
    );
  }

  protected abstract doUpdate(
    entity: Entity,
    data: DeepPartial<Entity>,
    options?: RepositoryUpdateOptions & RepositoryVersionGuardOptions<Entity>,
  ): Promise<Entity>;

  async upsert(
    entity: DeepPartial<Entity>,
    options?: RepositoryUpsertOptions,
  ): Promise<Entity> {
    this.requireBinding();
    this.assertNotReadOnly('upsert', options?.ctx);
    this.assertAppendable('upsert');
    // Either, depending on what is stored: deciding both keeps the answer
    // from revealing which.
    const call = await this.authorize(
      [ActionEnum.CREATE, ActionEnum.UPDATE],
      options,
      options?.action,
    );
    return this.permeator.upsert.permeate(
      entity,
      async (scoped) => {
        const { own, children } = this.cascade.peel(scoped);
        const reduced = this.toOwnColumns(own);
        this.assertNoDeleteDate([reduced]);
        this.assertWritable(call, [reduced]);
        await this.cascade.authorize(children, 'replace', options?.ctx);
        // After hooks, so the row found is the row the payload now names.
        const stored = await this.findByKey(reduced, options?.ctx);
        const written = this.toOwnColumns(
          await this.applyWriteScope(
            RowScopeOperation.UPSERT,
            reduced,
            stored,
            options?.ctx,
          ),
        );
        this.assertNoDeleteDate([written]);
        // After row scope, so a soft-deleted row in another scope is not found
        // rather than reported as soft-deleted.
        if (stored) this.assertMutable(stored);
        this.assertKeyUnchanged(reduced, written);
        const row = this.checkedRow(await this.doUpsert(written, options));
        await this.activity?.record('upsert', [row], options?.ctx, written);
        const related = await this.cascade.sync(
          row,
          children,
          'replace',
          options?.ctx,
        );
        return this.withRelated(this.toReadableRow(call, row), related);
      },
      this.entityCtx(options?.ctx),
    );
  }

  protected abstract doUpsert(
    entity: DeepPartial<Entity>,
    options?: RepositoryUpsertOptions,
  ): Promise<Entity>;

  async replace(
    entity: Entity,
    data: DeepPartial<Entity>,
    options?: RepositoryUpdateOptions,
  ): Promise<Entity> {
    this.requireBinding();
    this.assertNotReadOnly('replace', options?.ctx);
    this.assertAppendable('replace');
    const call = await this.authorize(
      [ActionEnum.UPDATE],
      options,
      options?.action,
    );
    this.assertReplaceable(call);
    const stored = this.toStoredRow(entity);
    this.assertNamesRow(stored, 'replace');
    this.assertReadsHeld(call, stored, { version: true, deleteDate: true });
    const versionGuard = this.resolveVersionGuard(stored, options, 'guard');
    this.assertMutable(stored);
    return this.permeator.replace.permeate(
      data,
      async (scoped) => {
        const { own, children } = this.cascade.peel(scoped);
        const values = this.toOwnColumns(own);
        this.assertNoDeleteDate([values]);
        this.assertKeyUnchanged(stored, values);
        await this.cascade.authorize(children, 'replace', options?.ctx);
        const written = this.toOwnColumns(
          await this.applyWriteScope(
            RowScopeOperation.REPLACE,
            values,
            stored,
            options?.ctx,
          ),
        );
        this.assertNoDeleteDate([written]);
        this.assertKeyUnchanged(stored, written);
        await this.assertStoredMutable(stored, options?.ctx);
        const row = this.checkedRow(
          await this.doReplace(stored, written, { ...options, versionGuard }),
        );
        await this.activity?.record('replace', [row], options?.ctx);
        const related = await this.cascade.sync(
          row,
          children,
          'replace',
          options?.ctx,
        );
        return this.withRelated(this.toReadableRow(call, row), related);
      },
      this.entityCtx(options?.ctx),
    );
  }

  protected abstract doReplace(
    entity: Entity,
    data: DeepPartial<Entity>,
    options?: RepositoryUpdateOptions & RepositoryVersionGuardOptions<Entity>,
  ): Promise<Entity>;

  // Delete operations

  async delete(
    entity: Entity,
    options?: RepositoryDeleteOneOptions,
  ): Promise<Entity> {
    this.requireBinding();
    this.assertNotReadOnly('delete', options?.ctx);
    this.assertAppendable('delete');
    const call = await this.authorize(
      [ActionEnum.DELETE],
      options,
      options?.action,
    );
    this.assertReadsHeld(call, entity, {
      version: options?.expectedVersion !== undefined,
      deleteDate: false,
    });
    await this.authorizeCascadeRemoval('delete', options?.ctx);
    const versionGuard = this.resolveVersionGuard(entity, options, 'skip');
    const named = this.namedKey(entity);
    return this.permeator.delete.permeate(
      entity,
      async (scoped) => {
        const stored = this.toStoredRow(scoped);
        const value = this.toStoredRow(
          await this.applyWriteScope(
            RowScopeOperation.DELETE,
            stored,
            stored,
            options?.ctx,
          ),
        );
        this.assertKeyUnchanged(named, value);
        this.assertNamesRow(value, 'delete');
        await this.cascade.remove([value], 'delete', options?.ctx);
        const row = this.checkedRow(
          await this.doDelete(value, { ...options, versionGuard }),
        );
        await this.activity?.record('delete', [value], options?.ctx);
        return this.toReadableRow(call, row);
      },
      this.entityCtx(options?.ctx),
    );
  }

  protected abstract doDelete(
    entity: Entity,
    options?: RepositoryDeleteOneOptions &
      RepositoryVersionGuardOptions<Entity>,
  ): Promise<Entity>;

  async deleteMany(
    entities: Entity[],
    options?: RepositoryDeleteOptions,
  ): Promise<Entity[]> {
    this.requireBinding();
    this.assertNotReadOnly('deleteMany', options?.ctx);
    this.assertAppendable('deleteMany');
    const call = await this.authorize(
      [ActionEnum.DELETE],
      options,
      options?.action,
    );
    await this.authorizeCascadeRemoval('delete', options?.ctx);
    const named = entities.map((entity) => this.namedKey(entity));
    return this.permeator.deleteMany.permeate(
      entities,
      async (scoped) => {
        const stored = scoped.map((entity) => this.toStoredRow(entity));
        // Against the count taken before hooks: each row's key is checked
        // by index below, so an added or dropped row would shift them.
        this.assertSameRowCount(named, stored);
        const values = (
          await this.applyWriteScopeMany(
            RowScopeOperation.DELETE_MANY,
            stored,
            stored,
            options?.ctx,
          )
        ).map((entity) => this.toStoredRow(entity));
        values.forEach((value, index) => {
          this.assertKeyUnchanged(named[index] ?? {}, value);
          this.assertNamesRow(value, 'deleteMany');
        });
        if (this.cascadeRelations.size > 0) {
          await this.assertAllStored(values, options?.ctx);
        }
        // Every row's related rows at once, so a refusal for one row leaves
        // every other row's related rows as they were.
        await this.cascade.remove(values, 'delete', options?.ctx);
        const rows = await this.doDeleteMany(values, options);
        this.assertRows(rows);
        this.assertRowCount('deleteMany', rows, values);
        await this.activity?.record('delete', values, options?.ctx);
        return rows.map((row) => this.toReadableRow(call, row));
      },
      this.entityCtx(options?.ctx),
    );
  }

  protected abstract doDeleteMany(
    entities: Entity[],
    options?: RepositoryDeleteOptions,
  ): Promise<Entity[]>;

  async softDelete(
    entity: Entity,
    options?: RepositoryDeleteOneOptions,
  ): Promise<Entity> {
    this.requireBinding();
    this.assertNotReadOnly('softDelete', options?.ctx);
    this.assertAppendable('softDelete');
    const deleteDateColumn = this.requireDeleteDateColumn('softDelete');
    // Ahead of the no-op for a row already deleted, so that answer is given
    // only to a caller allowed to soft delete.
    const call = await this.authorize(
      [ActionEnum.SOFT_DELETE],
      options,
      options?.action,
    );
    this.assertReadsHeld(call, entity, {
      version: options?.expectedVersion !== undefined,
      deleteDate: true,
    });
    await this.authorizeCascadeRemoval('softDelete', options?.ctx);
    // Resolved (and, on a mismatch, thrown) ahead of the idempotent no-op
    // below, so a stale precondition against a row someone else already
    // deleted conflicts instead of quietly succeeding.
    const versionGuard = this.resolveVersionGuard(entity, options, 'skip');
    this.assertHoldsDeleteDate(entity, deleteDateColumn);

    // Decided from the stored row, read by key with soft-deleted rows
    // included, not from the caller's copy: a copy read while the row was
    // deleted still shows it deleted after a restore. The read is the
    // repository's own, like the create guard's, and decides nothing on its
    // own.
    const where = this.keyClause(entity);
    const storedRow = where
      ? await this.doFindOne({ where, withDeleted: true, ctx: options?.ctx })
      : null;
    if (storedRow && this.isSoftDeleted(storedRow, deleteDateColumn)) {
      // The no-op below returns without reaching the permeator, so scope is
      // consulted here or not at all — and "already deleted" must not become a
      // way to soft-delete a row the caller was never allowed to touch. The
      // returned value is discarded rather than returned: nothing is written,
      // so only the resolver's refusal is meaningful.
      const stored = this.toStoredRow(entity);
      await this.applyWriteScope(
        RowScopeOperation.SOFT_DELETE,
        stored,
        stored,
        options?.ctx,
      );
      // A guarded soft delete from a read the stored row has moved past
      // conflicts, as the write would have, instead of quietly succeeding.
      // Checked after the resolver, so a conflict never reveals a row it
      // refuses.
      if (
        versionGuard &&
        storedRow[versionGuard.column] !== versionGuard.value
      ) {
        throw new OptimisticLockException(this.entityKey, this.entityNamed);
      }

      // Idempotent rather than rejected: a retried delete must not fail.
      return entity;
    }

    const named = this.namedKey(entity);
    return this.permeator.softDelete.permeate(
      entity,
      async (scoped) => {
        const stored = this.toStoredRow(scoped);
        const value = this.toStoredRow(
          await this.applyWriteScope(
            RowScopeOperation.SOFT_DELETE,
            stored,
            stored,
            options?.ctx,
          ),
        );
        this.assertKeyUnchanged(named, value);
        this.assertNamesRow(value, 'softDelete');
        await this.cascade.remove([value], 'softDelete', options?.ctx);
        const row = this.checkedRow(
          await this.doSoftDelete(value, { ...options, versionGuard }),
        );
        await this.activity?.record('softDelete', [row], options?.ctx);
        return this.toReadableRow(call, row);
      },
      this.entityCtx(options?.ctx),
    );
  }

  protected abstract doSoftDelete(
    entity: Entity,
    options?: RepositoryDeleteOneOptions &
      RepositoryVersionGuardOptions<Entity>,
  ): Promise<Entity>;

  async restore(
    entity: Entity,
    options?: RepositoryRestoreOptions,
  ): Promise<Entity> {
    this.requireBinding();
    this.assertNotReadOnly('restore', options?.ctx);
    this.assertAppendable('restore');
    const deleteDateColumn = this.requireDeleteDateColumn('restore');
    // Ahead of the no-op for a row that is not deleted, so that answer is
    // given only to a caller allowed to restore.
    const call = await this.authorize(
      [ActionEnum.RESTORE],
      options,
      options?.action,
    );
    this.assertReadsHeld(call, entity, {
      version: options?.expectedVersion !== undefined,
      deleteDate: false,
    });
    await this.authorizeCascadeRemoval('restore', options?.ctx);
    const versionGuard = this.resolveVersionGuard(entity, options, 'skip');

    // Decided from the stored row, read by key with soft-deleted rows
    // included, not from the caller's copy: a copy read before the row was
    // deleted still shows it live. The read is the repository's own, like
    // the create guard's, and decides nothing on its own.
    const where = this.keyClause(entity);
    const storedRow = where
      ? await this.doFindOne({ where, withDeleted: true, ctx: options?.ctx })
      : null;
    if (storedRow && !this.isSoftDeleted(storedRow, deleteDateColumn)) {
      // The no-op below returns without reaching the permeator, so scope is
      // consulted here or not at all: "not deleted" must not become a way to
      // learn about a row the caller was never allowed to touch. The
      // resolver's value is discarded; nothing is written.
      const stored = this.toStoredRow(entity);
      await this.applyWriteScope(
        RowScopeOperation.RESTORE,
        stored,
        stored,
        options?.ctx,
      );
      // A guarded restore from a read the stored row has moved past
      // conflicts, as the write would have, instead of quietly succeeding.
      // Checked after the resolver, so a conflict never reveals a row it
      // refuses.
      if (
        versionGuard &&
        storedRow[versionGuard.column] !== versionGuard.value
      ) {
        throw new OptimisticLockException(this.entityKey, this.entityNamed);
      }

      // Nothing to restore: nothing is written, recorded or cascaded.
      return entity;
    }

    const named = this.namedKey(entity);
    return this.permeator.restore.permeate(
      entity,
      async (scoped) => {
        const stored = this.toStoredRow(scoped);
        const value = this.toStoredRow(
          await this.applyWriteScope(
            RowScopeOperation.RESTORE,
            stored,
            stored,
            options?.ctx,
          ),
        );
        this.assertKeyUnchanged(named, value);
        this.assertNamesRow(value, 'restore');
        await this.cascade.remove([value], 'restore', options?.ctx);
        const row = this.checkedRow(
          await this.doRestore(value, { ...options, versionGuard }),
        );
        await this.activity?.record('restore', [row], options?.ctx);
        return this.toReadableRow(call, row);
      },
      this.entityCtx(options?.ctx),
    );
  }

  protected abstract doRestore(
    entity: Entity,
    options?: RepositoryRestoreOptions & RepositoryVersionGuardOptions<Entity>,
  ): Promise<Entity>;

  // Utility methods

  /**
   * The primary key column, if the entity has one. The repository refuses at
   * startup an entity that reports more than one.
   */
  protected getPrimaryColumn(): (keyof Entity & string) | undefined {
    return this.metadata.columns.find((col) => col.isPrimary)?.name;
  }

  /**
   * Get the optimistic-locking version column name from metadata, if any.
   */
  protected getVersionColumn(): (keyof Entity & string) | undefined {
    return this.metadata.columns.find((col) => col.isVersion)?.name;
  }

  /**
   * Get the soft-remove date column name from metadata, if any.
   *
   * Public so the startup checks, which run outside the adapter, can see
   * whether soft delete is possible for an entity.
   */
  getDeleteDateColumn(): (keyof Entity & string) | undefined {
    return this.metadata.columns.find((col) => col.isRemoveDate)?.name;
  }

  /**
   * The soft-remove date column, or a refusal: soft delete and restore are
   * meaningless on an entity without one.
   */
  private requireDeleteDateColumn(operation: string): keyof Entity & string {
    const column = this.getDeleteDateColumn();
    if (column) return column;

    throw this.writeRefusal({
      message: 'Cannot %s %s: the entity has no soft-delete column',
      messageParams: [operation, this.entityKey],
      fault: 'usage',
    });
  }

  /**
   * A write naming a stored row identifies it by its primary key, so the row
   * handed to the adapter must hold one: without it, which row is written
   * would be up to the adapter.
   */
  private assertNamesRow(entity: PlainLiteralObject, operation: string): void {
    const primaryColumn = this.getPrimaryColumn();
    if (primaryColumn === undefined || entity[primaryColumn] != null) return;

    throw this.writeRefusal({
      message:
        'Cannot %s "%s": the row passed holds no "%s". ' +
        'Pass the row as read, with its primary key',
      messageParams: [operation, this.entityKey, primaryColumn],
      fault: 'usage',
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Soft-deleted immutability
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Whether a row is soft-deleted is read from the row passed, so it must
   * hold the column: without it a soft-deleted row would pass as live.
   */
  private assertHoldsDeleteDate(
    entity: PlainLiteralObject,
    deleteDateColumn: keyof Entity & string,
  ): void {
    if (!(deleteDateColumn in entity)) {
      throw this.writeRefusal({
        message:
          'Cannot write "%s": the row passed holds no "%s". ' +
          'Pass the row as read, with its delete date',
        messageParams: [this.entityKey, deleteDateColumn],
        fault: 'usage',
      });
    }
  }

  private isSoftDeleted(
    entity: PlainLiteralObject,
    deleteDateColumn: keyof Entity & string,
  ): boolean {
    return entity[deleteDateColumn] != null;
  }

  /**
   * Throw `AppendOnlyViolationException` if this entity is declared
   * append-only.
   *
   * Called first in every operation that targets a stored row, ahead of the
   * version guard and ahead of any early return. Ordering matters: were it to
   * run after `resolveVersionGuard`, a stale version would surface as an
   * `OptimisticLockException` and the caller would retry a write that can
   * never succeed; were it to run after `softDelete`'s missing-column return,
   * the refusal would depend on whether the entity happened to have a delete
   * date column.
   *
   * **Scope of this guarantee.** It covers the repository's own entry points.
   * It does not cover the ORM's own repository used directly, or a database
   * foreign key action, neither of which passes through one. Another entity's
   * write cannot reach this table: `toOwnColumns` keeps every write to its own
   * entity's table.
   */
  private assertAppendable(operation: string): void {
    if (isAppendOnly(this.writePolicyDeclaration)) {
      throw new AppendOnlyViolationException(
        this.entityKey,
        operation,
        this.entityNamed,
      );
    }
  }

  /**
   * Throw `SoftDeletedImmutableException` if `entity` is currently
   * soft-deleted. `restore()` is the only way back.
   *
   * A soft-deleted row is immutable everywhere except through `restore()`.
   * Enforced here — once, for every driver — rather than per-implementation,
   * so no driver can forget or diverge from the invariant. See #471.
   */
  private assertMutable(entity: Entity): void {
    const deleteDateColumn = this.getDeleteDateColumn();
    if (!deleteDateColumn) return;

    this.assertHoldsDeleteDate(entity, deleteDateColumn);

    if (this.isSoftDeleted(entity, deleteDateColumn)) {
      throw new SoftDeletedImmutableException(this.entityKey, this.entityNamed);
    }
  }

  /**
   * Throw `SoftDeletedImmutableException` if the stored row `row` names is
   * soft-deleted, whatever the row passed says: it may have been read before
   * the stored one was soft deleted.
   *
   * Reads via `doFindOne` by key alone, soft-deleted rows included, bypassing
   * hooks and row scope; called after the row-scope resolver, so a row in
   * another scope is refused there rather than reported here. Atomic with the
   * write only as the caller's transaction makes it.
   */
  private async assertStoredMutable(
    row: Entity,
    ctx?: PlainLiteralObject,
  ): Promise<void> {
    if (!this.getDeleteDateColumn()) return;

    const where = this.keyClause(row);
    if (!where) return;

    const current = await this.doFindOne({ where, withDeleted: true, ctx });
    if (current) this.assertMutable(current);
  }

  /**
   * Refuse a create whose key names a stored row, whatever the adapter's
   * write primitive does with a key that names a row. The check and the write
   * are atomic only as the caller's transaction makes them.
   *
   * Reads via `doFindOne`, bypassing hooks and row scope: the question is
   * whether the key is taken, not whether the caller may see the row. A key is
   * only checkable when the primary key is present. `withDeleted` because
   * a soft-deleted row still occupies its key. See "At Repeatable Read or
   * Stronger, a Create Naming a Stored Row Is Refused" in the README.
   */
  private async assertNotExisting(
    entity: DeepPartial<Entity>,
    ctx?: PlainLiteralObject,
  ): Promise<void> {
    const where = this.keyClause(entity);
    if (!where) return;

    const existing = await this.doFindOne({ where, withDeleted: true, ctx });

    if (existing) {
      // The default message points at `upsert`, which append-only refuses.
      throw new EntityAlreadyExistsException(
        this.entityKey,
        isAppendOnly(this.writePolicyDeclaration)
          ? {
              message:
                'Cannot create %s: a record with that primary key already ' +
                'exists — append-only records are never overwritten. Give a ' +
                'new record an id the application generates, never one from ' +
                'the request',
              ...this.entityNamed,
            }
          : this.entityNamed,
      );
    }
  }

  /**
   * Refuse a `createMany` whose values name one primary key more than once.
   * Each value is checked against stored rows only, so two values naming the
   * same new key would both pass, and what the adapter then does with the
   * second is its own choice.
   */
  private assertDistinctNewKeys(values: DeepPartial<Entity>[]): void {
    const primaryColumn = this.getPrimaryColumn();
    if (primaryColumn === undefined) return;

    // A value with no key reads nothing in the create guard (`keyClause`),
    // so it names no key here either.
    const keys = values
      .filter((value) => isObject(value))
      .map((value): unknown => {
        const row: PlainLiteralObject = value;
        return row[primaryColumn];
      })
      .filter((key) => key !== undefined);
    if (this.distinctKeys(keys).length === keys.length) return;

    throw new EntityAlreadyExistsException(this.entityKey, {
      message:
        'Cannot create %s: two of the records given name the same primary key',
      ...this.entityNamed,
    });
  }

  /**
   * Refuse a `deleteMany` naming a row that is no longer stored before its
   * cascade runs: the cascade removes each row's related rows first, so a
   * refusal from the driver would come after the others' were gone. Reads
   * through `doFind`, bypassing hooks and row scope, like the create guard;
   * the write scope has already checked the rows.
   */
  private async assertAllStored(
    rows: Entity[],
    ctx?: PlainLiteralObject,
  ): Promise<void> {
    const primaryColumn = this.getPrimaryColumn();
    if (primaryColumn === undefined) return;

    const keys = this.distinctKeys(rows.map((row) => row[primaryColumn]));
    const stored = await this.doFind({
      where: Where.in(primaryColumn, keys),
      withDeleted: true,
      ctx,
    });
    if (stored.length < keys.length) {
      throw new EntityNotFoundException(
        this.entityKey,
        'deleteMany',
        this.entityNamed,
      );
    }
  }

  /**
   * An equality clause on the primary key, read as given, or `undefined` when
   * the key is absent — nothing to identify a row with.
   */
  private keyClause(entity: DeepPartial<Entity>): WhereClause | undefined {
    const primaryColumn = this.getPrimaryColumn();
    if (primaryColumn === undefined || !isObject(entity)) return undefined;

    const values: PlainLiteralObject = entity;
    const value = values[primaryColumn];

    return value === undefined ? undefined : Where.eq(primaryColumn, value);
  }

  /**
   * The stored row an upsert names, found by primary key alone.
   *
   * Unscoped, so it tells "no such row" from "not yours": handed to the
   * resolver as `target` to check, never trusted. Only read when the entity is
   * scoped or soft-deletable, the two things that need it.
   */
  private async findByKey(
    entity: DeepPartial<Entity>,
    ctx?: PlainLiteralObject,
  ): Promise<Entity | undefined> {
    if (!this.requireRowScope() && !this.getDeleteDateColumn()) {
      return undefined;
    }

    const where = this.keyClause(entity);
    if (!where) return undefined;

    return (
      (await this.doFindOne({ where, withDeleted: true, ctx })) ?? undefined
    );
  }

  /**
   * `payload` checked to hold only this entity's own columns, so a write
   * reaches only this entity's table.
   *
   * A relation is refused, an owning one included: its foreign key column is
   * the one way to set it. A key column — primary or foreign — takes a plain
   * value only, since a driver may read an object there as the related row.
   * So every check reads the same key the driver writes. Any other property
   * that is not a column is refused too, since a driver may write other tables
   * from it, skipping their row scope, write policy and hooks.
   *
   * A property whose value is `undefined` carries nothing and is left off, so it
   * neither reaches the driver nor fails a check — an entity class compiled
   * with standard class fields defines every declared property that way. A
   * symbol-keyed property names no column and is left off too.
   *
   * Checks the payload of every write; see `toStoredRow` for the row a
   * write names.
   */
  private toOwnColumns<T extends DeepPartial<Entity>>(payload: T): T {
    if (!isObject(payload)) return payload;

    const owned = { ...payload };
    // A column is named by a string; a spread also copies symbol keys, which
    // no check below reads.
    for (const symbol of Object.getOwnPropertySymbols(owned)) {
      Reflect.deleteProperty(owned, symbol);
    }
    const values: PlainLiteralObject = owned;
    for (const key of Object.keys(values)) {
      if (values[key] === undefined) delete values[key];
    }

    const relations = this.metadata.relations ?? [];
    for (const relation of relations) {
      if (!(relation.name in values)) continue;

      throw new RelationWriteException(
        this.entityKey,
        relation.name,
        (relation.foreignKey ?? [])
          .map((column) => column.from)
          .filter((column) => column !== relation.name),
        this.entityNamed,
      );
    }

    const allowed = new Set<string>(
      this.metadata.columns.map((column) => column.name),
    );
    const primaryColumn = this.getPrimaryColumn();
    const keys = new Set<string>([
      ...(primaryColumn === undefined ? [] : [primaryColumn]),
      ...relations.flatMap(({ foreignKey = [] }) =>
        foreignKey.map(({ from }) => from),
      ),
    ]);

    const invalid = Object.keys(values).filter(
      (key) =>
        typeof values[key] === 'function' ||
        (keys.has(key) && !this.isKeyValue(values[key])),
    );
    if (invalid.length) {
      throw new InvalidColumnValueException(
        this.entityKey,
        invalid,
        this.entityNamed,
      );
    }

    const unknown = Object.keys(values).filter((key) => !allowed.has(key));
    if (unknown.length) {
      throw new UnknownColumnException(
        this.entityKey,
        unknown,
        this.entityNamed,
      );
    }

    return owned;
  }

  /**
   * The stored row named by `update`, `replace` and the delete family,
   * reduced to its own columns.
   *
   * It names a row rather than carrying data to write, so a relation or
   * other property on it — however the row was read — is left out rather
   * than refused; nothing on it reaches the driver but its columns. Its
   * values are then checked as a payload's are: a function anywhere, or an
   * object in a key column, would still decide what the driver writes.
   */
  private toStoredRow<T extends DeepPartial<Entity>>(row: T): T {
    if (!isObject(row)) return row;

    const columns = new Set<string>(
      this.metadata.columns.map((column) => column.name),
    );
    const stored = { ...row };
    const values: PlainLiteralObject = stored;
    for (const key of Object.keys(values)) {
      if (!columns.has(key)) delete values[key];
    }

    return this.toOwnColumns(stored);
  }

  /**
   * Whether `value` can be written to a key column: a scalar, a date, binary,
   * `null` or `undefined` — anything but an object a driver could read as a
   * related row.
   */
  private isKeyValue(value: unknown): boolean {
    return (
      value === null ||
      typeof value !== 'object' ||
      value instanceof Date ||
      value instanceof Uint8Array
    );
  }

  /**
   * `keys` without repeats, compared as `sameKey` compares them: what a
   * driver checks a `deleteMany` against, which may name a row twice.
   */
  protected distinctKeys(keys: unknown[]): unknown[] {
    return keys.filter(
      (key, index) =>
        keys.findIndex((other) => this.sameKey(other, key)) === index,
    );
  }

  /**
   * Whether two key values are the same: identical, dates of the same time,
   * or binary keys with the same bytes.
   */
  private sameKey(current: unknown, key: unknown): boolean {
    if (current === key) return true;
    if (current instanceof Date && key instanceof Date) {
      return current.getTime() === key.getTime();
    }
    return (
      current instanceof Uint8Array &&
      key instanceof Uint8Array &&
      current.length === key.length &&
      current.every((byte, index) => byte === key[index])
    );
  }

  /**
   * Refuse a write whose values would name a different row than `target`.
   *
   * `update` and `replace` name the row to write in their entity argument;
   * their data carries field values, not a target. A primary key arriving
   * through the data decides the row instead — the write lands on a row the
   * caller never named. For `upsert`, `target` is the payload whose key the
   * row scope resolver checked, so its output cannot move the write either;
   * for the delete family, it is the key the caller named, copied before
   * hooks ran, so neither hooks nor the resolver can move the write.
   *
   * Both arguments are already checked to hold only their own columns.
   */
  private assertKeyUnchanged(
    target: PlainLiteralObject,
    values: PlainLiteralObject,
  ): void {
    const primaryColumn = this.getPrimaryColumn();
    if (primaryColumn === undefined) return;

    if (
      primaryColumn in values &&
      !this.sameKey(values[primaryColumn], target[primaryColumn])
    ) {
      throw new PrimaryKeyImmutableException(
        this.entityKey,
        [primaryColumn],
        this.entityNamed,
      );
    }
  }

  /**
   * The primary key of the row a delete-family call names, copied before its
   * hooks run.
   *
   * Hooks receive the caller's row itself, so one can change its key in
   * place; the copy keeps the key as the caller named it. A date or binary
   * key is copied too, since either can be changed in place as well.
   */
  private namedKey(row: PlainLiteralObject): PlainLiteralObject {
    const primaryColumn = this.getPrimaryColumn();
    if (primaryColumn === undefined || !isObject(row)) return {};

    const key: unknown = row[primaryColumn];
    if (key instanceof Date) {
      return { [primaryColumn]: new Date(key.getTime()) };
    }
    if (key instanceof Uint8Array) {
      return { [primaryColumn]: new Uint8Array(key) };
    }
    return { [primaryColumn]: key };
  }

  /**
   * Refuse a batch whose hooks handed on more or fewer rows than the caller
   * named: an added row would be written too, a dropped one left out.
   */
  private assertSameRowCount(
    named: readonly PlainLiteralObject[],
    handed: readonly PlainLiteralObject[],
  ): void {
    if (handed.length !== named.length) {
      throw this.writeRefusal({
        message: 'Cannot write "%s": its hooks changed how many rows it names',
        messageParams: [this.entityKey],
        fault: 'usage',
      });
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Expected version (cross-request optimistic locking)
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Throw `OptimisticLockException` if `entity`'s current version doesn't
   * match `expectedVersion` — the version the caller last read. Closes the
   * gap the in-request compare-and-swap can't: two requests that each
   * re-read before writing both pass it, since each compares against its
   * own fresh value. See #472.
   */
  private assertExpectedVersion(
    entity: Entity,
    options?: { expectedVersion?: number },
  ): void {
    const { expectedVersion } = options ?? {};
    if (expectedVersion === undefined) return;

    const versionColumn = this.getVersionColumn();

    if (!versionColumn) {
      throw this.writeRefusal({
        message:
          'Cannot enforce an expected version on "%s": the entity has no ' +
          'version column',
        messageParams: [this.entityKey],
        fault: 'usage',
      });
    }

    // Numeric compare: a bigint version column hydrates as a string.
    if (Number(entity[versionColumn]) !== expectedVersion) {
      throw new OptimisticLockException(this.entityKey, this.entityNamed);
    }
  }

  /**
   * Resolve the descriptor a driver needs to compare-and-swap on the
   * version column — the driver executes it, it never decides whether one
   * applies. `update`/`replace` pass `'guard'`: a versioned entity is
   * guarded whether or not the caller stated a version. The delete paths
   * pass `'skip'`: guarded only when the caller states a version.
   */
  private resolveVersionGuard(
    entity: Entity,
    options: { expectedVersion?: number } | undefined,
    whenUnspecified: 'guard' | 'skip',
  ): RepositoryVersionGuardInterface<Entity> | undefined {
    const column = this.getVersionColumn();
    const guarded =
      options?.expectedVersion !== undefined || whenUnspecified === 'guard';

    if (column && guarded && entity[column] == null) {
      throw this.writeRefusal({
        message:
          'Cannot guard a write of "%s": the row passed holds no "%s". ' +
          'Pass the row as read, with its version',
        messageParams: [this.entityKey, column],
        fault: 'usage',
      });
    }

    this.assertExpectedVersion(entity, options);

    if (!column || !guarded) return undefined;

    // Safe uniformly: assertExpectedVersion has already proved this equals
    // expectedVersion whenever the caller supplied one.
    return { column, value: entity[column] };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Federation helpers
  // ═══════════════════════════════════════════════════════════════════════════

  // ═══════════════════════════════════════════════════════════════════════════
  // WhereClause AST helpers
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Flatten a WhereClause tree into Disjunctive Normal Form:
   * an array of AND-branches, where each branch is a flat list
   * of WhereClause leaves. The outer array represents OR.
   *
   * Leaves are either WhereConditions or not(...) compounds
   * preserved for the driver to translate.
   *
   * `[]` is never returned — it would be ambiguous between "no constraint"
   * and "nothing matches," and a where-clause compiler resolving that
   * ambiguity fail-open is exactly how an unsatisfiable scope (an empty
   * `AND`/`OR`, or `Where.never()` itself) can silently evaporate into
   * "match everything." `[[NEVER]]` — a single branch containing exactly
   * one `WhereNever` leaf — is the sole encoding of FALSE; every other
   * result represents at least one satisfiable branch. Every case below is
   * responsible for preserving that invariant, not just the leaves.
   */
  protected toDnf(clause: WhereClause): WhereClause[][] {
    if (isWhereNever(clause)) {
      return [[clause]];
    }

    if (isWhereCondition(clause)) {
      return [[clause]];
    }

    if (!isWhereCompound(clause)) {
      throw new RepositoryInternalException(this.entityKey, {
        message:
          'Cannot read %s: the filter holds a clause it does not recognize',
        messageParams: [this.entityKey],
        ...this.entityNamed,
      });
    }

    // Switch on a local, not clause.operator directly — otherwise TS
    // narrows `clause` to `never` in `default:`, breaking the property read.
    const operator = clause.operator;
    switch (operator) {
      case WhereCompoundOperator.OR: {
        // OR's identity for zero conditions, and for every branch turning
        // out FALSE, is "none of them matched" — never "no constraint".
        if (clause.conditions.length === 0) return [[Where.never()]];
        const branches = clause.conditions
          .flatMap((c) => this.toDnf(c))
          .filter((branch) => !this.isNeverBranch(branch));
        this.assertDnfBranches(branches.length);
        return branches.length === 0 ? [[Where.never()]] : branches;
      }

      case WhereCompoundOperator.AND: {
        // Empty AND is a deliberate deviation from AND's logical identity
        // (true): this is a security-relevant AST, and unreachable through
        // the public builder API (`Where.and()` throws on empty args) — the
        // only way to construct one is a hand-built clause, where refusing
        // to match is the safe direction.
        if (clause.conditions.length === 0) return [[Where.never()]];
        const groups = clause.conditions.map((c) => this.toDnf(c));
        if (groups.some((g) => this.isNeverDnf(g))) return [[Where.never()]];
        if (groups.length === 1) return groups[0];
        return this.cartesianProduct(groups);
      }

      default: {
        // The operator is the caller's value: the context holds it, for
        // the logs; the message doesn't.
        const refusal = new RepositoryInternalException(this.entityKey, {
          message:
            'Cannot read %s: the filter holds a clause it does not recognize',
          messageParams: [this.entityKey],
          ...this.entityNamed,
        });
        refusal.context = { ...refusal.context, operator };
        throw refusal;
      }
    }
  }

  /**
   * A DNF branch is the canonical FALSE encoding iff it's the singleton
   * `[Where.never()]` — see `toDnf`'s invariant. A never leaf is never
   * merged into a longer branch (AND short-circuits to `[[NEVER]]` the
   * moment any sub-group is FALSE, before `cartesianProduct` ever runs).
   */
  private isNeverBranch(branch: WhereClause[]): boolean {
    return branch.length === 1 && isWhereNever(branch[0]);
  }

  private isNeverDnf(dnf: WhereClause[][]): boolean {
    return dnf.length === 1 && this.isNeverBranch(dnf[0]);
  }

  protected static readonly MAX_DNF_BRANCHES = 50;

  /**
   * Refuse a filter whose expansion has more branches than the limit, from
   * an OR as from an AND over ORs, so a row scope ANDed in never changes
   * the answer.
   */
  private assertDnfBranches(count: number): void {
    if (count > RepositoryAdapter.MAX_DNF_BRANCHES) {
      throw this.queryRefusal({
        message: 'Cannot read %s: the filter has more than %d branches',
        messageParams: [this.entityKey, RepositoryAdapter.MAX_DNF_BRANCHES],
        httpStatus: HttpStatus.BAD_REQUEST,
        fault: 'client',
      });
    }
  }

  /**
   * Compute cartesian product of AND-groups of OR-branches.
   * Distributes AND over OR at the AST level.
   *
   * e.g., `[[[a]], [[b], [c]]] => [[a, b], [a, c]]`
   */
  protected cartesianProduct(groups: WhereClause[][][]): WhereClause[][] {
    let result = groups[0];

    for (let i = 1; i < groups.length; i++) {
      const nextGroup = groups[i];
      const newResult: WhereClause[][] = [];
      for (const existing of result) {
        for (const next of nextGroup) {
          this.assertDnfBranches(newResult.length + 1);
          newResult.push([...existing, ...next]);
        }
      }
      result = newResult;
    }

    return result;
  }

  /**
   * Run repository hooks for a specific method key.
   *
   * @param methodKey - The hook method key (e.g., 'beforeFind', 'afterCreate')
   * @param payload - The payload to pass through hooks
   * @param ctx - The hook context
   * @param filter - Optional predicate over each method's metadata (e.g.
   *   `RepoHookStrategy.merge`/`.replace`), letting a single method key be
   *   split into disjoint execution passes
   * @returns The payload after processing by applicable hooks
   */
  protected async runHooks<T>(
    methodKey: HookMethodKeyType,
    payload: T,
    ctx: PlainLiteralObject | undefined,
    filter?: HookMethodFilter,
  ): Promise<T> {
    if (!this.hookResolver) {
      return payload;
    }

    return this.hookResolver.execute(
      RepoHook,
      methodKey,
      payload,
      this.applicableHooks(ctx),
      ctx,
      filter,
    );
  }

  /**
   * The hooks that apply to this call: those registered for this entity, plus
   * any the context carries from a `@UseHooks()` route.
   *
   * Registered hooks come first and win the dedupe, because they hold whatever
   * guarantee the entity was registered for. A context-carried hook may have
   * been declared on a route for a different entity entirely and reached here
   * by a forwarded `ctx`, so a duplicate is reported against the route rather
   * than the registration.
   */
  private applicableHooks(ctx: PlainLiteralObject | undefined): HookWithSpec[] {
    const registered = this._hooks;
    const carried = this.contextHooks(ctx);
    if (!carried.length) return registered;

    const registeredClasses = new Set(registered.map((config) => config.hook));
    const seen = new Set(registeredClasses);
    const merged = [...registered];

    for (const config of carried) {
      if (seen.has(config.hook)) {
        this.warnDuplicateHook(config.hook, registeredClasses.has(config.hook));
        continue;
      }
      seen.add(config.hook);
      merged.push(config);
    }

    return merged;
  }

  /**
   * Read the route-declared hooks off the context, if the overlay is there.
   */
  private contextHooks(ctx: PlainLiteralObject | undefined): HookWithSpec[] {
    if (!ctx) return [];

    const appCtx = AppContextHost.from(ctx);
    if (!appCtx.supports(HooksCtx)) return [];

    return appCtx.with(HooksCtx).hooks ?? [];
  }

  /**
   * Warn once per hook class per entity. The dedupe already made it run once;
   * this is so the redundant registration gets removed rather than lived with.
   */
  private warnDuplicateHook(hook: Type, alsoRegistered: boolean): void {
    if (this._warnedDuplicates.has(hook)) return;
    this._warnedDuplicates.add(hook);

    const hookName = hook.name;

    process.emitWarning(
      alsoRegistered
        ? `Hook "${hookName}" is registered for "${this.entityKey}" and also ` +
            'arrived on the context from a @UseHooks() route. It runs once. ' +
            'If that route exists only to reach this entity the @UseHooks() ' +
            'entry is redundant — but it may be covering other entities too.'
        : `Hook "${hookName}" reached "${this.entityKey}" twice on the same ` +
            'context. It runs once. Remove the duplicate @UseHooks() entry.',
      { code: 'REPOSITORY_HOOKS_DUPLICATE' },
    );
  }
}
