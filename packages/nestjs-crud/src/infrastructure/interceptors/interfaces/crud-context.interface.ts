import { type PlainLiteralObject } from '@nestjs/common';

import { type Operation } from '@concepta/nestjs-core';

import { type CrudParsedQueryInterface } from '../../request/interfaces/crud-parsed-query.interface.js';
import { type CrudActionCategory } from '../../specifications/interfaces/crud-action-category.type.js';
import { type CrudSpecContextInterface } from '../../specifications/interfaces/crud-spec-context.interface.js';

import { type CrudContextOptionsInterface } from './crud-context-options.interface.js';
import { type CrudPreconditionInterface } from './crud-precondition.interface.js';

export interface CrudContextInterface<
  T extends PlainLiteralObject = PlainLiteralObject,
>
  extends PlainLiteralObject, CrudSpecContextInterface {
  /**
   * The entity name for this CRUD context (used for adapter resolution).
   */
  entity: string;
  /**
   * Route parameter values from URL path (e.g., `\{ id: 5, userId: 'abc' \}`).
   * Simple key-value object, not WhereCondition[].
   */
  params: Record<string, unknown>;
  /**
   * Parsed query string parameters (filter, sort, pagination, etc.).
   */
  query: CrudParsedQueryInterface<T>;
  /**
   * Options for the current request including query and route configuration.
   */
  options: CrudContextOptionsInterface<T>;
  /**
   * Every field path of one record as the route's response schema sends it,
   * dot-joined and without array positions (`total`, `lines.sku`); for a
   * list, its items' paths. `undefined` when the schema's output can't be
   * described in full, as when it transforms the record or passes unknown
   * keys through. A request policy can use it to tell an API name from a
   * column name. Frozen, and each read of `CrudCtx` gets its own copy of
   * the context, so nothing that runs before the policy can change it.
   */
  readonly responsePaths?: readonly string[];
  /**
   * The CRUD operation being performed (List, Read, Create, etc.).
   */
  operation: Operation;
  /**
   * The operation's category for hooks: CREATE, READ, UPDATE or DELETE, soft
   * delete counting as DELETE and restore as UPDATE. Not an authority's
   * action: authorize by `operation`.
   */
  action: CrudActionCategory;
  /**
   * The parsed `If-Match` precondition, if the client sent one. Populated
   * by `CrudContextOverlay` — resolved lazily, only when a precondition is
   * present or the route requires one.
   */
  precondition?: CrudPreconditionInterface;
  /**
   * The entity's version column name, resolved only when `precondition`
   * carries a version; `undefined` otherwise. Lets `CrudETagInterceptor`
   * emit `ETag` without a second adapter lookup.
   */
  versionColumn?: string;
}
