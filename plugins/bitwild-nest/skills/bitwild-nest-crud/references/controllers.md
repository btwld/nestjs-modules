# Your own code in a route

From the least code to the most. Take the first that fits:

1. **A hook,** for something to do on every write, whoever makes it.
2. **A mixed controller,** to write one route and generate the rest.
3. **A hand-written controller,** to write every route.
4. **A handler class,** to replace what one operation does.

`ConfigurableCrudBuilder`, which `forFeature` uses, does all three kinds of
controller (CRUD-FEAT-032).

## Hand-written

The complete file from the module's
[product-catalog](https://github.com/btwld/nestjs-modules/tree/main/packages/nestjs-crud/examples/product-catalog)
example:

```ts
// category.controller.ts
import { z } from 'zod';

import { Inject, Module } from '@nestjs/common';

import { Ctx, withNamedComponent, withOpenApi } from '@bitwild/nestjs-core';
import {
  CrudAdapterResolver,
  CrudBody,
  type CrudContextInterface,
  CrudController,
  CrudCreate,
  CrudCtx,
  CrudList,
  CrudModule,
  type CrudResolverInterface,
  paginatedSchema,
} from '@bitwild/nestjs-crud';

import { type CategoryEntity } from './category.entity.js';

const categorySchema = withNamedComponent(
  z.object({ id: z.string(), name: z.string().optional() }),
  'Category',
);
const categoryPageSchema = withNamedComponent(
  paginatedSchema(categorySchema),
  'CategoryPage',
);
const categoryCreateSchema = withOpenApi(z.object({ name: z.string().min(1) }));

@CrudController({
  path: 'categories',
  entity: 'category',
  response: { resource: categorySchema, paginated: categoryPageSchema },
})
export class CategoryController {
  constructor(
    @Inject(CrudAdapterResolver)
    private readonly resolver: CrudResolverInterface,
  ) {}

  @CrudList()
  list(@Ctx(CrudCtx) ctx: CrudContextInterface<CategoryEntity>) {
    return this.resolver.list(ctx);
  }

  @CrudCreate()
  create(
    @Ctx(CrudCtx) ctx: CrudContextInterface<CategoryEntity>,
    @CrudBody({ schema: categoryCreateSchema })
    body: z.infer<typeof categoryCreateSchema>,
  ) {
    // Your own code goes here. The resolver asks the request policy, then
    // runs the operation.
    return this.resolver.create(ctx, { ...body, name: body.name.trim() });
  }
}

@Module({
  imports: [
    CrudModule.forFeature<CategoryEntity>({
      crud: { controller: { class: CategoryController } },
    }),
  ],
})
export class CategoryModule {}
```

- **`@CrudController`** takes the path, entity, name, adapter, resolver,
  request and response, and Nest's own `host`, `version`, `scope` and
  `durable` (CRUD-FEAT-033).
- **`@Ctx(CrudCtx)` gives the CRUD context,** with the params already parsed to
  their types (CRUD-FEAT-027). It exists only on a method with one of the
  operation decorators, on a controller with an entity (CRUD-INV-011). For any
  other route, use a plain Nest controller.
- **Refuse before your own side effects.** The policy is asked by the
  resolver, so code above that call runs for a caller it will refuse.

## Mixed

Give a class and an `operations` array. Methods the class doesn't have are
generated. They call `this.crudResolver`, so inject the resolver under that
name:

```ts
constructor(
  @Inject(CrudAdapterResolver)
  protected readonly crudResolver: CrudResolverInterface,
) {}
```

```ts
CrudModule.forFeature<ProductEntity>({
  crud: {
    controller: { class: ProductController },
    operations: [
      { operation: Operation.List }, // the class has it: keeps its settings
      { operation: Operation.Read }, // generated
    ],
  },
})
```

- **For a method the class has, each option the entry gives is applied,** and
  the method keeps its own for the rest. A param the method doesn't bind is
  bound for it: the context first, then the body (CRUD-SEC-029).
- **An inherited method takes none of that.** Options for one, or params left
  unbound, stop startup. Declare the method on the class itself.
- **The controller's `extraDecorators`** apply to the class in every kind.
- **Two entries of one operation need different `methodName`s and paths.**
- `builder.setExtras(defaults, (options, extras) => options)` changes the
  options before anything is built, for a module that wraps this one.

## Handlers and resolvers

The resolver decides what runs an operation (CRUD-FEAT-029):

| `resolver` | Runs |
| --- | --- |
| `CrudAdapterResolver`, the default | The adapter, directly. **It never calls a handler class** |
| `CrudOperationResolver` | The operation's handler class |
| `CrudCqrsResolver` | The handler, through the `@nestjs/cqrs` buses |

Name it in the controller's options, then give an operation its own handler
(CRUD-FEAT-034):

```ts
class ProductCreateHandler extends CrudCreateHandler<ProductEntity> {
  async execute(
    command: CrudCreateCommand<ProductEntity>,
  ): Promise<ProductEntity> {
    const product = await super.execute(command);
    // ...
    return product;
  }
}

// controller: { ..., resolver: CrudOperationResolver }
// operations: [{ operation: Operation.Create,
//   commandHandler: ProductCreateHandler }]
```

- **A list or read takes `queryHandler`,** every write `commandHandler`. In a
  hand-written controller, use `@CrudQueryHandler` and `@CrudCommandHandler`.
- **`CrudCqrsResolver` is in `@bitwild/nestjs-crud/optional/cqrs`,** and needs
  `@nestjs/cqrs` installed and its `CqrsModule.forRoot()` imported. Nothing
  else in the package needs it (CRUD-FEAT-040).
- **A resolver of your own must ask the policy:** [policy.md](policy.md).

## The adapter

`@InjectCrudAdapter('product')` injects an entity's `CrudAdapter`, for a
service that wants the CRUD behaviour. `createCrudAdapterProvider` makes one
without `forFeature` (CRUD-FEAT-037). For ordinary data access use the
repository. Neither asks the request policy.

An entity key has one adapter in the whole application, and keys are
case-sensitive. Two different ones for one key stop startup (CRUD-SEC-035). To
serve one entity through two adapters, register it under two keys.

## Hooks

Hooks belong to the repository. Name one on its entity in
`RepositoryModule.forRoot`, `{ key, entity, hooks: [ProductHook] }`, so it also
runs for jobs and other services, and add it to a module's `providers`, or
startup stops. `CrudSpec` limits one to some CRUD operations (CRUD-FEAT-036):

```ts
@Injectable()
@RepoHook()
export class ProductHook {
  @AfterCreate(CrudSpec.operation(Operation.Create))
  async created(product: ProductEntity): Promise<ProductEntity> {
    return product;
  }
}
```

- **A `CrudSpec` matches CRUD requests only.** A hook that must run for every
  write takes none.
- **A hook's `ctx` is the application's context.** The request is in
  `ctx.with(CrudCtx)`, which throws outside a CRUD route: ask
  `ctx.supports(CrudCtx)` first.
- **A batch create runs the `CreateMany` hooks,** not `Create`. `@BeforeWrite`
  runs for both.
- **`CrudSpec.isUpdate()` matches a restore, and `isDelete()` a soft delete.**
  Use `CrudSpec.operation(...)` to tell them apart.
- **To refuse from a hook, throw a `RuntimeException`** from
  `@bitwild/nestjs-core`, with an `httpStatus` and `fault: 'client'`. Any other
  error becomes a 500, a `BadRequestException` included.

<!-- reviewed: CRUD-DEC-031 -->
<!-- explains: CRUD-FEAT-027, CRUD-FEAT-029, CRUD-FEAT-032, CRUD-FEAT-033,
     CRUD-FEAT-034, CRUD-FEAT-036, CRUD-FEAT-037, CRUD-FEAT-040,
     CRUD-INV-011, CRUD-SEC-029, CRUD-SEC-035 -->
