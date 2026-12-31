# Setup, and who is acting

```sh
npm install @bitwild/nestjs-access-control @bitwild/nestjs-core @nestjs/config
```

## The rules

`settings.grants` holds them, keyed `role:<name>` or `system:<name>`
(ACCESS-FEAT-003). Look each user's roles up in your own data, not in anything
the client sends: `userRoles` stands in for that here.

```ts
// invoice.grants.ts
import { type AccessGrants } from '@bitwild/nestjs-access-control';
import { type AuthorityRuleInterface } from '@bitwild/nestjs-core';

// Typed as rules first, so a mistyped action fails to compile. AccessGrants
// takes any action.
const admin: AuthorityRuleInterface[] = [
  { action: ['create', 'read', 'update', 'delete'], subject: 'invoice' },
];

const accountant: AuthorityRuleInterface[] = [
  { action: ['create', 'read', 'update'], subject: 'invoice' },
  {
    action: 'update',
    subject: 'invoice',
    fields: ['amount'],
    inverted: true,
    reason: 'an amount changes only through a credit note',
  },
];

const viewer: AuthorityRuleInterface[] = [
  { action: 'read', subject: 'invoice' },
  {
    action: 'read',
    subject: 'invoice',
    fields: ['internalNotes'],
    inverted: true,
  },
];

/**
 * What each role may do with invoices.
 */
export const invoiceGrants: AccessGrants = {
  'role:admin': admin,
  'role:accountant': accountant,
  'role:viewer': viewer,
};

/**
 * Each user's roles, standing in for your user directory.
 */
export const userRoles: Record<string, string[]> = {
  ada: ['admin'],
  ben: ['accountant'],
  cy: ['viewer'],
  dee: [],
};
```

## The root module

`actorResolver` works out who is acting on an HTTP call (ACCESS-FEAT-005).
`DemoAuthGuard` stands in for your authentication guard, which puts the
verified user on the request. `actorFor` must return a promise. To inject a
service that looks up roles, use `forRootAsync({ imports, inject, useFactory })`.

```ts
// role-based-api.module.ts
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';

import { AccessControlModule } from '@bitwild/nestjs-access-control';
import { CoreModule } from '@bitwild/nestjs-core';

import { DemoAuthGuard } from '../shared/demo-auth.guard.js';

import { InvoiceController } from './invoice.controller.js';
import { invoiceGrants, userRoles } from './invoice.grants.js';
import { InvoiceStore } from './invoice.store.js';

@Module({
  imports: [
    // Startup fails on a route with no grant.
    CoreModule.forRoot({ routeAudit: {} }),
    AccessControlModule.forRoot({
      settings: { grants: invoiceGrants },
      actorResolver: {
        // request.user is the user your authentication guard verified.
        actorFor: async (_ctx, context) => {
          const user = context
            ?.switchToHttp()
            .getRequest<{ user?: { id: string } }>().user;

          return user
            ? { kind: 'role', roles: userRoles[user.id] ?? [], userId: user.id }
            : undefined;
        },
      },
    }),
  ],
  controllers: [InvoiceController],
  // A global guard runs before the check a route's grant adds.
  providers: [InvoiceStore, { provide: APP_GUARD, useClass: DemoAuthGuard }],
})
export class RoleBasedApiModule {}
```

## A controller

`InvoiceStore` stands in for your own service. The schema drops fields no
caller may send, such as `id`, and `assertFields` refuses those this caller may
not. The example needs `zod`; use the validation the application already has.

```ts
// invoice.controller.ts
import { z } from 'zod';

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  StandardSchemaValidationPipe,
} from '@nestjs/common';

import {
  AccessControlCreateOne,
  AccessControlDeleteOne,
  AccessControlReadMany,
  AccessControlReadOne,
  AccessControlService,
  AccessControlUpdateOne,
  accessFieldPaths,
} from '@bitwild/nestjs-access-control';
import { type AppContextHost, Ctx } from '@bitwild/nestjs-core';

import { type InvoiceInterface } from './invoice.interface.js';
import { InvoiceStore } from './invoice.store.js';

// The fields a caller may send at all: anything else in the body is dropped.
// The rules then say which of them each role may set.
const newInvoice = z.object({
  customer: z.string().min(1),
  amount: z.number().positive(),
  status: z.enum(['draft', 'sent', 'paid']),
  internalNotes: z.string(),
});
const invoiceChanges = newInvoice.partial();

// The pipe checks the schema. Without it, the schema does nothing.
const pipes = [new StandardSchemaValidationPipe()];

@Controller('invoices')
export class InvoiceController {
  constructor(
    private readonly invoices: InvoiceStore,
    private readonly accessControl: AccessControlService,
  ) {}

  @Get()
  @AccessControlReadMany('invoice')
  list(): InvoiceInterface[] {
    return this.invoices.all();
  }

  @Get(':id')
  @AccessControlReadOne('invoice')
  one(@Param('id') id: string): InvoiceInterface {
    return this.invoices.find(id);
  }

  @Post()
  @AccessControlCreateOne('invoice')
  async create(
    @Ctx() ctx: AppContextHost,
    @Body({ schema: newInvoice, pipes }) fields: z.infer<typeof newInvoice>,
  ): Promise<InvoiceInterface> {
    await this.accessControl.assertFields(ctx, accessFieldPaths(fields));

    return this.invoices.create(fields);
  }

  @Patch(':id')
  @AccessControlUpdateOne('invoice')
  async update(
    @Ctx() ctx: AppContextHost,
    @Param('id') id: string,
    @Body({ schema: invoiceChanges, pipes })
    changes: z.infer<typeof invoiceChanges>,
  ): Promise<InvoiceInterface> {
    // The route guard checked the resource; a write also checks each field
    // it touches, against the caller's rules for the route's action.
    await this.accessControl.assertFields(ctx, accessFieldPaths(changes));

    return this.invoices.update(id, changes);
  }

  @Delete(':id')
  @AccessControlDeleteOne('invoice')
  remove(@Param('id') id: string): void {
    this.invoices.remove(id);
  }
}
```

## Authentication runs first

If the check runs before authentication, nobody is acting, and every caller is
refused with `no-actor`, signed in or not. Either:

- keep the authentication guard global (`APP_GUARD`), or
- put its `@UseGuards` **below** the grant decorator at the same level. The
  lower decorator's guard runs first. A guard on the controller runs before one
  on a method.

A public route has no signed-in user, so a grant on it refuses everyone. Mark it
`@AccessControlNoGrant()`. With `@bitwild/nestjs-authentication`, read
`AuthUserCtx` instead of `request.user`: "Who Is Acting" in the README.

## The actor

```ts
{ kind: 'role', roles: ['accountant'], userId: 'u-42' }
{ kind: 'system', name: 'billing' }
```

- **A system holds only its own `system:` rules,** never those of a role with
  the same name, and a role never a system's (ACCESS-SEC-022).
- **An `ActorCtx` already on the call wins** over the resolver, so an API-key
  guard that runs first can define a system. Without either, nobody is acting
  (ACCESS-SEC-003).
- **The module defines `ActorCtx` for you** on every HTTP call the resolver
  finds an actor for, routes with no grant included (ACCESS-SEC-037), and never
  replaces one (ACCESS-SEC-013). Don't define it in an interceptor of your own:
  defining it twice fails.
- **The resolver may be asked more than once per request** when it finds
  nobody. Cache in it if it reads a database.

## Jobs, queues and RPC

The resolver is given a request on HTTP only, since elsewhere the "request" is
a message its sender controls. Define the actor yourself, once per call:

```ts
import { ActorCtx, AppContextHost, frozenActor } from '@bitwild/nestjs-core';

const ctx = new AppContextHost();
ctx.defineOverlay(ActorCtx, frozenActor({ kind: 'system', name: 'billing' }), {
  immutable: true,
});
```

Then check with `accessControl.assert(ctx, ...)`: [checks.md](checks.md). On
RPC, define it in a guard that runs before the grant's. The route audit doesn't
see message handlers.

## Registering it another way

- `forRoot` and `forRootAsync` are global. `register` and `registerAsync` are
  not: import that module wherever a controller uses the decorators
  (ACCESS-INV-008).
- `imports` adds modules for an async factory to inject from. Without it, only
  the module's own configuration is imported (ACCESS-FEAT-010, ACCESS-OPT-008).
- `forFeature` gives one module its own options, beside a `forRoot`
  (ACCESS-FEAT-002). What it leaves out, `settings`, `actorResolver`,
  `grantsProvider` or `authority`, comes from the root (ACCESS-OPT-009,
  ACCESS-OPT-010, ACCESS-OPT-011, ACCESS-OPT-012).
- **A feature's own `settings.grants` replace the root's grants provider too,**
  unless it gives its own. They are checked at startup. A feature adds no
  response filter and no actor overlay (ACCESS-INV-007): on its routes with no
  grant, the root's resolver names the actor.
- `ACCESS_CONTROL_MODULE_SETTINGS_TOKEN` injects the resolved settings
  (ACCESS-FEAT-028). Ask `AccessControlService` what someone may do, not the
  settings: they miss a grants provider and the authority.

<!-- reviewed: ACCESS-DEC-034 -->
<!-- explains: ACCESS-FEAT-002, ACCESS-FEAT-003, ACCESS-FEAT-005,
     ACCESS-FEAT-010, ACCESS-FEAT-028, ACCESS-INV-007, ACCESS-INV-008,
     ACCESS-OPT-008, ACCESS-OPT-009, ACCESS-OPT-010, ACCESS-OPT-011,
     ACCESS-OPT-012, ACCESS-SEC-003, ACCESS-SEC-013, ACCESS-SEC-022,
     ACCESS-SEC-037 -->
