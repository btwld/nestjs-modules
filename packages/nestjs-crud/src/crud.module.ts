import { DynamicModule, Module, PlainLiteralObject } from '@nestjs/common';

import { RepositoryModule } from '@concepta/nestjs-repository';

import {
  createCrudFeatureRequestPolicyProvider,
  CrudAsyncOptions,
  CrudModuleClass,
  CrudOptions,
} from './crud.module-definition.js';
import { CrudModuleForFeatureOptionsInterface } from './infrastructure/config/interfaces/crud-module-for-feature-options.interface.js';
import { CrudAdapterResolver } from './infrastructure/resolvers/crud-adapter.resolver.js';
import { ConfigurableCrudBuilder } from './infrastructure/utils/configurable-crud.builder.js';
import { getCrudRepositoryKey } from './infrastructure/utils/get-crud-repository-key.js';

@Module({})
export class CrudModule extends CrudModuleClass {
  /**
   * Registers CRUD in one module. Its `requestPolicy` decides the requests
   * of the controllers declared in the module importing it, instead of the
   * root's. It does not reach the controllers of a `forFeature()` imported
   * beside it: give that `forFeature()` its own `requestPolicy`.
   */
  static register(options: CrudOptions): DynamicModule {
    return super.register(options);
  }

  static registerAsync(options: CrudAsyncOptions): DynamicModule {
    return super.registerAsync(options);
  }

  static forRoot(options: CrudOptions): DynamicModule {
    return super.register({ ...options, global: true });
  }

  static forRootAsync(options: CrudAsyncOptions): DynamicModule {
    return super.registerAsync({ ...options, global: true });
  }

  /**
   * Builds one entity's CRUD controller in a module of its own. Its
   * controllers run the `requestPolicy` given here, else the root's.
   */
  static forFeature<Entity extends PlainLiteralObject = PlainLiteralObject>(
    options: CrudModuleForFeatureOptionsInterface<Entity>,
  ): DynamicModule {
    const builder = new ConfigurableCrudBuilder<Entity>(options.crud);
    const { providers, controllers } = builder.build();
    const repositoryKey = getCrudRepositoryKey(options.crud);

    return {
      module: CrudModule,
      imports: repositoryKey
        ? [RepositoryModule.forFeature([repositoryKey])]
        : [],
      // The default resolver is built here too, so every route asks this
      // module's policy.
      providers: [
        ...providers,
        ...(providers.includes(CrudAdapterResolver)
          ? []
          : [CrudAdapterResolver]),
        createCrudFeatureRequestPolicyProvider(options.requestPolicy),
      ],
      exports: providers,
      controllers: Object.values(controllers),
    };
  }
}
