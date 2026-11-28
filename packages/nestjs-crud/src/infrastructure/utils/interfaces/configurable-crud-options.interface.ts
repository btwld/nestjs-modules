import { type PlainLiteralObject } from '@nestjs/common';

import {
  type CrudControllerClassOptionsInterface,
  type CrudControllerOptionsInterface,
} from '../../interfaces/crud-controller-options.interface.js';
import { type CrudTransactionalInterface } from '../../interfaces/crud-transactional.interface.js';
import { type CrudOperationOptions } from '../crud-operation-options.type.js';

import { type CrudExtraDecoratorsInterface } from './crud-extra-decorators.interface.js';

/**
 * Options for pre-decorated controller class.
 * Operations are read from class metadata; the controller's
 * `extraDecorators` are applied to the class.
 */
export interface ConfigurableCrudClassOptions {
  controller: CrudControllerClassOptionsInterface &
    CrudExtraDecoratorsInterface;
}

/**
 * Options for hybrid controller class with operations.
 *
 * The class provides the base controller, and operations define which methods
 * to augment or create:
 * - If the class declares the method, with the same operation: each option
 *   the entry gives is applied to it; every other option stays as the
 *   method's own decorators set it.
 * - If the class inherits the method: options are not applied implicitly,
 *   and an entry giving any is refused at startup; declare the method on
 *   the class.
 * - If the method doesn't exist: it is created with its implementation and
 *   decorators.
 *
 * The controller's `extraDecorators` are applied to the class.
 */
export interface ConfigurableCrudHybridOptions<
  Entity extends PlainLiteralObject,
> {
  controller: CrudControllerClassOptionsInterface &
    CrudExtraDecoratorsInterface;
  operations: CrudOperationOptions<Entity>[];
}

/**
 * Options for generated controller.
 * Operations array defines what methods to generate.
 */
export interface ConfigurableCrudGeneratedOptions<
  Entity extends PlainLiteralObject,
> {
  controller: CrudControllerOptionsInterface<Entity> &
    CrudTransactionalInterface &
    CrudExtraDecoratorsInterface;
  operations: CrudOperationOptions<Entity>[];
}

/**
 * Options for configurable CRUD builder.
 *
 * Either:
 * - Pre-decorated class: `{ controller: { class: MyController } }`
 * - Hybrid class + operations: `{ controller: { class: MyController }, operations: [...] }`
 * - Generated controller: `{ controller: { entity: ..., adapter: ... }, operations: [...] }`
 */
export type ConfigurableCrudOptions<Entity extends PlainLiteralObject> =
  | ConfigurableCrudClassOptions
  | ConfigurableCrudHybridOptions<Entity>
  | ConfigurableCrudGeneratedOptions<Entity>;
