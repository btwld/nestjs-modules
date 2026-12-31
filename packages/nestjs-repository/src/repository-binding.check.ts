import { type OnModuleInit } from '@nestjs/common';
import { type ModuleRef } from '@nestjs/core';

import { AuthorityBootException } from './authority/exceptions/authority-boot.exception.js';
import { isAuthorityGoverned } from './authority/interfaces/authority-registration.interface.js';
import { RepositoryBootException } from './exceptions/repository-boot.exception.js';
import { attachedFromDeclarations } from './repository/repository-adapter.js';
import {
  REPOSITORY_BINDING,
  type RepositoryBinding,
} from './repository-binding.js';
import { RowScopeBootException } from './row-scope/exceptions/row-scope-boot.exception.js';
import { isRowScopeScoped } from './row-scope/interfaces/row-scope-registration.interface.js';
import {
  type TransactionFactoryRegistry,
  TRANSACTION_FACTORY_REGISTRY,
} from './transaction/transaction-factory-registry.js';

/**
 * Refuse to start when the repositories were not bound at startup, a
 * adapter's transaction factory was never registered, or a scoped entity's
 * resolver or a governed entity's authority was not attached by
 * `RepositoryModule.forRoot()` from its declaration.
 *
 * Runs once every provider is built, and depends on nothing that could be
 * request-scoped: anything request-scoped behind the binding, a transaction
 * factory or a resolver keeps it from being built at startup, which can only
 * be seen after Nest has resolved the whole graph.
 */
export class RepositoryBindingCheck implements OnModuleInit {
  constructor(
    private readonly moduleRef: ModuleRef,
    private readonly transactionKeys: string[],
  ) {}

  onModuleInit(): void {
    const binding = this.getBinding();
    this.checkTransactionFactories();

    const failures = [...binding].flatMap(([key, adapter]) => {
      const declaration = adapter.rowScopeDeclaration;
      if (!isRowScopeScoped(declaration)) return [];
      if (!adapter.hasRowScopeResolver) {
        return [
          `"${key}" declares the resolver ${declaration.resolver.name}, ` +
            'which was never built at startup because it, or something it ' +
            'depends on, is request-scoped. Keep the resolver and its ' +
            'dependencies singleton-scoped and read the caller from the ' +
            'scope each call hands it.',
        ];
      }
      if (!attachedFromDeclarations(adapter).rowScope) {
        return [
          `"${key}" has a resolver that RepositoryModule.forRoot() did not ` +
            `attach from its declaration of ${declaration.resolver.name}.`,
        ];
      }
      return [];
    });

    if (failures.length > 0) {
      throw new RowScopeBootException(failures);
    }

    const authorityFailures = [...binding].flatMap(([key, adapter]) => {
      const declaration = adapter.authorityDeclaration;
      if (!isAuthorityGoverned(declaration)) return [];
      if (!adapter.hasAuthority) {
        return [
          `"${key}" declares the authority ${declaration.authority.name}, ` +
            'which was never built at startup because it, or something it ' +
            'depends on, is request-scoped. Keep the authority and its ' +
            'dependencies singleton-scoped and read the caller from ctx.',
        ];
      }
      if (!attachedFromDeclarations(adapter).authority) {
        return [
          `"${key}" has an authority that RepositoryModule.forRoot() did ` +
            `not attach from its declaration of ${declaration.authority.name}.`,
        ];
      }
      return [];
    });

    if (authorityFailures.length > 0) {
      throw new AuthorityBootException(authorityFailures);
    }
  }

  private checkTransactionFactories(): void {
    const registry = this.moduleRef.get<TransactionFactoryRegistry>(
      TRANSACTION_FACTORY_REGISTRY,
    );
    const failures = this.transactionKeys
      .filter((key) => !registry.get(key))
      .map(
        (key) =>
          `The transaction factory "${key}" was never registered at startup ` +
          'because something it injects is request-scoped. Keep its ' +
          'dependencies singleton-scoped.',
      );

    if (failures.length > 0) {
      throw new RepositoryBootException(failures);
    }
  }

  private getBinding(): RepositoryBinding {
    try {
      return this.moduleRef.get<RepositoryBinding>(REPOSITORY_BINDING);
    } catch (error) {
      throw new RepositoryBootException(
        [
          'The repositories were never bound at startup because something ' +
            'they depend on is request-scoped: a forRootAsync() inject, or a ' +
            "adapter's provider. Keep them singleton-scoped.",
        ],
        { originalError: error },
      );
    }
  }
}
