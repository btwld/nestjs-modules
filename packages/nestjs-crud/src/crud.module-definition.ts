import {
  ConfigurableModuleBuilder,
  type DynamicModule,
  Logger,
  type Provider,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR, DiscoveryModule } from '@nestjs/core';

import {
  createSettingsProvider,
  type ModuleOptionsSettingsInterface,
} from '@concepta/nestjs-core';

import {
  CRUD_MODULE_SETTINGS_TOKEN,
  CRUD_NO_REQUEST_POLICY_WARNING,
  CRUD_REQUEST_POLICY_TOKEN,
  CRUD_ROOT_REQUEST_POLICY_TOKEN,
  CRUD_ROOT_SETTINGS_TOKEN,
} from './crud.constants.js';
import { crudDefaultConfig } from './infrastructure/config/crud-default.config.js';
import { type CrudModuleOptionsExtrasInterface } from './infrastructure/config/interfaces/crud-module-options-extras.interface.js';
import { type CrudModuleOptionsInterface } from './infrastructure/config/interfaces/crud-module-options.interface.js';
import { type CrudModuleSettingsInterface } from './infrastructure/config/interfaces/crud-module-settings.interface.js';
import { CrudSettingsException } from './infrastructure/exceptions/crud-settings.exception.js';
import { CrudContextOverlay } from './infrastructure/interceptors/crud-context.overlay.js';
import { CrudAllowAllPolicy } from './infrastructure/policies/crud-allow-all.policy.js';
import { type CrudRequestPolicyInterface } from './infrastructure/policies/interfaces/crud-request-policy.interface.js';
import { CrudAdapterResolver } from './infrastructure/resolvers/crud-adapter.resolver.js';
import { CrudOperationResolver } from './infrastructure/resolvers/crud-operation.resolver.js';
import { CrudAdapterRegistrationCheck } from './infrastructure/services/crud-adapter-registration.check.js';
import { CrudMetaview } from './infrastructure/services/crud-metaview.service.js';
import { CrudRouteColumnsCheck } from './infrastructure/services/crud-route-columns.check.js';
import { isMaxLimit } from './infrastructure/utils/is-max-limit.util.js';

const RAW_OPTIONS_TOKEN = Symbol('__CRUD_MODULE_RAW_OPTIONS_TOKEN__');

export const {
  ConfigurableModuleClass: CrudModuleClass,
  OPTIONS_TYPE: CRUD_OPTIONS_TYPE,
  ASYNC_OPTIONS_TYPE: CRUD_ASYNC_OPTIONS_TYPE,
} = new ConfigurableModuleBuilder<CrudModuleOptionsInterface>({
  moduleName: 'Crud',
  optionsInjectionToken: RAW_OPTIONS_TOKEN,
})
  .setExtras<CrudModuleOptionsExtrasInterface>(
    { global: false },
    definitionTransform,
  )
  .build();

export type CrudOptions = Omit<typeof CRUD_OPTIONS_TYPE, 'global'>;
export type CrudAsyncOptions = Omit<typeof CRUD_ASYNC_OPTIONS_TYPE, 'global'>;

function definitionTransform(
  definition: DynamicModule,
  extras: CrudModuleOptionsExtrasInterface,
): DynamicModule {
  const { providers = [] } = definition;
  const { global = false, imports } = extras;

  return {
    ...definition,
    global,
    imports: createCrudImports({ imports }),
    providers: [
      ...createCrudProviders({ providers }),
      // Only forRoot's settings are read: every other CRUD module takes
      // them, so a route's settings never depend on which module's context
      // overlay runs first.
      global ? createCrudSettingsProvider() : createCrudRootSettingsReader(),
      ...(global
        ? [
            createCrudRootRequestPolicyProvider(),
            {
              provide: CRUD_ROOT_SETTINGS_TOKEN,
              useExisting: CRUD_MODULE_SETTINGS_TOKEN,
            },
          ]
        : []),
    ],
    exports: [
      ConfigModule,
      RAW_OPTIONS_TOKEN,
      ...createCrudExports(),
      ...(global
        ? [CRUD_ROOT_REQUEST_POLICY_TOKEN, CRUD_ROOT_SETTINGS_TOKEN]
        : []),
    ],
  };
}

/**
 * The settings of a CRUD module that isn't `forRoot()`: forRoot's, else the
 * defaults. Its own options' settings are never read.
 */
function createCrudRootSettingsReader(): Provider {
  return {
    provide: CRUD_MODULE_SETTINGS_TOKEN,
    inject: [
      { token: CRUD_ROOT_SETTINGS_TOKEN, optional: true },
      crudDefaultConfig.KEY,
    ],
    useFactory: (
      root: CrudModuleSettingsInterface | undefined,
      defaults: CrudModuleSettingsInterface | undefined,
    ) => root ?? assertCrudSettings(defaults ?? {}),
  };
}

const logger = new Logger('CrudModule');

/** The policy used when none is given anywhere: every request runs. */
function noRequestPolicy(): CrudRequestPolicyInterface {
  logger.warn(CRUD_NO_REQUEST_POLICY_WARNING);
  return new CrudAllowAllPolicy();
}

/** The policy `forRoot()` was given, for every module registering CRUD. */
function createCrudRootRequestPolicyProvider(): Provider {
  return {
    provide: CRUD_ROOT_REQUEST_POLICY_TOKEN,
    inject: [RAW_OPTIONS_TOKEN],
    useFactory: (options: CrudModuleOptionsInterface) =>
      options.requestPolicy ?? noRequestPolicy(),
  };
}

export function createCrudImports(
  overrides?: CrudOptions,
): DynamicModule['imports'] {
  const imports = [ConfigModule.forFeature(crudDefaultConfig), DiscoveryModule];

  if (overrides?.imports?.length) {
    return [...imports, ...overrides.imports];
  } else {
    return imports;
  }
}

export function createCrudExports() {
  return [
    CRUD_MODULE_SETTINGS_TOKEN,
    CRUD_REQUEST_POLICY_TOKEN,
    CrudContextOverlay,
    CrudMetaview,
    CrudAdapterResolver,
    CrudOperationResolver,
  ];
}

export function createCrudProviders(options: {
  providers?: Provider[];
}): Provider[] {
  const { providers = [] } = options;

  return [
    ...providers,
    CrudContextOverlay,
    CrudMetaview,
    CrudAdapterResolver,
    CrudOperationResolver,
    CrudRouteColumnsCheck,
    CrudAdapterRegistrationCheck,
    // A module's own policy, else the root's — injected, so it is built
    // first — and only with neither does every request run.
    {
      provide: CRUD_REQUEST_POLICY_TOKEN,
      inject: [
        RAW_OPTIONS_TOKEN,
        { token: CRUD_ROOT_REQUEST_POLICY_TOKEN, optional: true },
      ],
      useFactory: (
        options: CrudModuleOptionsInterface,
        root?: CrudRequestPolicyInterface,
      ) => options.requestPolicy ?? root ?? noRequestPolicy(),
    },
    { provide: APP_INTERCEPTOR, useClass: CrudContextOverlay },
  ];
}

/**
 * The policy a `forFeature()` module's resolvers ask: the one it was given,
 * else the root's. A `forFeature()` module needs `forRoot()`, so the root's
 * is always there.
 */
export function createCrudFeatureRequestPolicyProvider(
  requestPolicy?: CrudRequestPolicyInterface,
): Provider {
  return {
    provide: CRUD_REQUEST_POLICY_TOKEN,
    inject: [CRUD_ROOT_REQUEST_POLICY_TOKEN],
    useFactory: (root: CrudRequestPolicyInterface) => requestPolicy ?? root,
  };
}

export function createCrudSettingsProvider(
  optionsOverrides?: CrudOptions,
): Provider {
  return createSettingsProvider<
    CrudModuleSettingsInterface,
    CrudModuleOptionsInterface &
      ModuleOptionsSettingsInterface<CrudModuleSettingsInterface>
  >({
    settingsToken: CRUD_MODULE_SETTINGS_TOKEN,
    optionsToken: RAW_OPTIONS_TOKEN,
    settingsKey: crudDefaultConfig.KEY,
    optionsOverrides: {
      ...optionsOverrides,
      // The effective settings, checked before any CRUD module runs.
      settingsTransform: (settings, defaultSettings) =>
        assertCrudSettings(settings ?? defaultSettings ?? {}),
    },
  });
}

/**
 * Refuses, at startup, settings a CRUD module cannot run with.
 *
 * @param settings - the module's effective settings
 */
function assertCrudSettings(
  settings: CrudModuleSettingsInterface,
): CrudModuleSettingsInterface {
  if (settings.maxLimit !== undefined && !isMaxLimit(settings.maxLimit)) {
    throw new CrudSettingsException({
      message: `Invalid maxLimit ${String(settings.maxLimit)} in CRUD settings: a positive whole number or false expected`,
    });
  }
  return settings;
}
