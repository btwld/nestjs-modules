import { Injectable, PlainLiteralObject, Type } from '@nestjs/common';
import {
  ApiBodyOptions,
  ApiParamOptions,
  ApiQueryOptions,
  ApiResponseOptions,
} from '@nestjs/swagger';

import { Operation } from '@concepta/nestjs-core';
import { EntityColumn, WhereClause } from '@concepta/nestjs-repository';

import {
  ControllerTarget,
  CrudSchema,
  CrudValidationOptions,
  MethodHandler,
} from '../../crud.types.js';
import { CrudApiBody } from '../decorators/openapi/crud-api-body.decorator.js';
import { CrudApiParam } from '../decorators/openapi/crud-api-param.decorator.js';
import { CrudApiQuery } from '../decorators/openapi/crud-api-query.decorator.js';
import { CrudApiResponse } from '../decorators/openapi/crud-api-response.decorator.js';
import { CrudBody } from '../decorators/params/crud-body.decorator.js';
import { CrudBodyMetadataInterface } from '../decorators/params/interfaces/crud-body-metadata.interface.js';
import { CrudAdapter } from '../decorators/routes/crud-adapter.decorator.js';
import { CrudAllow } from '../decorators/routes/crud-allow.decorator.js';
import { CrudCache } from '../decorators/routes/crud-cache.decorator.js';
import {
  CrudCommandHandler,
  CrudCommandHandlerOptionsInterface,
} from '../decorators/routes/crud-command-handler.decorator.js';
import {
  CrudCommand,
  CrudCommandOptionsInterface,
} from '../decorators/routes/crud-command.decorator.js';
import { CrudEntity } from '../decorators/routes/crud-entity.decorator.js';
import { CrudExclude } from '../decorators/routes/crud-exclude.decorator.js';
import { CrudFilter } from '../decorators/routes/crud-filter.decorator.js';
import { CrudJoin } from '../decorators/routes/crud-join.decorator.js';
import { CrudLimit } from '../decorators/routes/crud-limit.decorator.js';
import { CrudMaxLimit } from '../decorators/routes/crud-max-limit.decorator.js';
import { CrudName } from '../decorators/routes/crud-name.decorator.js';
import { CrudOperation } from '../decorators/routes/crud-operation.decorator.js';
import { CrudParams } from '../decorators/routes/crud-params.decorator.js';
import { CrudPersist } from '../decorators/routes/crud-persist.decorator.js';
import {
  CrudQueryHandler,
  CrudQueryHandlerOptionsInterface,
} from '../decorators/routes/crud-query-handler.decorator.js';
import {
  CrudQuery,
  CrudQueryDecoratorOptionsInterface,
} from '../decorators/routes/crud-query.decorator.js';
import { CrudRequestBodyBatch } from '../decorators/routes/crud-request-body-batch.decorator.js';
import { CrudRequestBody } from '../decorators/routes/crud-request-body.decorator.js';
import { CrudRequireVersion } from '../decorators/routes/crud-require-version.decorator.js';
import { CrudResolver } from '../decorators/routes/crud-resolver.decorator.js';
import { CrudResponsePaginated } from '../decorators/routes/crud-response-paginated.decorator.js';
import { CrudResponseResource } from '../decorators/routes/crud-response-resource.decorator.js';
import { CrudReturnDeleted } from '../decorators/routes/crud-return-deleted.decorator.js';
import { CrudReturnRestored } from '../decorators/routes/crud-return-restored.decorator.js';
import { CrudSerialize } from '../decorators/routes/crud-serialize.decorator.js';
import { CrudSort } from '../decorators/routes/crud-sort.decorator.js';
import { CrudValidate } from '../decorators/routes/crud-validate.decorator.js';
import { CrudParamsOptionsInterface } from '../interfaces/crud-params-options.interface.js';
import { CrudSerializationOptionsInterface } from '../interfaces/crud-serialization-options.interface.js';
import { SConditionConverter } from '../request/crud-scondition.converter.js';
import { CrudOptionsInterface } from '../request/interfaces/crud-options.interface.js';
import { CrudQueryOptionsInterface } from '../request/interfaces/crud-query-options.interface.js';
import {
  CrudResolverInterface,
  CrudResolverStatic,
} from '../resolvers/interfaces/crud-resolver.interface.js';

import { CrudMetadata } from './crud-metadata.service.js';

/** A route's default filter, in any form it may be given. */
export type RouteFilter<Entity extends PlainLiteralObject> = NonNullable<
  CrudQueryOptionsInterface<Entity>['filter']
>;

@Injectable()
export class CrudMetaview<
  Entity extends PlainLiteralObject = PlainLiteralObject,
> {
  public getContextOptions(
    target: ControllerTarget,
    handler: MethodHandler,
  ): CrudOptionsInterface<Entity> {
    return {
      params: this.getAllParamOptions(target, handler) ?? {
        id: {
          field: 'id',
          type: 'number',
          primary: true,
        },
      },

      query: {
        allow: this.getAllow(target, handler),
        exclude: CrudMetadata.getHierarchyArray(CrudExclude, handler, target),
        persist: CrudMetadata.getHierarchyArray(CrudPersist, handler, target),
        filter: this.getFilter(target, handler) ?? {},
        sort: CrudMetadata.getHierarchyArray(CrudSort, handler, target),
        limit: CrudMetadata.getHierarchy(CrudLimit, handler, target),
        maxLimit: CrudMetadata.getHierarchy(CrudMaxLimit, handler, target),
        cache: CrudMetadata.getHierarchy(CrudCache, handler, target),
        join: CrudMetadata.getHierarchyArray(CrudJoin, handler, target),
      },
    };
  }

  /**
   * A route's allowed columns: the method's list intersected with the
   * class's when both give one, else the one given. A method can only
   * narrow what the class allows.
   */
  public getAllow(
    target: ControllerTarget,
    handler: MethodHandler,
  ): EntityColumn<Entity>[] | undefined {
    const own = CrudMetadata.get<EntityColumn<Entity>[]>(CrudAllow, handler);
    const inherited = CrudMetadata.get<EntityColumn<Entity>[]>(
      CrudAllow,
      target,
    );

    if (own === undefined || inherited === undefined) return own ?? inherited;

    return [...new Set(own.filter((column) => inherited.includes(column)))];
  }

  /**
   * A route's default filter: when both the method and the class give one,
   * the clauses of both, ANDed; else the one given, as given. A method can
   * only narrow what the class lets a route read.
   */
  public getFilter(
    target: ControllerTarget,
    handler: MethodHandler,
  ): RouteFilter<Entity> | undefined {
    const own = CrudMetadata.get<RouteFilter<Entity>>(CrudFilter, handler);
    const inherited = CrudMetadata.get<RouteFilter<Entity>>(CrudFilter, target);

    if (own === undefined || inherited === undefined) return own ?? inherited;

    return [...this.filterClauses(own), ...this.filterClauses(inherited)];
  }

  private filterClauses(filter: RouteFilter<Entity>): WhereClause[] {
    if (Array.isArray(filter)) return filter;
    const clause = SConditionConverter.convert(filter);
    return clause ? [clause] : [];
  }

  public getOperation(handler: MethodHandler): Operation | undefined {
    return CrudMetadata.getHierarchy(CrudOperation, handler);
  }

  public getEntity(target: ControllerTarget): string | undefined {
    return CrudMetadata.getHierarchy(CrudEntity, target);
  }

  public getName(target: ControllerTarget): string | undefined {
    return CrudMetadata.getHierarchy(CrudName, target);
  }

  public getAdapter(target: ControllerTarget): Type | undefined {
    return CrudMetadata.getHierarchy(CrudAdapter, target);
  }

  public getAllParamOptions(
    target: ControllerTarget,
    handler: MethodHandler,
  ): CrudParamsOptionsInterface<Entity> | undefined {
    return CrudMetadata.getHierarchy(CrudParams, handler, target);
  }

  public getValidationOptions(
    target: ControllerTarget,
    handler?: MethodHandler,
  ): CrudValidationOptions<Entity> | undefined {
    if (handler) {
      return CrudMetadata.getHierarchy(CrudValidate, handler, target);
    }
    return CrudMetadata.getHierarchy(CrudValidate, target);
  }

  public getBodyParamOptions(
    handler: MethodHandler,
  ): CrudBodyMetadataInterface[] | undefined {
    return CrudMetadata.getHierarchy(CrudBody, handler);
  }

  public getAllSerializationOptions(
    target: ControllerTarget,
    handler: MethodHandler,
  ): CrudSerializationOptionsInterface | undefined {
    return CrudMetadata.getHierarchy(CrudSerialize, handler, target);
  }

  public getApiQueryOptions(
    handler: MethodHandler,
  ): ApiQueryOptions[][] | undefined {
    return CrudMetadata.getHierarchy(CrudApiQuery, handler);
  }

  public getApiParamsOptions(
    handler: MethodHandler,
  ): ApiParamOptions[] | undefined {
    return CrudMetadata.getHierarchy(CrudApiParam, handler);
  }

  public getApiResponseOptions(
    handler: MethodHandler,
  ): ApiResponseOptions[] | undefined {
    return CrudMetadata.getHierarchy(CrudApiResponse, handler);
  }

  public getApiBodyOptions(handler: MethodHandler): ApiBodyOptions | undefined {
    return CrudMetadata.getHierarchy(CrudApiBody, handler);
  }

  public getQuery(
    handler: MethodHandler,
  ): CrudQueryDecoratorOptionsInterface<Entity> | undefined {
    return CrudMetadata.getHierarchy(CrudQuery, handler);
  }

  public getCommand(
    handler: MethodHandler,
  ): CrudCommandOptionsInterface<Entity> | undefined {
    return CrudMetadata.getHierarchy(CrudCommand, handler);
  }

  public getQueryHandler(
    handler: MethodHandler,
  ): CrudQueryHandlerOptionsInterface<Entity> | undefined {
    return CrudMetadata.getHierarchy(CrudQueryHandler, handler);
  }

  public getCommandHandler(
    handler: MethodHandler,
  ): CrudCommandHandlerOptionsInterface<Entity> | undefined {
    return CrudMetadata.getHierarchy(CrudCommandHandler, handler);
  }

  public getReturnDeleted(
    target: ControllerTarget,
    handler: MethodHandler,
  ): boolean {
    return (
      CrudMetadata.getHierarchy(CrudReturnDeleted, handler, target) ?? false
    );
  }

  public getReturnRestored(
    target: ControllerTarget,
    handler: MethodHandler,
  ): boolean {
    return (
      CrudMetadata.getHierarchy(CrudReturnRestored, handler, target) ?? false
    );
  }

  public getRequireVersion(
    target: ControllerTarget,
    handler: MethodHandler,
  ): boolean {
    return (
      CrudMetadata.getHierarchy(CrudRequireVersion, handler, target) ?? false
    );
  }

  public getRequestBody(
    target: ControllerTarget,
    handler: MethodHandler,
  ): CrudSchema | undefined {
    return CrudMetadata.getHierarchy(CrudRequestBody, handler, target);
  }

  public getRequestBodyBatch(
    target: ControllerTarget,
    handler: MethodHandler,
  ): CrudSchema | undefined {
    return CrudMetadata.getHierarchy(CrudRequestBodyBatch, handler, target);
  }

  public getResponseResource(
    target: ControllerTarget,
    handler: MethodHandler,
  ): CrudSchema | undefined {
    return CrudMetadata.getHierarchy(CrudResponseResource, handler, target);
  }

  public getResponsePaginated(
    target: ControllerTarget,
    handler: MethodHandler,
  ): CrudSchema | undefined {
    return CrudMetadata.getHierarchy(CrudResponsePaginated, handler, target);
  }

  /**
   * Get the resolver class for a route: the one its controller names, or
   * `undefined` (the caller uses the module default). `@CrudResolver()`
   * is class-only, so a method never names one.
   */
  public getResolver(
    target: ControllerTarget,
    handler: MethodHandler,
  ): (Type<CrudResolverInterface> & CrudResolverStatic) | undefined {
    return CrudMetadata.getHierarchy(CrudResolver, handler, target);
  }
}
