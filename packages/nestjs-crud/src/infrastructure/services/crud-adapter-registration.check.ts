import { Injectable, type OnApplicationBootstrap } from '@nestjs/common';
import { DiscoveryService } from '@nestjs/core';

import { CrudAdapter } from '../adapters/crud.adapter.js';
import { CrudDecoratorException } from '../exceptions/crud-decorator.exception.js';
import { getBuiltCrudAdapter } from '../utils/create-crud-adapter-provider.js';

/**
 * Refuses, at startup, CRUD adapters registered for one entity key that
 * could serve its routes differently. An adapter is looked up by key across
 * the application, so two or more for one key are allowed only when CRUD
 * built every one from the same class over the same repository.
 */
@Injectable()
export class CrudAdapterRegistrationCheck implements OnApplicationBootstrap {
  constructor(private readonly discovery: DiscoveryService) {}

  onApplicationBootstrap(): void {
    const byToken = new Map<string, object[]>();

    for (const { token, instance } of this.discovery.getProviders()) {
      if (typeof token !== 'string' || !(instance instanceof CrudAdapter)) {
        continue;
      }
      byToken.set(token, [...(byToken.get(token) ?? []), instance]);
    }

    for (const [token, adapters] of byToken) {
      if (adapters.length > 1 && !this.interchangeable(adapters)) {
        throw new CrudDecoratorException({
          message:
            `${adapters.length} CRUD adapters are registered under ${token} ` +
            'that may serve its routes differently. Register one adapter ' +
            'class for the entity key, given as a class, or give the ' +
            'differing adapters entity keys of their own.',
        });
      }
    }
  }

  /** Whether CRUD built every adapter from one class over one repository. */
  private interchangeable(adapters: object[]): boolean {
    const [first, ...rest] = adapters.map((adapter) =>
      getBuiltCrudAdapter(adapter),
    );

    return (
      first !== undefined &&
      rest.every(
        (built) =>
          built !== undefined &&
          built.adapter === first.adapter &&
          built.repository === first.repository,
      )
    );
  }
}
