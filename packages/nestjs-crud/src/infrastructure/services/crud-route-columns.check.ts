import { Injectable, type OnApplicationBootstrap } from '@nestjs/common';
import { DiscoveryService, MetadataScanner } from '@nestjs/core';

import { CrudAdapter } from '../adapters/crud.adapter.js';
import { CrudDecoratorException } from '../exceptions/crud-decorator.exception.js';
import { getDynamicAdapterToken } from '../utils/crud-infra.utils.js';

import { CrudMetaview } from './crud-metaview.service.js';

/**
 * Refuses, at startup, a CRUD route whose `allow` and `exclude` leave none of
 * its entity's columns. Each route of a controller with an entity and a CRUD
 * adapter is checked, whichever module declares it.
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
        if (!this.metaview.getOperation(handler)) continue;

        const { query } = this.metaview.getContextOptions(metatype, handler);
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
