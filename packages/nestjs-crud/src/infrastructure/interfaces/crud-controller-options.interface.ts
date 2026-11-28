import {
  type ControllerOptions,
  type PlainLiteralObject,
  type Type,
} from '@nestjs/common';

import { type CrudAdapterProvider } from '../adapters/interfaces/crud-adapter.types.js';
import { type CrudRequestConfig } from '../request/interfaces/crud-request-config.interface.js';
import { type CrudResponseConfig } from '../request/interfaces/crud-response-config.interface.js';
import { type CrudResolverInterface } from '../resolvers/interfaces/crud-resolver.interface.js';

import { type CrudControllerEntityInterface } from './crud-controller-entity.interface.js';

/**
 * Controller options for pre-decorated class path (build() with class).
 *
 * Use this when you have an already-decorated controller class.
 * The builder will only add missing CQRS metadata.
 *
 * Adapter is read from class metadata (`@CrudController` decorator).
 */
export interface CrudControllerClassOptionsInterface {
  /**
   * Pre-decorated controller class.
   * Must have `@CrudController` and operation decorators already applied.
   */
  class: Type;
}

/**
 * The options `@CrudController` takes. The builder's generated controller
 * takes them too, with `transactional` besides.
 */
export interface CrudControllerOptionsInterface<T extends PlainLiteralObject>
  extends ControllerOptions, CrudControllerEntityInterface {
  /**
   * Adapter provider for CRUD operations.
   * Defaults to CrudAdapter.
   */
  adapter?: CrudAdapterProvider<T>;

  /**
   * Resolver class for dispatching operations.
   * Defaults to CrudAdapterResolver (calls adapter directly).
   */
  resolver?: Type<CrudResolverInterface>;

  /**
   * Request configuration (params, body schemas, validation).
   */
  request?: CrudRequestConfig<T>;

  /**
   * Response configuration (resource schemas, serialization).
   */
  response?: CrudResponseConfig;
}
