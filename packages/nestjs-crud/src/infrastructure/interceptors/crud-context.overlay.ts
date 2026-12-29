import {
  BadRequestException,
  ExecutionContext,
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  PlainLiteralObject,
} from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';

import {
  ContextOverlayInterceptor,
  Operation,
  OverlayRef,
} from '@concepta/nestjs-core';

import {
  CRUD_DEFAULT_MAX_LIMIT,
  CRUD_MODULE_DEFAULT_PARAMS_OPTIONS,
  CRUD_MODULE_SETTINGS_TOKEN,
} from '../../crud.constants.js';
import { ControllerTarget, MethodHandler } from '../../crud.types.js';
import { CrudAdapter } from '../adapters/crud.adapter.js';
import { CrudModuleSettingsInterface } from '../config/interfaces/crud-module-settings.interface.js';
import { CrudContextException } from '../exceptions/crud-context.exception.js';
import { CrudPreconditionRequiredException } from '../exceptions/crud-precondition-required.exception.js';
import { CrudParamsOptionsInterface } from '../interfaces/crud-params-options.interface.js';
import { parseIfMatch } from '../request/crud-precondition.parser.js';
import { CrudQueryParser } from '../request/crud-query.parser.js';
import { CrudMetaview } from '../services/crud-metaview.service.js';
import { operationToAction } from '../utils/crud-infra.utils.js';
import { crudResponsePaths } from '../utils/crud-response-paths.util.js';
import { resolveCrudAdapter } from '../utils/resolve-crud-adapter.js';

import { CrudContextInterface } from './interfaces/crud-context.interface.js';
import { CrudRouteOptionsInterface } from './interfaces/crud-route-options.interface.js';

export const CrudCtx = new OverlayRef<'withCrud', CrudContextInterface>(
  'withCrud',
);

// The only operations `If-Match` governs — a lost-update precondition has
// no meaning on a read. Shared by the precondition parse below and
// `getRouteOptions`'s `requireVersion` resolution, so the two can't drift.
const PRECONDITION_OPERATIONS = new Set<Operation>([
  Operation.Update,
  Operation.Replace,
  Operation.Delete,
  Operation.SoftDelete,
  Operation.Restore,
]);

@Injectable()
export class CrudContextOverlay<
  T extends PlainLiteralObject = PlainLiteralObject,
> extends ContextOverlayInterceptor {
  readonly ref = CrudCtx;

  constructor(
    @Inject(forwardRef(() => CrudMetaview))
    private reflectionService: CrudMetaview<T>,
    private moduleRef: ModuleRef,
    @Inject(CRUD_MODULE_SETTINGS_TOKEN)
    private settings: CrudModuleSettingsInterface,
  ) {
    super();
  }

  private resolve(
    context: ExecutionContext | undefined,
  ): CrudContextInterface<T> {
    if (!context) {
      throw new CrudContextException({
        message: 'CrudContextOverlay requires an ExecutionContext',
        fault: 'usage',
      });
    }

    try {
      const req = context.switchToHttp().getRequest();
      const target = context.getClass();
      const handler = context.getHandler();

      const ctxOptions = this.reflectionService.getContextOptions(
        target,
        handler,
      );

      const entity = this.reflectionService.getEntity(target);

      if (!entity) {
        throw new CrudContextException({
          message: `No entity defined for ${target.name} (use @CrudEntity or @CrudController)`,
          fault: 'usage',
        });
      }

      const params = ctxOptions.params ?? this.defaultParams(entity);

      const parser = CrudQueryParser.create<T>();
      parser.parseQuery(req.query);

      if (req.params) {
        parser.parseParams(req.params, params);
      }

      const operation = this.reflectionService.getOperation(handler);

      if (!operation) {
        throw new CrudContextException({
          message: `No CRUD operation defined for ${target.name}.${handler.name}`,
          fault: 'usage',
        });
      }

      const route = this.getRouteOptions(target, handler, operation);

      // Only computed for the operations `If-Match` governs — a read with
      // a stale (or malformed) `If-Match` is simply not evaluated, rather
      // than 400ing a GET for a precondition it was never going to check.
      const precondition = PRECONDITION_OPERATIONS.has(operation)
        ? parseIfMatch(req.headers['if-match'])
        : undefined;

      if (route.requireVersion && precondition?.version === undefined) {
        // `If-Match: *` deliberately does not satisfy this: it states no
        // version at all, which is exactly the blind write this flag
        // exists to forbid.
        throw new CrudPreconditionRequiredException(entity);
      }

      let versionColumn: string | undefined;

      if (precondition?.version !== undefined) {
        // A hand-decorated `@CrudController` using a custom resolver never
        // registers an adapter provider under the dynamic token
        // (`ConfigurableCrudBuilder` is what wires that up) — from the
        // client's perspective that's indistinguishable from the entity
        // having no version column, so both fail the same way.
        versionColumn = this.lookupVersionColumn(entity);

        if (!versionColumn) {
          throw new BadRequestException(
            `Entity "${entity}" has no version column; If-Match cannot be honored`,
          );
        }
      }

      const result: CrudContextInterface<T> = {
        entity,
        operation,
        action: operationToAction(operation),
        params: parser.getRouteParams(),
        query: parser.getParsedQuery(),
        options: {
          // A route with no maxLimit of its own takes the settings', else
          // the default; only `false` leaves it uncapped.
          query: {
            ...ctxOptions.query,
            maxLimit:
              ctxOptions.query?.maxLimit ??
              this.settings.maxLimit ??
              CRUD_DEFAULT_MAX_LIMIT,
          },
          params,
          route,
        },
        precondition,
        versionColumn,
        // The paths of the schema `CrudSerializeInterceptor` sends one record
        // through, frozen. Each read of `CrudCtx` gets its own copy of the
        // context, so the array is all that readers share, and code that
        // runs before a request policy can't change what it decides by.
        responsePaths: crudResponsePaths(
          this.reflectionService.getAllSerializationOptions(target, handler)
            ?.resource ??
            this.reflectionService.getResponseResource(target, handler),
        ),
      };

      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      // Genuinely unexpected: query/param parsing errors are HttpExceptions
      // and already rethrown above, so anything reaching here is a bug or
      // an infrastructure failure, not something the caller did.
      throw new CrudContextException({
        httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
        originalError: error,
      });
    }
  }

  private lookupVersionColumn(entity: string): string | undefined {
    return this.findAdapter(entity)?.versionColumn();
  }

  /**
   * The entity's default params, from its CRUD adapter. A controller with
   * none, such as one dispatching through its own resolver, takes the
   * untyped `id`; so does an entity with no primary key column, whose routes
   * taking an id `CrudRouteColumnsCheck` refuses at startup.
   */
  private defaultParams(entity: string): CrudParamsOptionsInterface<T> {
    return (
      this.findAdapter(entity)?.defaultParams() ??
      CRUD_MODULE_DEFAULT_PARAMS_OPTIONS
    );
  }

  // Broad on purpose: `ModuleRef.get` has no non-throwing form, and no
  // public exception type to narrow the catch to.
  private findAdapter(entity: string): CrudAdapter<T> | undefined {
    try {
      return resolveCrudAdapter<T>(this.moduleRef, entity);
    } catch {
      return undefined;
    }
  }

  attach(context: ExecutionContext): void {
    const target = context.getClass();
    const handler = context.getHandler();

    if (
      !this.reflectionService.getEntity(target) ||
      !this.reflectionService.getOperation(handler)
    ) {
      return;
    }

    this.appContext(context).defineOverlay(CrudCtx, this.resolve(context));
  }

  private getRouteOptions(
    target: ControllerTarget,
    handler: MethodHandler,
    operation: Operation,
  ): CrudRouteOptionsInterface<T> {
    const queryOptions = this.reflectionService.getQuery(handler);
    const commandOptions = this.reflectionService.getCommand(handler);

    const routeOptions: CrudRouteOptionsInterface<T> = {
      query: queryOptions?.resolved,
      queryHandler: this.reflectionService.getQueryHandler(handler),
      command: commandOptions?.resolved,
      commandHandler: this.reflectionService.getCommandHandler(handler),
    };

    switch (operation) {
      case Operation.Delete:
      case Operation.SoftDelete:
        routeOptions.returnDeleted = this.reflectionService.getReturnDeleted(
          target,
          handler,
        );
        break;
      case Operation.Restore:
        routeOptions.returnRestored = this.reflectionService.getReturnRestored(
          target,
          handler,
        );
        break;
    }

    if (PRECONDITION_OPERATIONS.has(operation)) {
      routeOptions.requireVersion = this.reflectionService.getRequireVersion(
        target,
        handler,
      );
    }

    return routeOptions;
  }
}
