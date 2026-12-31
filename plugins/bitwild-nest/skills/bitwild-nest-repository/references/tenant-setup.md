# A multi-tenant application

Every order belongs to a tenant, and a caller reads and writes only their own
tenant's orders. The code is the module's own tested example,
[tenant orders](https://github.com/btwld/nestjs-modules/tree/main/packages/nestjs-repository/examples/tenant-orders),
on SQLite so that it runs with no server. Change the adapter and the
`TypeOrmModule` options for another database.

```sh
npm install @bitwild/nestjs-core @bitwild/nestjs-repository \
  @bitwild/nestjs-repository-typeorm @nestjs/typeorm typeorm better-sqlite3 zod
```

The packages are ES modules: use `import`, and `.js` in relative imports when
the project's TypeScript settings ask for it.

## The entity

An ordinary entity, with a column for the tenant and a generated key. Give each
entity one primary key column: a composite key stops startup.

```ts
// order.entity.ts
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('order')
export class OrderEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  tenantId!: string;

  @Column({ type: 'varchar' })
  number!: string;
}
```

## The row scope

The resolver names the scope column. The interceptor puts the signed-in user's
tenant on each request's `ctx`; authentication has already set `request.user`,
since guards run before interceptors. The scope stamps `tenantId` on what is
created, so services never set it.

The guard goes on every controller that needs a tenant, after the one that
signs the user in. It gives a caller with no tenant a 403 whatever they send.
The interceptor runs on every route, so it doesn't refuse: public routes, such
as signing in, have no tenant.

```ts
// tenant.row-scope.ts
import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  Module,
} from '@nestjs/common';

import { ContextOverlayInterceptor } from '@bitwild/nestjs-core';
import { RowScopeBase, RowScopeCtx } from '@bitwild/nestjs-repository';

/** Rows belong to the tenant in their own `tenantId` column. */
@Injectable()
export class TenantRowScope extends RowScopeBase<{ tenantId?: string }> {
  constructor() {
    super({ scope: ['tenantId'] });
  }
}

/** The signed-in user's tenant. An empty string counts as none. */
function tenantOf(context: ExecutionContext): string | undefined {
  const request = context
    .switchToHttp()
    .getRequest<{ user?: { tenantId?: string } }>();

  return request.user?.tenantId || undefined;
}

/** Puts the signed-in user's tenant on the ctx of every request. */
@Injectable()
export class TenantScopeOverlay extends ContextOverlayInterceptor {
  readonly ref = RowScopeCtx;

  attach(context: ExecutionContext): void {
    // Always defined, even with no tenant: the repository then refuses.
    this.appContext(context).defineOverlay(
      RowScopeCtx,
      { tenantId: tenantOf(context) },
      { immutable: true },
    );
  }
}

/** Refuses a caller with no tenant before their request body is checked. */
@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    return tenantOf(context) !== undefined;
  }
}

@Module({ providers: [TenantRowScope], exports: [TenantRowScope] })
export class TenantRowScopeModule {}
```

## The root module

Every entity is registered here, once. `requireRowScopeDeclaration` makes startup
fail for an entity nobody decided about; one that belongs to everyone says so
with `rowScope: { access: 'open', reason: '...' }`.

```ts
// app.module.ts
import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CoreModule } from '@bitwild/nestjs-core';
import { RepositoryModule } from '@bitwild/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@bitwild/nestjs-repository-typeorm/sqlite';

import { OrderEntity } from './order.entity.js';
import { OrdersModule } from './orders.module.js';
import {
  TenantRowScope,
  TenantRowScopeModule,
  TenantScopeOverlay,
} from './tenant.row-scope.js';

@Module({
  imports: [
    CoreModule.forRoot({}),
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: ':memory:',
      synchronize: true, // development only
      entities: [OrderEntity],
    }),
    RepositoryModule.forRoot({
      imports: [TenantRowScopeModule],
      requireRowScopeDeclaration: true,
      adapters: [
        {
          adapter: TypeOrmSqliteRepositoryModule,
          entities: [
            {
              key: 'order',
              entity: OrderEntity,
              rowScope: { access: 'scoped', resolver: TenantRowScope },
            },
          ],
        },
      ],
    }),
    OrdersModule,
  ],
  providers: [{ provide: APP_INTERCEPTOR, useClass: TenantScopeOverlay }],
})
export class AppModule {}
```

## A feature module

`forFeature` makes a repository injectable. `ctx` goes from the controller to
every call.

```ts
// orders.module.ts
import { z } from 'zod';

import {
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Patch,
  type PlainLiteralObject,
  Post,
  StandardSchemaValidationPipe,
  UseGuards,
} from '@nestjs/common';

import { AppContextHost, Ctx } from '@bitwild/nestjs-core';
import {
  InjectDynamicRepository,
  type RepositoryInterface,
  RepositoryModule,
  TransactionScope,
  Where,
} from '@bitwild/nestjs-repository';

import { type OrderEntity } from './order.entity.js';
import { TenantGuard } from './tenant.row-scope.js';

// Only what a caller may set: anything else in the body is dropped.
const orderBody = z.object({ number: z.string().min(1) });
type OrderBody = z.infer<typeof orderBody>;

// The pipe checks the schema. Without it, the schema does nothing.
const checked = {
  schema: orderBody,
  pipes: [new StandardSchemaValidationPipe()],
};

@Injectable()
export class OrdersService {
  constructor(
    @InjectDynamicRepository('order')
    private readonly orders: RepositoryInterface<OrderEntity>,
    private readonly transactions: TransactionScope,
  ) {}

  list(ctx: PlainLiteralObject) {
    return this.orders.find({ ctx });
  }

  create(ctx: PlainLiteralObject, number: string) {
    return this.orders.create({ number }, { ctx });
  }

  rename(ctx: PlainLiteralObject, id: string, number: string) {
    // Inside the run, pass txCtx, not ctx.
    return this.transactions.run(ctx, async (txCtx) => {
      const order = await this.orders.findOne({
        where: Where.eq('id', id),
        ctx: txCtx,
      });
      if (!order) throw new NotFoundException();
      return this.orders.update(order, { number }, { ctx: txCtx });
    });
  }
}

@Controller('orders')
@UseGuards(TenantGuard)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  list(@Ctx() ctx: AppContextHost) {
    return this.orders.list(ctx);
  }

  @Post()
  create(@Ctx() ctx: AppContextHost, @Body(checked) body: OrderBody) {
    return this.orders.create(ctx, body.number);
  }

  @Patch(':id')
  rename(
    @Ctx() ctx: AppContextHost,
    @Param('id') id: string,
    @Body(checked) body: OrderBody,
  ) {
    return this.orders.rename(ctx, id, body.number);
  }
}

@Module({
  imports: [RepositoryModule.forFeature(['order'])],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
```

## The test

The test signs users in with a header, which stands in for authentication. Never
read a tenant from a header in the application itself.

```ts
// orders.e2e-spec.ts
import request from 'supertest';

import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { AppModule } from './app.module.js';

describe('orders of two tenants', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    // Stands in for authentication: sign the user in as your app does.
    app.use(
      (
        req: { headers: Record<string, string>; user?: object },
        _res: unknown,
        next: () => void,
      ) => {
        if ('x-test-tenant' in req.headers) {
          req.user = { tenantId: req.headers['x-test-tenant'] };
        }
        next();
      },
    );
    await app.init();
  });

  afterEach(() => app.close());

  it('keeps each tenant to its own rows', async () => {
    const http = () => request(app.getHttpServer());
    const { body: order } = await http()
      .post('/orders')
      .set('x-test-tenant', 'acme')
      .send({ number: 'A-1' })
      .expect(201);
    expect(order.tenantId).toBe('acme');

    const theirs = await http().get('/orders').set('x-test-tenant', 'globex');
    expect(theirs.body).toEqual([]);

    await http()
      .patch(`/orders/${order.id}`)
      .set('x-test-tenant', 'globex')
      .send({ number: 'stolen' })
      .expect(404);

    const mine = await http().get('/orders').set('x-test-tenant', 'acme');
    expect(mine.body).toEqual([order]);
  });

  it('refuses a request with no tenant, or an empty one', async () => {
    const http = () => request(app.getHttpServer());
    await http().get('/orders').expect(403);
    await http().get('/orders').set('x-test-tenant', '').expect(403);
    // Refused for the missing tenant, before the body is checked.
    await http().post('/orders').send({}).expect(403);
  });

  it('takes only an order number from the body', async () => {
    const post = (body: object) =>
      request(app.getHttpServer())
        .post('/orders')
        .set('x-test-tenant', 'acme')
        .send(body);
    await post({}).expect(400);
    await post({ number: 5 }).expect(400);

    const { body: order } = await post({ number: 'A-1', tenantId: 'globex' });
    expect(order.tenantId).toBe('acme');
  });
});
```

## Adding to it

- **A second scope column:** `super({ scope: ['tenantId', 'userId'] })`, and
  put both on `RowScopeCtx`.
- **Some callers read more,** such as an admin across users: `relax`. It
  widens reads only: a write still needs a value for every scope column
  (REPOSITORY-SEC-046). Ask first who may. The code, and every rule of the
  scope, are in [row-scope.md](row-scope.md).
- **A child entity,** such as order lines, needs a foreign key that includes the
  tenant. Read [relations.md](relations.md) before writing it.
- **A job** has no request, so it defines the scope itself:

  ```ts
  const ctx = new AppContextHost();
  ctx.defineOverlay(RowScopeCtx, { tenantId }, { immutable: true });
  ```
