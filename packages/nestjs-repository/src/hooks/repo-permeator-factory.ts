import {
  Membrane,
  Permeator,
  type IPermeator,
  type PassthroughPermeateCallback,
  type PermeatorOptions,
} from '@tsyche/membrane';

import { type PlainLiteralObject } from '@nestjs/common';

import {
  type DeepPartial,
  type HookMethodFilter,
  type HookMethodKeyType,
  RuntimeException,
} from '@bitwild/nestjs-core';

import { RepositoryDatabaseException } from '../exceptions/repository-database.exception.js';
import { RepositoryQueryException } from '../exceptions/repository-query.exception.js';
import { type RepositoryDatabaseErrorInterface } from '../repository/interfaces/repository-database-error.interface.js';
import {
  type RepositoryFindOptions,
  type RepositoryFindOneOptions,
} from '../repository/interfaces/repository-options.interface.js';

import {
  RepoHookMethodKey as K,
  RepoHookStrategy,
} from './repository-hook.decorators.js';

export type RunHooksFn = <T>(
  methodKey: HookMethodKeyType,
  payload: T,
  ctx: PlainLiteralObject | undefined,
  filter?: HookMethodFilter,
) => Promise<T>;

export type DescribeDatabaseErrorFn = (
  error: unknown,
) => RepositoryDatabaseErrorInterface | undefined;

export type FailedFn = (
  error: unknown,
  ctx: PlainLiteralObject | undefined,
) => void;

type Ctx = PlainLiteralObject;
type HookCb = PassthroughPermeateCallback<Ctx>;

export type RepoPermeator<TIn, TOut, TResult = TOut> = IPermeator<
  TIn,
  TOut,
  TIn,
  unknown,
  PlainLiteralObject,
  TResult
>;

export class RepoPermeatorFactory<
  Entity extends PlainLiteralObject = PlainLiteralObject,
> {
  // Read operations: what a hook returns is used as it is
  readonly find: RepoPermeator<RepositoryFindOptions<Entity>, Entity[]>;
  readonly findOne: RepoPermeator<
    RepositoryFindOneOptions<Entity>,
    Entity,
    Entity | null
  >;
  readonly count: RepoPermeator<RepositoryFindOptions<Entity>, number>;
  readonly findAndCount: RepoPermeator<
    RepositoryFindOptions<Entity>,
    [Entity[], number]
  >;

  // Write operations: see the constructor for the before hooks; what an
  // after hook returns is the result
  readonly create: RepoPermeator<DeepPartial<Entity>, Entity>;
  readonly createMany: RepoPermeator<DeepPartial<Entity>[], Entity[]>;
  readonly update: RepoPermeator<DeepPartial<Entity>, Entity>;
  readonly upsert: RepoPermeator<DeepPartial<Entity>, Entity>;
  readonly replace: RepoPermeator<DeepPartial<Entity>, Entity>;

  // Delete/lifecycle operations
  readonly delete: RepoPermeator<Entity, Entity>;
  readonly deleteMany: RepoPermeator<Entity[], Entity[]>;
  readonly softDelete: RepoPermeator<Entity, Entity>;
  readonly restore: RepoPermeator<Entity, Entity>;

  constructor(
    runHooks: RunHooksFn,
    entityName: string,
    describeDatabaseError: DescribeDatabaseErrorFn = () => undefined,
    failed: FailedFn = () => undefined,
  ) {
    const cb =
      (key: HookMethodKeyType, filter?: HookMethodFilter): HookCb =>
      <T>(payload: T, ambient?: Ctx) =>
        runHooks(key, payload, ambient, filter);

    /** Runs the hooks on a list, which must hand on a list. */
    const runList = async <T>(
      key: HookMethodKeyType,
      rows: T[],
      ambient?: Ctx,
    ): Promise<T[]> => {
      const returned = await runHooks(key, rows, ambient);
      if (Array.isArray(returned)) return returned;
      throw new RepositoryQueryException(entityName, {
        message: 'A hook on the %s repository must return a list',
        messageParams: [entityName],
        fault: 'usage',
      });
    };

    /** The list a hook returns, as it is: rows it leaves out are left out. */
    const list = <T>(key: HookMethodKeyType) =>
      Membrane.objectReplace<T[], T[], Ctx>((rows, ambient) =>
        runList(key, rows, ambient),
      );

    /**
     * The rows a delete names, whatever its hooks return in their place. A
     * list of another length is handed on, for the repository to refuse.
     */
    const namedRows = (key: HookMethodKeyType) =>
      Membrane.objectReplace<Entity[], Entity[], Ctx>(async (rows, ambient) => {
        const { length } = rows;
        const returned = await runList(key, rows, ambient);
        return returned.length === length ? rows : returned;
      });

    /** The row an after hook returns, or the written row if it returns none. */
    const result = (key: HookMethodKeyType) =>
      Membrane.objectReplace<Entity, Entity, Ctx>(
        async (row, ambient) => (await runHooks(key, row, ambient)) ?? row,
      );

    const options: PermeatorOptions<Ctx> = {
      onError: (error: unknown, { ambient }): never => {
        failed(error, ambient);
        if (error instanceof RuntimeException) throw error;
        const database = describeDatabaseError(error);
        if (database) {
          throw new RepositoryDatabaseException(entityName, database, {
            originalError: error,
          });
        }
        throw new RepositoryQueryException(entityName, {
          originalError: error,
        });
      },
    };

    // Read
    this.find = Permeator.mutable(
      Membrane.sequence(
        Membrane.objectReplace<
          RepositoryFindOptions<Entity>,
          RepositoryFindOptions<Entity>,
          Ctx
        >(cb(K.BEFORE_READ)),
        Membrane.objectReplace<
          RepositoryFindOptions<Entity>,
          RepositoryFindOptions<Entity>,
          Ctx
        >(cb(K.BEFORE_FIND)),
      ),
      Membrane.sequence(list<Entity>(K.AFTER_FIND), list<Entity>(K.AFTER_READ)),
      options,
    );

    this.findOne = Permeator.mutable(
      Membrane.sequence(
        Membrane.objectReplace<
          RepositoryFindOneOptions<Entity>,
          RepositoryFindOneOptions<Entity>,
          Ctx
        >(cb(K.BEFORE_READ)),
        Membrane.objectReplace<
          RepositoryFindOneOptions<Entity>,
          RepositoryFindOneOptions<Entity>,
          Ctx
        >(cb(K.BEFORE_FIND_ONE)),
      ),
      // A miss reaches the hooks as null, as their types say.
      Membrane.sequence(
        Membrane.optional<Entity, Entity | null, Ctx>(cb(K.AFTER_FIND_ONE)),
        Membrane.optional<Entity, Entity | null, Ctx>(cb(K.AFTER_READ)),
      ),
      options,
    );

    this.count = Permeator.mutable(
      Membrane.sequence(
        Membrane.objectReplace<
          RepositoryFindOptions<Entity>,
          RepositoryFindOptions<Entity>,
          Ctx
        >(cb(K.BEFORE_READ)),
        Membrane.objectReplace<
          RepositoryFindOptions<Entity>,
          RepositoryFindOptions<Entity>,
          Ctx
        >(cb(K.BEFORE_COUNT)),
      ),
      Membrane.scalar<number, number, Ctx>(cb(K.AFTER_COUNT)),
      options,
    );

    this.findAndCount = Permeator.mutable(
      Membrane.sequence(
        Membrane.objectReplace<
          RepositoryFindOptions<Entity>,
          RepositoryFindOptions<Entity>,
          Ctx
        >(cb(K.BEFORE_READ)),
        Membrane.objectReplace<
          RepositoryFindOptions<Entity>,
          RepositoryFindOptions<Entity>,
          Ctx
        >(cb(K.BEFORE_FIND_AND_COUNT)),
      ),
      Membrane.objectReplace<[Entity[], number], [Entity[], number], Ctx>(
        cb(K.AFTER_FIND_AND_COUNT),
      ),
      options,
    );

    // Write: two passes per before key. Default (no options, or
    // { replace: false }) hooks run through Membrane.object — merge, caller
    // wins on conflict. Hooks declared { replace: true } run through
    // Membrane.objectReplace afterward — hook wins wholesale, so a caller
    // cannot override a field an authoritative hook set. createMany's hooks
    // always win.
    this.create = Permeator.mutable(
      Membrane.sequence(
        Membrane.object<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_WRITE, RepoHookStrategy.merge),
        ),
        Membrane.object<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_CREATE, RepoHookStrategy.merge),
        ),
        Membrane.objectReplace<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_WRITE, RepoHookStrategy.replace),
        ),
        Membrane.objectReplace<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_CREATE, RepoHookStrategy.replace),
        ),
      ),
      Membrane.sequence(result(K.AFTER_CREATE), result(K.AFTER_WRITE)),
      options,
    );

    this.createMany = Permeator.mutable(
      Membrane.sequence(
        list<DeepPartial<Entity>>(K.BEFORE_WRITE),
        list<DeepPartial<Entity>>(K.BEFORE_CREATE_MANY),
      ),
      Membrane.sequence(
        list<Entity>(K.AFTER_CREATE_MANY),
        list<Entity>(K.AFTER_WRITE),
      ),
      options,
    );

    this.update = Permeator.mutable(
      Membrane.sequence(
        Membrane.object<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_WRITE, RepoHookStrategy.merge),
        ),
        Membrane.object<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_UPDATE, RepoHookStrategy.merge),
        ),
        Membrane.objectReplace<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_WRITE, RepoHookStrategy.replace),
        ),
        Membrane.objectReplace<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_UPDATE, RepoHookStrategy.replace),
        ),
      ),
      Membrane.sequence(result(K.AFTER_UPDATE), result(K.AFTER_WRITE)),
      options,
    );

    this.upsert = Permeator.mutable(
      Membrane.sequence(
        Membrane.object<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_WRITE, RepoHookStrategy.merge),
        ),
        Membrane.object<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_UPSERT, RepoHookStrategy.merge),
        ),
        Membrane.objectReplace<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_WRITE, RepoHookStrategy.replace),
        ),
        Membrane.objectReplace<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_UPSERT, RepoHookStrategy.replace),
        ),
      ),
      Membrane.sequence(result(K.AFTER_UPSERT), result(K.AFTER_WRITE)),
      options,
    );

    this.replace = Permeator.mutable(
      Membrane.sequence(
        Membrane.object<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_WRITE, RepoHookStrategy.merge),
        ),
        Membrane.object<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_REPLACE, RepoHookStrategy.merge),
        ),
        Membrane.objectReplace<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_WRITE, RepoHookStrategy.replace),
        ),
        Membrane.objectReplace<DeepPartial<Entity>, DeepPartial<Entity>, Ctx>(
          cb(K.BEFORE_REPLACE, RepoHookStrategy.replace),
        ),
      ),
      Membrane.sequence(result(K.AFTER_REPLACE), result(K.AFTER_WRITE)),
      options,
    );

    // Delete/lifecycle
    this.delete = Permeator.mutable(
      Membrane.sequence(
        Membrane.object<Entity, Entity, Ctx>(cb(K.BEFORE_DESTROY)),
        Membrane.object<Entity, Entity, Ctx>(cb(K.BEFORE_DELETE)),
      ),
      Membrane.sequence(result(K.AFTER_DELETE), result(K.AFTER_DESTROY)),
      options,
    );

    this.deleteMany = Permeator.mutable(
      Membrane.sequence(
        namedRows(K.BEFORE_DESTROY),
        namedRows(K.BEFORE_DELETE_MANY),
      ),
      Membrane.sequence(
        list<Entity>(K.AFTER_DELETE_MANY),
        list<Entity>(K.AFTER_DESTROY),
      ),
      options,
    );

    this.softDelete = Permeator.mutable(
      Membrane.sequence(
        Membrane.object<Entity, Entity, Ctx>(cb(K.BEFORE_TRANSITION)),
        Membrane.object<Entity, Entity, Ctx>(cb(K.BEFORE_SOFT_DELETE)),
      ),
      Membrane.sequence(
        result(K.AFTER_SOFT_DELETE),
        result(K.AFTER_TRANSITION),
      ),
      options,
    );

    this.restore = Permeator.mutable(
      Membrane.sequence(
        Membrane.object<Entity, Entity, Ctx>(cb(K.BEFORE_TRANSITION)),
        Membrane.object<Entity, Entity, Ctx>(cb(K.BEFORE_RESTORE)),
      ),
      Membrane.sequence(result(K.AFTER_RESTORE), result(K.AFTER_TRANSITION)),
      options,
    );
  }
}
