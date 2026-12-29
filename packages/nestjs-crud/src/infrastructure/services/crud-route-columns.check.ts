import { Injectable, type OnApplicationBootstrap } from '@nestjs/common';
import { DiscoveryService, MetadataScanner } from '@nestjs/core';

import { Operation } from '@concepta/nestjs-core';

import { CrudAdapter } from '../adapters/crud.adapter.js';
import { CrudDecoratorException } from '../exceptions/crud-decorator.exception.js';
import { getDynamicAdapterToken } from '../utils/crud-infra.utils.js';

import { CrudMetaview } from './crud-metaview.service.js';

/** The operations whose routes name one row by its id. */
const ID_OPERATIONS = new Set<Operation>([
  Operation.Read,
  Operation.Update,
  Operation.Replace,
  Operation.Delete,
  Operation.SoftDelete,
  Operation.Restore,
]);

/**
 * Refuses, at startup, a CRUD route whose `allow` and `exclude` leave none of
 * its entity's columns, and a route taking an id with no params configured
 * on an entity with no primary key column. Each route of a controller with
 * an entity and a CRUD adapter is checked, whichever module declares it.
 */
@Injectable()
export class CrudRouteColumnsCheck implements OnApplicationBootstrap {
  private readonly metaview = new CrudMetaview();

  constructor(
    private readonly discovery: DiscoveryService,
    private readonly metadataScanner: MetadataScanner,
  ) {}

  onApplicationBootstrap(): void {
    const adapters = this.adapters();

    for (const { metatype } of this.discovery.getControllers()) {
      if (typeof metatype !== 'function') continue;

      const entity = this.metaview.getEntity(metatype);
      const adapter = entity
        ? adapters.get(getDynamicAdapterToken(entity))
        : undefined;
      if (!entity || !adapter) continue;

      const prototype: unknown = metatype.prototype;
      if (typeof prototype !== 'object' || prototype === null) continue;

      for (const methodName of this.metadataScanner.getAllMethodNames(
        prototype,
      )) {
        const handler: unknown = Reflect.get(prototype, methodName);
        if (typeof handler !== 'function') continue;
        const operation = this.metaview.getOperation(handler);
        if (!operation) continue;

        const { params, query } = this.metaview.getContextOptions(
          metatype,
          handler,
        );
        if (
          ID_OPERATIONS.has(operation) &&
          params === undefined &&
          adapter.defaultParams() === undefined
        ) {
          throw new CrudDecoratorException({
            message:
              `Route ${metatype.name}.${methodName} of entity '${entity}' ` +
              'takes an id, but the entity has no primary key column for ' +
              'its default id to name. Configure its params.',
          });
        }

        if (query && adapter.routeAllowedColumns(query).length === 0) {
          throw new CrudDecoratorException({
            message:
              `Route ${metatype.name}.${methodName} of entity '${entity}' ` +
              'leaves no column: its allow and exclude remove every column ' +
              'of the entity. Allow at least one of its columns.',
          });
        }
      }
    }
  }

  /** Every CRUD adapter instance, by its provider token. */
  private adapters(): Map<unknown, CrudAdapter<object>> {
    const adapters = new Map<unknown, CrudAdapter<object>>();

    for (const { token, instance } of this.discovery.getProviders()) {
      if (instance instanceof CrudAdapter) adapters.set(token, instance);
    }

    return adapters;
  }
}
