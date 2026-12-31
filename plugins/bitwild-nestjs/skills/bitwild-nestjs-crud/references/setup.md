# Setup, and an entity's routes

A shop's catalog: anyone lists and reads products, and only staff change
them. It is the module's
[product-catalog](https://github.com/btwld/nestjs-modules/tree/main/packages/nestjs-crud/examples/product-catalog)
example, which has the test beside it.

```sh
npm install @bitwild/nestjs-crud @bitwild/nestjs-core \
  @bitwild/nestjs-repository @bitwild/nestjs-repository-typeorm \
  @nestjs/config @nestjs/swagger @nestjs/typeorm typeorm zod
```

Add your database's driver: `better-sqlite3` here. For another database or
Drizzle, change the adapter and the base entity: the `bitwild-nestjs-repository`
skill.

## The root module

```ts
// app.module.ts
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CoreModule } from '@bitwild/nestjs-core';
import { CrudModule } from '@bitwild/nestjs-crud';
import { RepositoryModule } from '@bitwild/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@bitwild/nestjs-repository-typeorm/sqlite';

import { DemoActorGuard } from '../shared/demo-actor.guard.js';

import { CatalogPolicy } from './catalog.policy.js';
import { CategoryModule } from './category.controller.js';
import { CategoryEntity } from './category.entity.js';
import { ProductEntity } from './product.entity.js';
import { ProductModule } from './product.module.js';

@Module({
  imports: [
    CoreModule.forRoot({}),
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: ':memory:',
      synchronize: true, // development only
      entities: [ProductEntity, CategoryEntity],
    }),
    RepositoryModule.forRoot({
      adapters: [
        {
          adapter: TypeOrmSqliteRepositoryModule,
          entities: [
            { key: 'product', entity: ProductEntity },
            { key: 'category', entity: CategoryEntity },
          ],
        },
      ],
    }),
    // Without a requestPolicy, every request runs.
    CrudModule.forRoot({ requestPolicy: new CatalogPolicy() }),
    ProductModule,
    CategoryModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: DemoActorGuard }],
})
export class AppModule {}
```

`DemoActorGuard` stands in for your authentication. Yours defines who is
acting from `request.user`, which your authentication set:

```ts
import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
} from '@nestjs/common';

import { ActorCtx, frozenActor, getAppContext } from '@bitwild/nestjs-core';

@Injectable()
export class ActorGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<{ user?: { id: string; roles: string[] } }>();
    const { user } = request;

    if (user) {
      getAppContext(request).defineOverlay(
        ActorCtx,
        frozenActor({ kind: 'role', roles: user.roles, userId: user.id }),
        { immutable: true },
      );
    }

    // True for everyone: the request policy refuses. Return false for no user
    // where every route needs one.
    return true;
  }
}
```

Register it after the guard that authenticates. A global guard runs before a
controller's `@UseGuards`, so if that is where you authenticate, `request.user`
isn't set yet and everyone counts as not signed in: make both global, in that
order.

Never take `roles` or `userId` from anything the client sends. With
`@bitwild/nestjs-access-control`, its `actorResolver` does this instead.

## The entity

```ts
// product.entity.ts
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

import { CommonSqliteEntity } from '@bitwild/nestjs-repository-typeorm/sqlite';

import { CategoryEntity } from './category.entity.js';

// CommonSqliteEntity adds the id, the version and the dates, the date a row
// was soft deleted included.
@Entity('product')
export class ProductEntity extends CommonSqliteEntity {
  @Column({ type: 'varchar' })
  name!: string;

  /** In cents. */
  @Column({ type: 'integer' })
  price!: number;

  /** What the shop pays for it, in cents. Not for customers. */
  @Column({ type: 'integer' })
  cost!: number;

  @Column({ type: 'varchar' })
  categoryId!: string;

  @ManyToOne(() => CategoryEntity)
  @JoinColumn({ name: 'categoryId' })
  category?: CategoryEntity;
}
```

`CategoryEntity` extends `CommonSqliteEntity` too, with a `name`. Its
hand-written controller is in [controllers.md](controllers.md).

## The schemas

```ts
// product.schemas.ts
import { z } from 'zod';

import { withNamedComponent, withOpenApi } from '@bitwild/nestjs-core';
import { createBatchSchema, paginatedSchema } from '@bitwild/nestjs-crud';

// What a response may hold: a column left out here is never sent, so `cost`
// isn't. A field some response can lack is optional: `?select=name` leaves
// out the others, and only a list or read joins the category.
export const productSchema = withNamedComponent(
  z.object({
    id: z.string(),
    name: z.string().optional(),
    price: z.number().optional(),
    categoryId: z.string().optional(),
    category: z.object({ id: z.string(), name: z.string() }).optional(),
    version: z.number().optional(),
  }),
  'Product',
);

export const productPageSchema = withNamedComponent(
  paginatedSchema(productSchema),
  'ProductPage',
);

// What a request may set. Any other key in the body is dropped.
const productFields = z.object({
  name: z.string().min(1),
  price: z.int().nonnegative(),
  cost: z.int().nonnegative(),
  categoryId: z.uuid(),
});

export const productCreateSchema = withOpenApi(productFields);
export const productUpdateSchema = withOpenApi(productFields.partial());
export const productBatchSchema = withOpenApi(
  createBatchSchema(productFields, { max: 100 }),
);

// A batch create answers with an array, not a page.
export const productListSchema = withOpenApi(z.array(productSchema));
```

## The routes

```ts
// product.module.ts
import { Module } from '@nestjs/common';

import { Operation } from '@bitwild/nestjs-core';
import {
  CrudExclude,
  CrudJoin,
  CrudLimit,
  CrudModule,
  CrudSort,
} from '@bitwild/nestjs-crud';

import { type ProductEntity } from './product.entity.js';
import {
  productBatchSchema,
  productCreateSchema,
  productListSchema,
  productPageSchema,
  productSchema,
  productUpdateSchema,
} from './product.schemas.js';

@Module({
  imports: [
    CrudModule.forFeature<ProductEntity>({
      crud: {
        controller: {
          path: 'products',
          // The key the entity is registered under in RepositoryModule.
          entity: 'product',
          response: { resource: productSchema, paginated: productPageSchema },
          // Covers every write. The list and read stay outside.
          transactional: true,
          extraDecorators: [
            // Lists and reads don't even fetch the cost.
            CrudExclude<ProductEntity>(['cost']),
            CrudJoin([{ relation: 'category' }]),
          ],
        },
        operations: [
          {
            operation: Operation.List,
            extraDecorators: [
              CrudSort<ProductEntity>([{ field: 'name', order: 'ASC' }]),
              CrudLimit(20),
            ],
          },
          { operation: Operation.Read },
          {
            operation: Operation.Create,
            request: { body: productCreateSchema },
          },
          {
            operation: Operation.CreateBatch,
            request: { bodyBatch: productBatchSchema },
            response: { serialization: { resource: productListSchema } },
          },
          {
            operation: Operation.Update,
            // Two people may edit one product: the later save must name the
            // version it started from.
            request: { body: productUpdateSchema, requireVersion: true },
          },
          { operation: Operation.SoftDelete },
          { operation: Operation.Restore },
        ],
      },
    }),
  ],
})
export class ProductModule {}
```

## The request policy

`cost` isn't in any response, but a filter could still find it out. The policy
refuses that:

```ts
// catalog.policy.ts
import { ForbiddenException } from '@nestjs/common';

import { ActorCtx, AppContextHost, Operation } from '@bitwild/nestjs-core';
import {
  type CrudRequestInterface,
  type CrudRequestPolicyInterface,
} from '@bitwild/nestjs-crud';

// The fields a customer may filter or sort by, for each entity. This policy
// decides every CRUD route, so an entity or a column added later is private
// until it is listed here.
const PUBLIC_FIELDS = new Map([
  ['product', ['name', 'price', 'categoryId', 'category.name']],
  ['category', ['name']],
]);

/**
 * Staff may do anything. Everyone else may only list and read, and may not
 * learn about a private column, or a deleted row, from how a query answers.
 */
export class CatalogPolicy implements CrudRequestPolicyInterface {
  check({ ctx }: CrudRequestInterface): void {
    const host = AppContextHost.from(ctx);
    const actor = host.supports(ActorCtx) ? host.with(ActorCtx) : undefined;
    if (actor?.kind === 'role' && actor.roles.includes('staff')) return;

    // The operation, not `ctx.action`, which counts a restore as an update.
    const isRead = [Operation.List, Operation.Read].includes(ctx.operation);
    const fields = PUBLIC_FIELDS.get(ctx.entity);
    if (!isRead || !fields) throw new ForbiddenException();

    const { filter, or, sort, search, includeDeleted } = ctx.query;
    const isPrivate = [...filter, ...or, ...sort].some(
      ({ field, relation }) =>
        !fields.includes(relation ? `${relation}.${field}` : field),
    );

    // `s` can nest conditions at any depth, so customers don't get it.
    if (isPrivate || search || includeDeleted) throw new ForbiddenException();
  }
}
```

More in [policy.md](policy.md).

## Registering

- **`CrudModule.forRoot`,** or `forRootAsync` to inject what the policy needs,
  is global, once per application. `register` provides CRUD in one module only
  (CRUD-FEAT-030). Most applications don't need it.
- **`CrudModule.forFeature` builds one controller** and imports its entity's
  repository (CRUD-FEAT-031). The entity's key must be registered in
  `RepositoryModule.forRoot`, spelled the same, or startup stops
  (CRUD-SEC-025).
- **Only `forRoot` takes `settings`.**

## Path params

With none configured, a route has one param, `id`: the entity's primary key,
whatever the column is called. A number or UUID key is checked, and a malformed
one is a 400. Any other is a string (CRUD-INV-025). Configure params for a
nested path, or to show the type in the OpenAPI document (CRUD-FEAT-020):

```ts
controller: {
  path: 'shops/:shopId/products',
  entity: 'product',
  request: {
    params: {
      shopId: { field: 'shopId', type: 'uuid' },
      id: { field: 'id', type: 'uuid', primary: true },
    },
  },
}
```

- **Every configured param limits the row.** It must match on a list, a read
  and every write to a row, and it is written into a created or changed row
  over the body's value (CRUD-SEC-016). None can opt out, so don't put a param
  in the path that isn't a column.
- **It doesn't check that the caller belongs there.** Anyone can type another
  shop's id. Use a row scope, or the policy.
- **Configure every param in the path,** with a `field` and a `type` of
  `number`, `string` or `uuid`. Another one is a 400, as is a value of the
  wrong type (CRUD-SEC-015).
- **An operation's own `request.params` replace the controller's**
  (CRUD-SEC-036): repeat the ones it still needs.

<!-- reviewed: CRUD-DEC-047 -->
<!-- explains: CRUD-FEAT-020, CRUD-FEAT-030, CRUD-FEAT-031, CRUD-INV-025,
     CRUD-SEC-015, CRUD-SEC-016, CRUD-SEC-025, CRUD-SEC-036 -->
