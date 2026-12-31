import { type PlainLiteralObject } from '@nestjs/common';
import { type ModuleRef } from '@nestjs/core';

import { activityBindingOf } from './activity/activity-boot-checks.js';
import { ActivityBootException } from './activity/exceptions/activity-boot.exception.js';
import {
  checkAuthorityDeclarationCompleteness,
  checkEagerRelationsIntoGoverned,
  findRelationsIntoGoverned,
} from './authority/authority-boot-checks.js';
import { AuthorityBootException } from './authority/exceptions/authority-boot.exception.js';
import { isAuthorityGoverned } from './authority/interfaces/authority-registration.interface.js';
import {
  cascadeRelationsOf,
  checkCascadeCycles,
  checkCascadeTargets,
} from './cascade/cascade-boot-checks.js';
import { HookBootException } from './exceptions/hook-boot.exception.js';
import { RepositoryBootException } from './exceptions/repository-boot.exception.js';
import {
  checkFederatedRelations,
  federatedRelationsOf,
} from './federation/federation-boot-checks.js';
import {
  FEDERATION_DEFAULT_MAX_KEYS,
  type FederationReader,
} from './federation/federation-reader.service.js';
import { checkHooksUsable } from './hooks/hook-boot-checks.js';
import { type RepositoryModuleOptionsInterface } from './interfaces/repository-module-options.interface.js';
import { type RepositoryProviderOptions } from './interfaces/repository-provider-options.interface.js';
import {
  bindRepository,
  RepositoryAdapter,
} from './repository/repository-adapter.js';
import {
  checkColumnsAreNotRelations,
  checkForeignKeyColumns,
  checkNoAccessorColumns,
  checkSinglePrimaryKey,
} from './repository/repository-boot-checks.js';
import { RowScopeBootException } from './row-scope/exceptions/row-scope-boot.exception.js';
import { isRowScopeScoped } from './row-scope/interfaces/row-scope-registration.interface.js';
import {
  checkDeclarationCompleteness,
  checkEagerRelationsIntoScoped,
  checkRelationsIntoScoped,
  findRelationsIntoScoped,
} from './row-scope/row-scope-boot-checks.js';
import {
  REPOSITORY_REGISTRY,
  type RepositoryRegistryService,
} from './services/repository-registry.service.js';
import { WritePolicyBootException } from './write-policy/exceptions/write-policy-boot.exception.js';
import {
  checkNoSoftDeleteOnAppendOnly,
  checkWritePolicyCompleteness,
} from './write-policy/write-policy-boot-checks.js';

/**
 * Every repository `RepositoryModule.forRoot()` registered, by key, provided
 * once they are bound and checked. `RepositoryModule.forFeature()` hands
 * repositories out from it, so none leaves before then.
 *
 * The description is what Nest names when a module imports `forFeature()`
 * without `forRoot()`.
 */
export const REPOSITORY_BINDING = Symbol(
  'RepositoryModule.forRoot() binding — import RepositoryModule.forRoot()',
);

/**
 * The value `REPOSITORY_BINDING` provides.
 */
export type RepositoryBinding = ReadonlyMap<
  string,
  RepositoryAdapter<PlainLiteralObject>
>;

/**
 * One entity `RepositoryModule.forRoot()` registered, with its adapter's name.
 */
export interface RepositoryBindingEntry {
  readonly adapterName: string;
  readonly options: RepositoryProviderOptions;
}

/**
 * Bind every repository to its declarations, register it, and run every
 * startup check over the whole set.
 *
 * Runs once, synchronously, while the module is compiled, so a failure stops
 * the application before anything can read through an unchecked repository.
 * Row scope resolvers are attached by providers of their own: a request-scoped
 * resolver anywhere in this provider's dependencies would keep it from running
 * at all.
 */
export function bindRepositories(params: {
  entries: RepositoryBindingEntry[];
  repos: unknown[];
  moduleOptions: RepositoryModuleOptionsInterface;
  registry: RepositoryRegistryService;
  reader: FederationReader;
  moduleRef: ModuleRef;
}): RepositoryBinding {
  const { entries, repos, moduleOptions, registry, reader, moduleRef } = params;

  // Two forRoot() calls, identical or not, make two global registries, each
  // checking only its own entities.
  const registries = moduleRef.get(REPOSITORY_REGISTRY, {
    strict: false,
    each: true,
  });
  if (registries.length > 1) {
    throw new RepositoryBootException([
      'RepositoryModule.forRoot() is imported more than once. Import it once, ' +
        "in the application's root module, with every entity.",
    ]);
  }

  // Anything else would carry none of the declarations, and nothing could
  // check it, so it is refused rather than handed out.
  const adapters = repos.filter(
    (repo): repo is RepositoryAdapter<PlainLiteralObject> =>
      repo instanceof RepositoryAdapter,
  );
  if (adapters.length !== repos.length) {
    throw new RepositoryBootException(
      entries
        .filter((_entry, index) => !(repos[index] instanceof RepositoryAdapter))
        .map(
          ({ adapterName, options }) =>
            `Adapter "${adapterName}" registered "${options.key}" with a ` +
            'repository that does not extend RepositoryAdapter.',
        ),
    );
  }

  registry.register(
    entries.map(({ options }, index) => ({
      key: options.key,
      entityName: adapters[index].metadata.name,
      urn: adapters[index].metadata.urn,
      adapter: adapters[index],
    })),
  );

  const scopedUrns = new Set(
    entries.flatMap(({ options }, index) =>
      isRowScopeScoped(options.rowScope) ? [adapters[index].metadata.urn] : [],
    ),
  );

  const governedUrns = new Set(
    entries.flatMap(({ options }, index) =>
      isAuthorityGoverned(options.authority)
        ? [adapters[index].metadata.urn]
        : [],
    ),
  );

  const maxKeys =
    moduleOptions.federation?.maxKeys ?? FEDERATION_DEFAULT_MAX_KEYS;
  if (!Number.isInteger(maxKeys) || maxKeys < 1) {
    throw new RepositoryBootException([
      `federation.maxKeys must be a whole number of at least 1, not ${maxKeys}.`,
    ]);
  }

  const adaptersByUrn = new Map(
    adapters.map((adapter) => [adapter.metadata.urn, adapter]),
  );

  const registered = new Map(
    entries.map(({ options }, index) => [
      options.key,
      { options, adapter: adapters[index] },
    ]),
  );

  const relationFailures: string[] = [];
  const activityFailures: string[] = [];
  entries.forEach(({ options }, index) => {
    const adapter = adapters[index];
    const activity = activityBindingOf(options, adapter, registered);
    activityFailures.push(...activity.failures);
    const federated = federatedRelationsOf(
      options.key,
      adapter.metadata,
      options.relations,
    );
    const cascade = cascadeRelationsOf(
      options.key,
      adapter.metadata,
      options.relations,
      adaptersByUrn,
    );
    relationFailures.push(...federated.failures, ...cascade.failures);

    bindRepository(adapter, {
      rowScope: options.rowScope,
      authority: options.authority,
      hooks: options.hooks,
      writePolicy: options.writePolicy,
      allowEagerRelations: options.allowEagerRelations,
      relationsIntoScoped: findRelationsIntoScoped(
        adapter.metadata,
        scopedUrns,
        adaptersByUrn,
      ),
      relationsIntoGoverned: findRelationsIntoGoverned(
        adapter.metadata,
        governedUrns,
        adaptersByUrn,
      ),
      relatedKeys: new Map(
        (adapter.metadata.relations ?? []).flatMap(({ name, targetUrn }) => {
          const related = registry.getByUrn(targetUrn);
          return related ? [[name, related.key] as const] : [];
        }),
      ),
      federation: federated.relations.size
        ? { reader, relations: federated.relations, maxKeys }
        : undefined,
      cascade: cascade.relations,
      activity: activity.binding,
    });
  });

  const repositoryFailures = [
    ...checkSinglePrimaryKey(adapters),
    ...checkColumnsAreNotRelations(adapters),
    ...checkForeignKeyColumns(adapters),
    ...checkNoAccessorColumns(adapters),
    ...relationFailures,
    ...checkCascadeCycles(adapters),
    ...checkFederatedRelations(adapters, registry),
  ];
  if (repositoryFailures.length > 0) {
    throw new RepositoryBootException(repositoryFailures);
  }

  const rowScopeFailures = [
    ...checkRelationsIntoScoped(adapters),
    ...checkEagerRelationsIntoScoped(adapters),
    ...(moduleOptions.requireRowScopeDeclaration
      ? checkDeclarationCompleteness(adapters)
      : []),
  ];
  if (rowScopeFailures.length > 0) {
    throw new RowScopeBootException(rowScopeFailures);
  }

  const writePolicyFailures = [
    ...checkNoSoftDeleteOnAppendOnly(adapters),
    ...checkCascadeTargets(adapters),
    ...(moduleOptions.requireWritePolicyDeclaration
      ? checkWritePolicyCompleteness(adapters)
      : []),
  ];
  if (writePolicyFailures.length > 0) {
    throw new WritePolicyBootException(writePolicyFailures);
  }

  if (activityFailures.length > 0) {
    throw new ActivityBootException(activityFailures);
  }

  const authorityFailures = [
    ...checkEagerRelationsIntoGoverned(adapters),
    ...(moduleOptions.authority?.required
      ? checkAuthorityDeclarationCompleteness(adapters)
      : []),
  ];
  if (authorityFailures.length > 0) {
    throw new AuthorityBootException(authorityFailures);
  }

  const hookFailures = [...checkHooksUsable(adapters, moduleRef)];
  if (hookFailures.length > 0) {
    throw new HookBootException(hookFailures);
  }

  return new Map(
    entries.map(({ options }, index) => [options.key, adapters[index]]),
  );
}
