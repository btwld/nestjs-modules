import { covers } from '@tsyche/assurance-ledger/covers';
import { z } from 'zod';

import {
  Controller,
  Inject,
  PlainLiteralObject,
  Req,
  RequestMethod,
  SetMetadata,
  Type,
} from '@nestjs/common';
import {
  METHOD_METADATA,
  PATH_METADATA,
  ROUTE_ARGS_METADATA,
} from '@nestjs/common/constants.js';

import { Ctx, Operation } from '@bitwild/nestjs-core';
import { getTransactionalOptions } from '@bitwild/nestjs-repository';

import { CrudUpdateHandler } from '../../../application/commands/handlers/crud-update.handler.js';
import { CrudUpdateCommand } from '../../../application/commands/impl/crud-update.command.js';
import { CrudListHandler } from '../../../application/queries/handlers/crud-list.handler.js';
import { CrudListQuery } from '../../../application/queries/impl/crud-list.query.js';
import {
  ConfigurableCrudOptionsTransformer,
  MethodHandler,
} from '../../../crud.types.js';
import { CrudAdapter } from '../../adapters/crud.adapter.js';
import { CrudController } from '../../decorators/controller/crud-controller.decorator.js';
import { CrudCreate } from '../../decorators/operations/crud-create.decorator.js';
import { CrudList } from '../../decorators/operations/crud-list.decorator.js';
import { CrudRead } from '../../decorators/operations/crud-read.decorator.js';
import { CrudUpdate } from '../../decorators/operations/crud-update.decorator.js';
import { CrudBody } from '../../decorators/params/crud-body.decorator.js';
import { CrudEntity } from '../../decorators/routes/crud-entity.decorator.js';
import { CrudDecoratorException } from '../../exceptions/crud-decorator.exception.js';
import { CrudCtx } from '../../interceptors/crud-context.overlay.js';
import { CrudContextInterface } from '../../interceptors/interfaces/crud-context.interface.js';
import { CrudAdapterResolver } from '../../resolvers/crud-adapter.resolver.js';
import { CrudResolverInterface } from '../../resolvers/interfaces/crud-resolver.interface.js';
import { CrudMetaview } from '../../services/crud-metaview.service.js';
import { ConfigurableCrudBuilder } from '../configurable-crud.builder.js';
import { CrudOperationOptions } from '../crud-operation-options.type.js';
import { ConfigurableCrudGeneratedOptions } from '../interfaces/configurable-crud-options.interface.js';

interface TestEntity {
  id: string;
  name: string;
}

describe('ConfigurableCrudBuilder', () => {
  describe('build() - Path 1: Pre-decorated class', () => {
    it('should extract providers from a pre-decorated controller', () => {
      @CrudController({
        path: 'decorated',
        entity: 'Decorated',
      })
      class DecoratedController {
        constructor(
          @Inject(CrudAdapterResolver)
          protected readonly crudResolver: CrudResolverInterface,
        ) {}

        @CrudList()
        async list(@Ctx(CrudCtx) ctx: CrudContextInterface<TestEntity>) {
          return this.crudResolver.list(ctx);
        }

        @CrudRead()
        async read(@Ctx(CrudCtx) ctx: CrudContextInterface<TestEntity>) {
          return this.crudResolver.read(ctx);
        }

        @CrudCreate()
        async create(
          @Ctx(CrudCtx) ctx: CrudContextInterface<TestEntity>,
          @CrudBody() dto: TestEntity,
        ) {
          return this.crudResolver.create(ctx, dto);
        }
      }

      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: { class: DecoratedController },
      });

      const result = builder.build();

      expect(result.controllers['DecoratedController']).toBe(
        DecoratedController,
      );
      expect(result.providers.length).toBeGreaterThanOrEqual(3);
      expect(result.adapters['CrudAdapter']).toBe(CrudAdapter);
      expect(result.queryHandlers['Decorated_list_Handler']).toBeDefined();
      expect(result.queryHandlers['Decorated_read_Handler']).toBeDefined();
      expect(result.commandHandlers['Decorated_create_Handler']).toBeDefined();
    });

    it(
      'should throw when entity metadata is missing',
      covers('CRUD-INV-014', () => {
        // Controller without @CrudController decorator → no entity metadata
        class BareController {
          async list() {
            return [];
          }
        }

        const builder = new ConfigurableCrudBuilder<TestEntity>({
          controller: { class: BareController },
        });

        expect(() => builder.build()).toThrow(
          'Controller BareController must have @CrudEntity or @CrudController with entity specified',
        );
      }),
    );

    it(
      'should throw when @CrudEntity is applied without @CrudController',
      covers('CRUD-INV-015', () => {
        // Realistic mistake: @CrudEntity alone never applies @CrudInit, so no
        // query/command classes get resolved and no adapter is registered —
        // this would otherwise boot clean and 500 on every request.
        @Controller('entity-only')
        @CrudEntity('TestEntity')
        class EntityOnlyController {
          @CrudList()
          async list(@Ctx(CrudCtx) ctx: CrudContextInterface<TestEntity>) {
            return ctx;
          }
        }

        const builder = new ConfigurableCrudBuilder<TestEntity>({
          controller: { class: EntityOnlyController },
        });

        expect(() => builder.build()).toThrow(CrudDecoratorException);
      }),
    );
  });

  describe('build() - Path 2: Generated controller', () => {
    it('should return providers array with adapter and handlers', () => {
      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',
        },
        operations: [
          { operation: Operation.List },
          { operation: Operation.Create },
        ],
      });

      const result = builder.build();

      // providers includes adapter provider + all handlers
      expect(result.providers).toBeInstanceOf(Array);
      expect(result.providers.length).toBe(3); // 1 adapter + 2 handlers
    });

    it('should return controllers map with generated controller', () => {
      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',
        },
        operations: [{ operation: Operation.List }],
      });

      const result = builder.build();

      expect(result.controllers['TestEntityController']).toBeDefined();
      expect(result.controllers['TestEntityController'].name).toBe(
        'TestEntityController',
      );
    });

    it('should return queries map with query classes for read operations', () => {
      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',
        },
        operations: [
          { operation: Operation.List },
          { operation: Operation.Read },
        ],
      });

      const result = builder.build();

      expect(result.queries['TestEntityCrudListQuery']).toBeDefined();
      expect(result.queries['TestEntityCrudListQuery'].name).toBe(
        'TestEntityCrudListQuery',
      );
      expect(result.queries['TestEntityCrudReadQuery']).toBeDefined();
      expect(result.queries['TestEntityCrudReadQuery'].name).toBe(
        'TestEntityCrudReadQuery',
      );
    });

    it('should return queryHandlers map with handler classes for read operations', () => {
      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',
        },
        operations: [
          { operation: Operation.List },
          { operation: Operation.Read },
        ],
      });

      const result = builder.build();

      expect(result.queryHandlers['TestEntity_list_Handler']).toBeDefined();
      expect(result.queryHandlers['TestEntity_list_Handler'].name).toBe(
        'TestEntity_list_Handler',
      );
      expect(result.queryHandlers['TestEntity_read_Handler']).toBeDefined();
      expect(result.queryHandlers['TestEntity_read_Handler'].name).toBe(
        'TestEntity_read_Handler',
      );
    });

    it('should return commands map with command classes for write operations', () => {
      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',
        },
        operations: [
          { operation: Operation.Create },
          { operation: Operation.Update },
          { operation: Operation.Delete },
          { operation: Operation.SoftDelete },
        ],
      });

      const result = builder.build();

      expect(result.commands['TestEntityCrudCreateCommand']).toBeDefined();
      expect(result.commands['TestEntityCrudCreateCommand'].name).toBe(
        'TestEntityCrudCreateCommand',
      );
      expect(result.commands['TestEntityCrudUpdateCommand']).toBeDefined();
      expect(result.commands['TestEntityCrudUpdateCommand'].name).toBe(
        'TestEntityCrudUpdateCommand',
      );
      expect(result.commands['TestEntityCrudDeleteCommand']).toBeDefined();
      expect(result.commands['TestEntityCrudDeleteCommand'].name).toBe(
        'TestEntityCrudDeleteCommand',
      );
      expect(result.commands['TestEntityCrudSoftDeleteCommand']).toBeDefined();
      expect(result.commands['TestEntityCrudSoftDeleteCommand'].name).toBe(
        'TestEntityCrudSoftDeleteCommand',
      );
    });

    it('should return commandHandlers map with handler classes for write operations', () => {
      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',
        },
        operations: [
          { operation: Operation.Create },
          { operation: Operation.Update },
          { operation: Operation.Delete },
          { operation: Operation.SoftDelete },
        ],
      });

      const result = builder.build();

      expect(result.commandHandlers['TestEntity_create_Handler']).toBeDefined();
      expect(result.commandHandlers['TestEntity_create_Handler'].name).toBe(
        'TestEntity_create_Handler',
      );
      expect(result.commandHandlers['TestEntity_update_Handler']).toBeDefined();
      expect(result.commandHandlers['TestEntity_update_Handler'].name).toBe(
        'TestEntity_update_Handler',
      );
      expect(result.commandHandlers['TestEntity_delete_Handler']).toBeDefined();
      expect(result.commandHandlers['TestEntity_delete_Handler'].name).toBe(
        'TestEntity_delete_Handler',
      );
      expect(
        result.commandHandlers['TestEntity_softDelete_Handler'],
      ).toBeDefined();
      expect(result.commandHandlers['TestEntity_softDelete_Handler'].name).toBe(
        'TestEntity_softDelete_Handler',
      );
    });

    it('should return adapters map with adapter class', () => {
      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',
        },
        operations: [{ operation: Operation.List }],
      });

      const result = builder.build();

      expect(result.adapters['CrudAdapter']).toBe(CrudAdapter);
    });

    it('should use controller name for class naming when provided', () => {
      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',
          name: 'CustomName',
        },
        operations: [{ operation: Operation.List }],
      });

      const result = builder.build();

      // Controller still uses entity for class name
      expect(result.controllers['TestEntityController']).toBeDefined();

      // Queries and handlers use the custom name
      expect(result.queries['CustomNameCrudListQuery']).toBeDefined();
      expect(result.queryHandlers['CustomName_list_Handler']).toBeDefined();
    });

    it('should support custom method names for operations', () => {
      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',
        },
        operations: [{ operation: Operation.List, methodName: 'findAll' }],
      });

      const result = builder.build();

      expect(result.queryHandlers['TestEntity_findAll_Handler']).toBeDefined();
      expect(result.queryHandlers['TestEntity_findAll_Handler'].name).toBe(
        'TestEntity_findAll_Handler',
      );
    });

    it('should generate all 9 operations', () => {
      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',
        },
        operations: [
          { operation: Operation.List },
          { operation: Operation.Read },
          { operation: Operation.Create },
          { operation: Operation.CreateBatch },
          { operation: Operation.Update },
          { operation: Operation.Replace },
          { operation: Operation.Delete },
          { operation: Operation.SoftDelete },
          { operation: Operation.Restore },
        ],
      });

      const result = builder.build();

      // All 9 handlers
      expect(result.providers.length).toBe(10); // 1 adapter + 9 handlers

      // Read operations → queries
      expect(result.queries['TestEntityCrudListQuery']).toBeDefined();
      expect(result.queries['TestEntityCrudReadQuery']).toBeDefined();

      // Write operations → commands
      expect(result.commands['TestEntityCrudCreateCommand']).toBeDefined();
      expect(result.commands['TestEntityCrudCreateBatchCommand']).toBeDefined();
      expect(result.commands['TestEntityCrudUpdateCommand']).toBeDefined();
      expect(result.commands['TestEntityCrudReplaceCommand']).toBeDefined();
      expect(result.commands['TestEntityCrudDeleteCommand']).toBeDefined();
      expect(result.commands['TestEntityCrudSoftDeleteCommand']).toBeDefined();
      expect(result.commands['TestEntityCrudRestoreCommand']).toBeDefined();
    });

    it('should use custom resolver when specified', () => {
      class CustomResolver implements CrudResolverInterface {
        static decorateQueryHandler = vi.fn();
        static decorateCommandHandler = vi.fn();
        list = vi.fn();
        read = vi.fn();
        create = vi.fn();
        createBatch = vi.fn();
        update = vi.fn();
        replace = vi.fn();
        delete = vi.fn();
        softDelete = vi.fn();
        restore = vi.fn();
      }

      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',

          resolver: CustomResolver,
        },
        operations: [{ operation: Operation.List }],
      });

      const result = builder.build();

      expect(result.controllers['TestEntityController']).toBeDefined();
    });
  });

  describe('build() - Path 3: Hybrid', () => {
    it(
      'should augment existing methods and add new ones',
      covers('CRUD-FEAT-032', () => {
        @CrudController({
          path: 'hybrid',
          entity: 'Hybrid',
        })
        class HybridController {
          constructor(
            @Inject(CrudAdapterResolver)
            protected readonly crudResolver: CrudResolverInterface,
          ) {}

          @CrudList()
          async list(@Ctx(CrudCtx) ctx: CrudContextInterface<TestEntity>) {
            return this.crudResolver.list(ctx);
          }
        }

        const builder = new ConfigurableCrudBuilder<TestEntity>({
          controller: { class: HybridController },
          operations: [
            // Augment existing method
            { operation: Operation.List },
            // Add new method
            { operation: Operation.Create },
          ],
        });

        const result = builder.build();

        expect(result.controllers['HybridController']).toBe(HybridController);
        expect(result.queryHandlers['Hybrid_list_Handler']).toBeDefined();
        expect(result.commandHandlers['Hybrid_create_Handler']).toBeDefined();
      }),
    );

    it(
      'should throw when method exists with mismatched operation',
      covers('CRUD-INV-017', () => {
        @CrudController({
          path: 'conflict',
          entity: 'Conflict',
        })
        class ConflictController {
          constructor(
            @Inject(CrudAdapterResolver)
            protected readonly crudResolver: CrudResolverInterface,
          ) {}

          @CrudList()
          async list(@Ctx(CrudCtx) ctx: CrudContextInterface<TestEntity>) {
            return this.crudResolver.list(ctx);
          }
        }

        const builder = new ConfigurableCrudBuilder<TestEntity>({
          controller: { class: ConflictController },
          operations: [
            // "list" method exists but is decorated with List, not Read
            { operation: Operation.Read, methodName: 'list' },
          ],
        });

        expect(() => builder.build()).toThrow(
          /Method "list" on ConflictController is decorated with operation "list" but operations array specifies "read"/,
        );
      }),
    );

    it(
      'should throw when entity metadata is missing',
      covers('CRUD-INV-014', () => {
        // Controller without @CrudController decorator → no entity metadata
        class BareController {
          async list() {
            return [];
          }
        }

        const builder = new ConfigurableCrudBuilder<TestEntity>({
          controller: { class: BareController },
          operations: [{ operation: Operation.List }],
        });

        expect(() => builder.build()).toThrow(CrudDecoratorException);
        expect(() => builder.build()).toThrow(
          'Controller BareController must have @CrudEntity or @CrudController with entity specified',
        );
      }),
    );
  });

  describe('setExtras()', () => {
    it(
      'should apply options transform during build',
      covers('CRUD-FEAT-032', () => {
        const builder = new ConfigurableCrudBuilder<TestEntity>({
          controller: {
            path: 'test-entity',
            entity: 'TestEntity',
          },
          operations: [{ operation: Operation.List }],
        });

        const transform: ConfigurableCrudOptionsTransformer<
          TestEntity,
          PlainLiteralObject
        > = vi.fn((options) => options);
        builder.setExtras({ customPath: 'custom' }, transform);

        const result = builder.build();

        expect(result.controllers['TestEntityController']).toBeDefined();
      }),
    );
  });

  describe('the options each path applies', () => {
    const PROBE = 'crud-builder-spec:probe';
    const probe = (value: string) => SetMetadata(PROBE, value);
    const metaview = new CrudMetaview<TestEntity>();

    @CrudController({ path: 'applied', entity: 'Applied' })
    class AppliedBase {
      constructor(
        @Inject(CrudAdapterResolver)
        protected readonly crudResolver: CrudResolverInterface,
      ) {}
    }

    it(
      'applies the controller’s extraDecorators to a pre-decorated class',
      covers('CRUD-SEC-029', () => {
        class Decorated extends AppliedBase {
          @CrudList()
          async list(@Ctx(CrudCtx) ctx: CrudContextInterface<TestEntity>) {
            return this.crudResolver.list(ctx);
          }
        }

        new ConfigurableCrudBuilder<TestEntity>({
          controller: { class: Decorated, extraDecorators: [probe('class')] },
        }).build();

        expect(Reflect.getMetadata(PROBE, Decorated)).toEqual('class');
      }),
    );

    it(
      'applies the controller’s extraDecorators to a hybrid class',
      covers('CRUD-SEC-029', () => {
        class Hybrid extends AppliedBase {}

        new ConfigurableCrudBuilder<TestEntity>({
          controller: { class: Hybrid, extraDecorators: [probe('class')] },
          operations: [{ operation: Operation.List }],
        }).build();

        expect(Reflect.getMetadata(PROBE, Hybrid)).toEqual('class');
      }),
    );

    it(
      'applies the extraDecorators setExtras adds to a generated class',
      covers('CRUD-SEC-029', () => {
        const generated: ConfigurableCrudGeneratedOptions<TestEntity> = {
          controller: { path: 'generated', entity: 'Generated' },
          operations: [{ operation: Operation.List }],
        };
        const { controllers } = new ConfigurableCrudBuilder<TestEntity>(
          generated,
        )
          .setExtras({}, () => ({
            ...generated,
            controller: {
              ...generated.controller,
              extraDecorators: [probe('class')],
            },
          }))
          .build();

        expect(
          Reflect.getMetadata(PROBE, controllers['GeneratedController']),
        ).toEqual('class');
      }),
    );

    describe('a hybrid entry for a method the class already has', () => {
      class OwnCommand extends CrudUpdateCommand<TestEntity> {}
      class MethodCommand extends CrudUpdateCommand<TestEntity> {}

      function hybrid(entry: Partial<CrudOperationOptions<TestEntity>>) {
        class Existing extends AppliedBase {
          @CrudUpdate({
            command: MethodCommand,
            request: { requireVersion: true },
          })
          async update(
            @Ctx(CrudCtx) ctx: CrudContextInterface<TestEntity>,
            @CrudBody() dto: TestEntity,
          ) {
            return this.crudResolver.update(ctx, dto);
          }
        }

        new ConfigurableCrudBuilder<TestEntity>({
          controller: { class: Existing },
          operations: [{ ...entry, operation: Operation.Update }],
        }).build();

        return { target: Existing, method: Existing.prototype.update };
      }

      it(
        'applies its extraDecorators',
        covers('CRUD-SEC-029', () => {
          const { method } = hybrid({ extraDecorators: [probe('method')] });

          expect(Reflect.getMetadata(PROBE, method)).toEqual('method');
        }),
      );

      it(
        'applies its requireVersion',
        covers('CRUD-SEC-029', () => {
          const { target, method } = hybrid({
            request: { requireVersion: false },
          });

          expect(metaview.getRequireVersion(target, method)).toEqual(false);
        }),
      );

      it(
        'applies its validation',
        covers('CRUD-SEC-029', () => {
          const { target, method } = hybrid({
            request: { validation: { transform: false } },
          });

          expect(metaview.getValidationOptions(target, method)).toEqual({
            transform: false,
          });
        }),
      );

      it(
        'applies its path',
        covers('CRUD-SEC-029', () => {
          const { method } = hybrid({ path: 'other/:id' });

          expect(Reflect.getMetadata(PATH_METADATA, method)).toEqual(
            'other/:id',
          );
          expect(Reflect.getMetadata(METHOD_METADATA, method)).toEqual(
            RequestMethod.PATCH,
          );
        }),
      );

      it(
        'applies its command class',
        covers('CRUD-SEC-029', () => {
          const { method } = hybrid({ command: OwnCommand });

          expect(metaview.getCommand(method)?.resolved).toBe(OwnCommand);
        }),
      );

      const schema = z.object({ name: z.string() });

      test.for([
        {
          name: 'request.body',
          entry: { request: { body: schema } },
          read: (target: Type, method: MethodHandler) =>
            metaview.getRequestBody(target, method),
          expected: schema,
        },
        {
          name: 'request.bodyBatch',
          entry: { request: { bodyBatch: schema } },
          read: (target: Type, method: MethodHandler) =>
            metaview.getRequestBodyBatch(target, method),
          expected: schema,
        },
        {
          name: 'response.serialization',
          entry: { response: { serialization: { resource: schema } } },
          read: (target: Type, method: MethodHandler) =>
            metaview.getAllSerializationOptions(target, method),
          expected: { resource: schema },
        },
        {
          name: 'api.operation',
          entry: { api: { operation: { summary: 'given' } } },
          read: (_target: Type, method: MethodHandler): unknown =>
            Reflect.getMetadata('swagger/apiOperation', method)?.summary,
          expected: 'given',
        },
        {
          name: 'api.query',
          entry: { api: { query: [{ name: 'given' }] } },
          read: (_target: Type, method: MethodHandler) =>
            metaview.getApiQueryOptions(method),
          expected: [[{ name: 'given' }]],
        },
        {
          name: 'api.params',
          entry: { api: { params: { name: 'given' } } },
          read: (_target: Type, method: MethodHandler) =>
            metaview.getApiParamsOptions(method)?.at(-1),
          expected: { name: 'given' },
        },
        {
          name: 'api.body',
          entry: { api: { body: { description: 'given' } } },
          read: (_target: Type, method: MethodHandler) =>
            metaview.getApiBodyOptions(method),
          expected: { description: 'given' },
        },
        {
          name: 'api.response',
          entry: { api: { response: { description: 'given' } } },
          read: (_target: Type, method: MethodHandler) =>
            metaview.getApiResponseOptions(method)?.at(-1),
          expected: { description: 'given' },
        },
        {
          name: 'transactional',
          entry: { transactional: { timeout: 1234 } },
          read: (_target: Type, method: MethodHandler) =>
            getTransactionalOptions(method),
          expected: { readOnly: false, timeout: 1234 },
        },
      ])(
        'applies its $name',
        covers('CRUD-SEC-029', ({ entry, read, expected }) => {
          const { target, method } = hybrid(entry);

          expect(read(target, method)).toEqual(expected);
        }),
      );

      it(
        'applies its query class',
        covers('CRUD-SEC-029', () => {
          class OwnQuery extends CrudListQuery<TestEntity> {}
          class ExistingList extends AppliedBase {
            @CrudList()
            async list(@Ctx(CrudCtx) ctx: CrudContextInterface<TestEntity>) {
              return this.crudResolver.list(ctx);
            }
          }

          new ConfigurableCrudBuilder<TestEntity>({
            controller: { class: ExistingList },
            operations: [{ operation: Operation.List, query: OwnQuery }],
          }).build();

          expect(metaview.getQuery(ExistingList.prototype.list)?.resolved).toBe(
            OwnQuery,
          );
        }),
      );

      it(
        'refuses options for a method the class inherits',
        covers('CRUD-SEC-029', () => {
          class Base extends AppliedBase {
            @CrudList()
            async list(@Ctx(CrudCtx) ctx: CrudContextInterface<TestEntity>) {
              return this.crudResolver.list(ctx);
            }
          }
          class Inheriting extends Base {}

          const build = () =>
            new ConfigurableCrudBuilder<TestEntity>({
              controller: { class: Inheriting },
              operations: [
                {
                  operation: Operation.List,
                  extraDecorators: [probe('method')],
                },
              ],
            }).build();

          expect(build).toThrow(CrudDecoratorException);
          expect(build).toThrow(
            'Method "list" on Inheriting is inherited, and the options its ' +
              'operations entry gives are not applied implicitly to an ' +
              'inherited method. Declare the method on Inheriting',
          );
        }),
      );

      it(
        'keeps the method’s own setting for an option it doesn’t give',
        covers('CRUD-SEC-029', () => {
          const { target, method } = hybrid({});

          expect(metaview.getRequireVersion(target, method)).toEqual(true);
          expect(metaview.getCommand(method)?.resolved).toBe(MethodCommand);
        }),
      );

      it(
        'applies its command handler',
        covers('CRUD-SEC-029', () => {
          class OwnHandler extends CrudUpdateHandler<TestEntity> {}
          const { method } = hybrid({ commandHandler: OwnHandler });

          expect(metaview.getCommandHandler(method)?.resolved).toBe(OwnHandler);
        }),
      );

      it(
        'applies its query handler, and binds the context a method leaves unbound',
        covers('CRUD-SEC-029', () => {
          class OwnHandler extends CrudListHandler<TestEntity> {}
          class Unbound extends AppliedBase {
            @CrudList()
            async list(ctx: CrudContextInterface<TestEntity>) {
              return this.crudResolver.list(ctx);
            }
          }

          new ConfigurableCrudBuilder<TestEntity>({
            controller: { class: Unbound },
            operations: [
              { operation: Operation.List, queryHandler: OwnHandler },
            ],
          }).build();

          expect(
            metaview.getQueryHandler(Unbound.prototype.list)?.resolved,
          ).toBe(OwnHandler);
          const args: Record<string, { index: number }> = Reflect.getMetadata(
            ROUTE_ARGS_METADATA,
            Unbound,
            'list',
          );
          expect(Object.values(args).map(({ index }) => index)).toEqual([0]);
        }),
      );

      it(
        'refuses a handler for a method the class inherits',
        covers('CRUD-SEC-029', () => {
          class OwnHandler extends CrudUpdateHandler<TestEntity> {}
          class Base extends AppliedBase {
            @CrudUpdate()
            async update(
              @Ctx(CrudCtx) ctx: CrudContextInterface<TestEntity>,
              @CrudBody() dto: TestEntity,
            ) {
              return this.crudResolver.update(ctx, dto);
            }
          }
          class Inheriting extends Base {}

          expect(() =>
            new ConfigurableCrudBuilder<TestEntity>({
              controller: { class: Inheriting },
              operations: [
                { operation: Operation.Update, commandHandler: OwnHandler },
              ],
            }).build(),
          ).toThrow(CrudDecoratorException);
        }),
      );

      it(
        'keeps the method’s own parameters',
        covers('CRUD-SEC-029', () => {
          class OwnParameters extends AppliedBase {
            @CrudUpdate()
            async update(
              @Ctx(CrudCtx) ctx: CrudContextInterface<TestEntity>,
              @CrudBody({ schema: z.object({ name: z.string() }) })
              dto: TestEntity,
            ) {
              return this.crudResolver.update(ctx, dto);
            }
          }
          const method = OwnParameters.prototype.update;
          const bodyBefore = metaview.getBodyParamOptions(method);

          new ConfigurableCrudBuilder<TestEntity>({
            controller: { class: OwnParameters },
            operations: [{ operation: Operation.Update }],
          }).build();

          expect(metaview.getBodyParamOptions(method)).toEqual(bodyBefore);
          expect(
            Object.keys(
              Reflect.getMetadata(ROUTE_ARGS_METADATA, OwnParameters, 'update'),
            ).length,
          ).toEqual(2);
        }),
      );

      it(
        'binds only the body a method leaves unbound, keeping what it binds first',
        covers('CRUD-SEC-029', () => {
          class OwnContext extends AppliedBase {
            @CrudUpdate()
            async update(@Req() req: unknown, dto: TestEntity) {
              return [req, dto];
            }
          }

          new ConfigurableCrudBuilder<TestEntity>({
            controller: { class: OwnContext },
            operations: [{ operation: Operation.Update }],
          }).build();

          const args: Record<string, { index: number }> = Reflect.getMetadata(
            ROUTE_ARGS_METADATA,
            OwnContext,
            'update',
          );
          expect(
            Object.values(args)
              .map(({ index }) => index)
              .sort(),
          ).toEqual([0, 1]);
          expect(
            metaview.getBodyParamOptions(OwnContext.prototype.update),
          ).toHaveLength(1);
        }),
      );

      it(
        'leaves an inherited method’s parameters as its class declares them',
        covers('CRUD-SEC-029', () => {
          class Base extends AppliedBase {
            @CrudUpdate()
            async update(
              @Ctx(CrudCtx) ctx: CrudContextInterface<TestEntity>,
              @CrudBody({ schema: z.object({ name: z.string() }) })
              dto: TestEntity,
            ) {
              return this.crudResolver.update(ctx, dto);
            }
          }
          class Inheriting extends Base {}
          const bodyBefore = metaview.getBodyParamOptions(
            Base.prototype.update,
          );

          new ConfigurableCrudBuilder<TestEntity>({
            controller: { class: Inheriting },
            operations: [{ operation: Operation.Update }],
          }).build();

          expect(metaview.getBodyParamOptions(Base.prototype.update)).toEqual(
            bodyBefore,
          );
        }),
      );

      it(
        'refuses to bind the parameters of an inherited method',
        covers('CRUD-SEC-029', () => {
          class Base extends AppliedBase {
            @CrudUpdate()
            async update(
              ctx: CrudContextInterface<TestEntity>,
              dto: TestEntity,
            ) {
              return this.crudResolver.update(ctx, dto);
            }
          }
          class Inheriting extends Base {}

          expect(() =>
            new ConfigurableCrudBuilder<TestEntity>({
              controller: { class: Inheriting },
              operations: [{ operation: Operation.Update }],
            }).build(),
          ).toThrow(
            `Method "update" on Inheriting is inherited and doesn't bind its CRUD parameters`,
          );
          expect(metaview.getBodyParamOptions(Base.prototype.update)).toEqual(
            undefined,
          );
        }),
      );
    });
  });

  describe('validateOperations()', () => {
    it(
      'should throw on duplicate method names',
      covers('CRUD-INV-016', () => {
        const builder = new ConfigurableCrudBuilder<TestEntity>({
          controller: {
            path: 'test-entity',
            entity: 'TestEntity',
          },
          operations: [
            { operation: Operation.List },
            { operation: Operation.List },
          ],
        });

        expect(() => builder.build()).toThrow(
          /Duplicate method name "list" in operations/,
        );
      }),
    );

    it('should throw on duplicate custom method names', () => {
      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',
        },
        operations: [
          { operation: Operation.List, methodName: 'findAll' },
          { operation: Operation.Read, methodName: 'findAll' },
        ],
      });

      expect(() => builder.build()).toThrow(
        /Duplicate method name "findAll" in operations/,
      );
    });

    it('should allow same operation with different method names', () => {
      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',
        },
        operations: [
          { operation: Operation.Delete, methodName: 'hardDelete' },
          { operation: Operation.Delete, methodName: 'removeOne' },
        ],
      });

      const result = builder.build();

      expect(
        result.commandHandlers['TestEntity_hardDelete_Handler'],
      ).toBeDefined();
      expect(
        result.commandHandlers['TestEntity_removeOne_Handler'],
      ).toBeDefined();
    });
  });

  describe('generated method implementations', () => {
    it('should generate working methods for all operation types', () => {
      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',
        },
        operations: [
          { operation: Operation.List },
          { operation: Operation.Read },
          { operation: Operation.Create },
          { operation: Operation.CreateBatch },
          { operation: Operation.Update },
          { operation: Operation.Replace },
          { operation: Operation.Delete },
          { operation: Operation.SoftDelete },
          { operation: Operation.Restore },
        ],
      });

      const result = builder.build();
      const ControllerClass = result.controllers['TestEntityController'];
      const proto = ControllerClass.prototype;

      // Verify all methods exist on the prototype
      expect(typeof proto.list).toBe('function');
      expect(typeof proto.read).toBe('function');
      expect(typeof proto.create).toBe('function');
      expect(typeof proto.createBatch).toBe('function');
      expect(typeof proto.update).toBe('function');
      expect(typeof proto.replace).toBe('function');
      expect(typeof proto.delete).toBe('function');
      expect(typeof proto.softDelete).toBe('function');
      expect(typeof proto.restore).toBe('function');
    });

    it('should delegate to crudResolver methods', async () => {
      const builder = new ConfigurableCrudBuilder<TestEntity>({
        controller: {
          path: 'test-entity',
          entity: 'TestEntity',
        },
        operations: [
          { operation: Operation.List },
          { operation: Operation.Read },
          { operation: Operation.Create },
          { operation: Operation.CreateBatch },
          { operation: Operation.Update },
          { operation: Operation.Replace },
          { operation: Operation.Delete },
          { operation: Operation.SoftDelete },
          { operation: Operation.Restore },
        ],
      });

      const result = builder.build();
      const ControllerClass = result.controllers['TestEntityController'];
      const proto = ControllerClass.prototype;

      const mockContext = {} as CrudContextInterface<TestEntity>;
      const mockDto = { id: '1', name: 'test' };
      const mockBatchDto = { bulk: [mockDto] };

      const mockResolver: CrudResolverInterface = {
        list: vi.fn().mockResolvedValue({ data: [] }),
        read: vi.fn().mockResolvedValue(mockDto),
        create: vi.fn().mockResolvedValue(mockDto),
        createBatch: vi.fn().mockResolvedValue([mockDto]),
        update: vi.fn().mockResolvedValue(mockDto),
        replace: vi.fn().mockResolvedValue(mockDto),
        delete: vi.fn().mockResolvedValue(null),
        softDelete: vi.fn().mockResolvedValue(null),
        restore: vi.fn().mockResolvedValue(null),
      };

      const instance = { crudResolver: mockResolver };

      // Call each generated method with the mock resolver as `this`
      await proto.list.call(instance, mockContext);
      expect(mockResolver.list).toHaveBeenCalledWith(mockContext);

      await proto.read.call(instance, mockContext);
      expect(mockResolver.read).toHaveBeenCalledWith(mockContext);

      await proto.create.call(instance, mockContext, mockDto);
      expect(mockResolver.create).toHaveBeenCalledWith(mockContext, mockDto);

      await proto.createBatch.call(instance, mockContext, mockBatchDto);
      expect(mockResolver.createBatch).toHaveBeenCalledWith(
        mockContext,
        mockBatchDto,
      );

      await proto.update.call(instance, mockContext, mockDto);
      expect(mockResolver.update).toHaveBeenCalledWith(mockContext, mockDto);

      await proto.replace.call(instance, mockContext, mockDto);
      expect(mockResolver.replace).toHaveBeenCalledWith(mockContext, mockDto);

      await proto.delete.call(instance, mockContext);
      expect(mockResolver.delete).toHaveBeenCalledWith(mockContext);

      await proto.softDelete.call(instance, mockContext);
      expect(mockResolver.softDelete).toHaveBeenCalledWith(mockContext);

      await proto.restore.call(instance, mockContext);
      expect(mockResolver.restore).toHaveBeenCalledWith(mockContext);
    });
  });
});
