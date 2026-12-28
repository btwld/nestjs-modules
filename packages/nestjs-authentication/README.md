# @concepta/nestjs-authentication

[![NPM Latest](https://img.shields.io/npm/v/@concepta/nestjs-authentication)](https://www.npmjs.com/package/@concepta/nestjs-authentication)
[![NPM Downloads](https://img.shields.io/npm/dw/@concepta/nestjs-authentication)](https://www.npmjs.com/package/@concepta/nestjs-authentication)
[![GH Last Commit](https://img.shields.io/github/last-commit/btwld/nestjs-modules?logo=github)](https://github.com/btwld/nestjs-modules)
[![GH Contrib](https://img.shields.io/github/contributors/btwld/nestjs-modules?logo=github)](https://github.com/btwld/nestjs-modules/graphs/contributors)
[![NestJS Dep](https://img.shields.io/github/package-json/dependency-version/btwld/nestjs-modules/peer/@nestjs/common/feature/version-8?label=NestJS&logo=nestjs&filename=packages%2Fnestjs-authentication%2Fpackage.json)](https://www.npmjs.com/package/@nestjs/common)

Comprehensive NestJS authentication module built on CQRS and clean architecture.
Includes local (username/password), JWT bearer, refresh token, password recovery,
email verification, and OAuth provider routing — all in a single, unified module.

Request validation and OpenAPI documentation are schema-first: every request
body is described by a native Zod v4 schema exposed through the
[Standard Schema](https://standardschema.dev) interface — there are no
class-validator DTO classes.

## Table of Contents

- [Overview](#overview)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [End-to-End Example](#end-to-end-example)
- [Features](#features)
  - [JWT Bearer Authentication](#jwt-bearer-authentication)
  - [Local (Username/Password) Login](#local-usernamepassword-login)
  - [Refresh Tokens](#refresh-tokens)
  - [Password Recovery](#password-recovery)
  - [Email Verification](#email-verification)
  - [OAuth Provider Router](#oauth-provider-router)
- [Validation Schemas](#validation-schemas)
- [Configuration Reference](#configuration-reference)
  - [Module Options](#module-options)
  - [JWT Settings](#jwt-settings)
  - [Strategy Settings](#strategy-settings)
  - [MFA Settings](#mfa-settings)
  - [Port Settings](#port-settings)
  - [Extras](#extras)
- [Exceptions](#exceptions)
- [Advanced](#advanced)
  - [Two-Tier CQRS Architecture](#two-tier-cqrs-architecture)
  - [Custom Notification Commands](#custom-notification-commands)
  - [Disabling the Global Guard](#disabling-the-global-guard)
  - [What "public route" means](#what-public-route-means)
  - [Context Overlay](#context-overlay)
- [Exports Reference](#exports-reference)
- [Related Packages](#related-packages)

---

## Overview

`@concepta/nestjs-authentication` consolidates six authentication features
into a single package:

| Feature | What it provides |
|---|---|
| **JWT** | Bearer token verification, global APP_GUARD, `@AuthPublic`/`@AuthUser` |
| **Local** | Username/password login via `passport-local` |
| **Refresh** | Refresh token verification and re-issuance |
| **Recovery** | OTP-based password recovery (recover-login, recover-password, update-password) |
| **Verify** | OTP-based email/account verification |
| **Router** | `?provider=` query dispatch to named OAuth guards |

Internally the module is structured in three layers:

- **Domain** — aggregates, ports, policies, events, exceptions; no Passport,
  HTTP or JWT library code. The ports use Nest's `@Injectable()` and the CQRS
  buses.
- **Application** — CQRS command/query handlers that orchestrate the domain.
- **Infrastructure** — Passport strategies, JWT service, Zod request schemas,
  config, the `AuthUserContextOverlay` gateway.

A key design point: **Passport strategies never issue tokens.** A strategy
validates credentials and places the authenticated *user* on `request.user`.
Your controller then issues the access/refresh token pair by executing
`IssueAuthenticatedResponseCommand` on the `CommandBus`. This keeps
strategies transport-agnostic and token issuance overridable via
[ports](#port-settings).

OAuth provider strategies (Apple, GitHub, Google) live in separate packages
(`@concepta/nestjs-auth-apple`, `-github`, `-google`). This module provides
the `AuthRouterGuard` dispatcher that routes to them and the OAuth utility
types they depend on.

---

## Installation

```bash
yarn add @concepta/nestjs-authentication
```

Peer dependencies:

```bash
yarn add rxjs @nestjs/common @nestjs/config @nestjs/core @nestjs/swagger
```

`@nestjs/cqrs` is also a peer, marked optional in `peerDependenciesMeta`,
but is required in practice — every port-backed feature (recovery, verify,
OAuth router) dispatches through it.

Requirements:

- **ESM-only** — the package ships native ES modules (no CommonJS build).
- **Node.js >= 22.12**
- **NestJS 12**
- **Express** — the module runs on Nest's Express platform
  (`@nestjs/platform-express`) only. Fastify is not supported.

Zod v4 and `@standard-schema/spec` are regular dependencies — you do not need
to install them yourself unless you author your own schemas.

---

## Quick Start

The minimal setup — JWT bearer auth only, no local login, no MFA — needs
`settings.jwt`, `settings.strategies.jwt` and a `ports.user`: the JWT guard
looks up the token's user through `UserPort` on every call, and startup
fails with `AuthenticationFeatureConfigException` without one. Once `ports`
is given, `password`, `otp`, `recoveryNotification` and `verifyNotification`
are required too (see [Port Settings](#port-settings)); the
[End-to-End Example](#end-to-end-example) shows how to write each one:

```typescript
import { AuthenticationModule } from '@concepta/nestjs-authentication';

@Module({
  imports: [
    AuthenticationModule.forRoot({
      settings: {
        jwt: {
          access: {
            secret: process.env.JWT_ACCESS_SECRET,
            signOptions: { expiresIn: '15m' },
          },
          refresh: {
            secret: process.env.JWT_REFRESH_SECRET,
            signOptions: { expiresIn: '7d' },
          },
        },
        strategies: {
          jwt: {},      // activates JwtStrategy + global APP_GUARD
        },
      },
      ports: {
        user: {
          getByIdQuery: GetUserByIdQuery,
          getBySubjectQuery: GetUserBySubjectQuery, // the JWT guard's lookup
          getByUsernameQuery: GetUserByUsernameQuery,
          getByEmailQuery: GetUserByEmailQuery,
          confirmEmailCommand: ConfirmUserEmailCommand,
        },
        password: { /* ... */ },
        otp: { /* ... */ },
        recoveryNotification: { /* ... */ },
        verifyNotification: { /* ... */ },
      },
    }),
  ],
  // the handlers for the classes above (End-to-End Example, Step 1)
  providers: [...userQueryHandlers, ...userCommandHandlers],
})
export class AppModule {}
```

All routes are protected by default. Mark public routes with `@AuthPublic()`.
When applying the decorator to an entire controller class, pass
`{ classLevel: true }` — without it, a runtime warning is emitted on every
request that hits the class-level decorator:

```typescript
import { AuthPublic } from '@concepta/nestjs-authentication';

// class level — explicit opt-in required
@AuthPublic({ classLevel: true })
@Controller('health')
export class HealthController {
  @Get()
  check() { return 'ok'; }
}

// method level — no option needed
@Controller('info')
export class InfoController {
  @AuthPublic()
  @Get()
  version() { return '1.0.0'; }
}
```

Activate additional features by adding keys to `settings.strategies` and
`settings.mfa` and supplying the corresponding `ports.*` settings. See the
[Configuration Reference](#configuration-reference) and the
[End-to-End Example](#end-to-end-example) below.

---

## End-to-End Example

This example wires up local login, refresh, and JWT bearer auth. The scenario:

- `POST /auth/login` — accepts `username`/`password`, returns
  `accessToken` + `refreshToken`.
- `POST /token/refresh` — accepts `refreshToken`, returns a new token pair.
- `GET /me` — returns the authenticated user (protected by the global JWT guard).

### Step 1 — Implement UserPort queries and handlers

The module needs to look up users by id, subject (JWT sub), username, and
email. You provide CQRS Query/Command classes that implement the port interfaces.

```typescript
// src/user/queries/get-user-by-username.query.ts
import { PlainLiteralObject } from '@nestjs/common';
import { Query } from '@nestjs/cqrs';
import {
  AuthenticationUserResult,
  GetUserByUsernameQueryInterface,
} from '@concepta/nestjs-authentication';

export class GetUserByUsernameQuery
  extends Query<AuthenticationUserResult>
  implements GetUserByUsernameQueryInterface
{
  constructor(
    public readonly ctx: PlainLiteralObject,
    public readonly username: string,
  ) {
    super();
  }
}
```

```typescript
// src/user/queries/get-user-by-username.handler.ts
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthenticationUserResult } from '@concepta/nestjs-authentication';
import { GetUserByUsernameQuery } from './get-user-by-username.query';
import { UserEntity } from '../user.entity';

@QueryHandler(GetUserByUsernameQuery)
export class GetUserByUsernameHandler
  implements IQueryHandler<GetUserByUsernameQuery>
{
  constructor(
    @InjectRepository(UserEntity)
    private readonly repo: Repository<UserEntity>,
  ) {}

  async execute(query: GetUserByUsernameQuery): Promise<AuthenticationUserResult> {
    return this.repo.findOne({
      where: { username: query.username },
      select: { id: true, email: true, username: true, active: true },
    });
  }
}
```

The user these queries return is the one placed on `request.user`, unchanged,
and a controller that returns it sends it to the client. Return only what is
safe to send: never the password hash or salt. Password checks load the hash
themselves (Step 2).

Repeat this pattern for `GetUserByIdQuery`, `GetUserBySubjectQuery`,
`GetUserByEmailQuery` and `ConfirmUserEmailCommand` — each implementing the
corresponding interface exported from `@concepta/nestjs-authentication`
(`GetUserByIdQueryInterface`, `GetUserBySubjectQueryInterface`,
`GetUserByEmailQueryInterface`, `ConfirmUserEmailCommandInterface`).
`ConfirmUserEmailCommand` carries `ctx` and the `id` of the user whose email
a verification passcode confirmed; see [Email Verification](#email-verification).

### Step 2 — Implement PasswordPort commands

Password hashing and validation come from `@concepta/nestjs-password`. Its
`PasswordValidationService.validate()` takes the plain password and the stored
hash:

```typescript
// src/user/commands/validate-password.command.ts
import { PlainLiteralObject } from '@nestjs/common';
import { Command } from '@nestjs/cqrs';
import {
  ValidatePasswordCommandInterface,
} from '@concepta/nestjs-authentication';
import { ReferenceIdInterface } from '@concepta/nestjs-core';

export class ValidatePasswordCommand
  extends Command<boolean>
  implements ValidatePasswordCommandInterface
{
  constructor(
    public readonly ctx: PlainLiteralObject,
    public readonly password: string,
    public readonly target: ReferenceIdInterface,
  ) {
    super();
  }
}
```

```typescript
// src/user/commands/validate-password.handler.ts
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PasswordValidationService } from '@concepta/nestjs-password';
import { ValidatePasswordCommand } from './validate-password.command';
import { UserRepository } from '../user.repository';

@CommandHandler(ValidatePasswordCommand)
export class ValidatePasswordHandler
  implements ICommandHandler<ValidatePasswordCommand>
{
  constructor(
    private readonly userRepo: UserRepository,
    private readonly passwordValidationService: PasswordValidationService,
  ) {}

  async execute(command: ValidatePasswordCommand): Promise<boolean> {
    const user = await this.userRepo.findById(command.target.id);
    if (!user || !user.passwordHash) return false;
    return this.passwordValidationService.validate({
      password: command.password,
      passwordHash: user.passwordHash,
    });
  }
}
```

Alternatively, dispatch `ValidatePasswordCommand` from
`@concepta/nestjs-password` itself on the `CommandBus` — the package registers
its own `ValidatePasswordHandler` that performs the same check.

When `UserPort` finds no user for a username, local sign-in sends
`ValidateUnknownPasswordCommand` instead, with no target. Its handler hashes
the password against a fixed dummy hash and returns `false`, so an unknown
username costs a hash like a known one. It looks nothing up: there is no
user to name. The sign-in is refused whatever it returns.

```typescript
// src/user/commands/validate-unknown-password.handler.ts
import { randomUUID } from 'node:crypto';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  PasswordStorageService,
  PasswordValidationService,
} from '@concepta/nestjs-password';
import { ValidateUnknownPasswordCommand } from './validate-unknown-password.command';

@CommandHandler(ValidateUnknownPasswordCommand)
export class ValidateUnknownPasswordHandler
  implements ICommandHandler<ValidateUnknownPasswordCommand>
{
  // A real hash, made once like a stored one: comparing against a malformed
  // hash returns at once and does no work.
  private readonly dummy: Promise<{ passwordHash: string }>;

  constructor(
    passwordStorageService: PasswordStorageService,
    private readonly passwordValidationService: PasswordValidationService,
  ) {
    this.dummy = passwordStorageService.hash(randomUUID());
  }

  async execute(command: ValidateUnknownPasswordCommand): Promise<boolean> {
    const { passwordHash } = await this.dummy;
    await this.passwordValidationService.validate({
      password: command.password,
      passwordHash,
    });
    return false;
  }
}
```

`ValidateUnknownPasswordCommand` implements
`ValidateUnknownPasswordCommandInterface` (`ctx` and `password`). Provide
`SetPasswordCommand` in the same way (implementing
`SetPasswordCommandInterface`).

### Step 3 — Wire up the module

```typescript
// src/app.module.ts
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { AuthenticationModule } from '@concepta/nestjs-authentication';

import { GetUserByIdQuery } from './user/queries/get-user-by-id.query';
import { GetUserBySubjectQuery } from './user/queries/get-user-by-subject.query';
import { GetUserByUsernameQuery } from './user/queries/get-user-by-username.query';
import { GetUserByEmailQuery } from './user/queries/get-user-by-email.query';
import { ConfirmUserEmailCommand } from './user/commands/confirm-user-email.command';
import { ValidatePasswordCommand } from './user/commands/validate-password.command';
import { ValidateUnknownPasswordCommand } from './user/commands/validate-unknown-password.command';
import { SetPasswordCommand } from './user/commands/set-password.command';
import { userQueryHandlers, userCommandHandlers } from './user/user.handlers';
import { passwordHandlers } from './user/password.handlers';

@Module({
  imports: [
    CqrsModule,
    AuthenticationModule.forRoot({
      settings: {
        jwt: {
          access: {
            secret: process.env.JWT_ACCESS_SECRET,
            signOptions: { expiresIn: '15m' },
          },
          refresh: {
            secret: process.env.JWT_REFRESH_SECRET,
            signOptions: { expiresIn: '7d' },
          },
        },
        strategies: {
          jwt: {},      // enable JwtStrategy + global APP_GUARD
          local: {},    // enable LocalStrategy
          refresh: {},  // enable RefreshStrategy
        },
      },
      ports: {
        user: {
          getByIdQuery: GetUserByIdQuery,
          getBySubjectQuery: GetUserBySubjectQuery,
          getByUsernameQuery: GetUserByUsernameQuery,
          getByEmailQuery: GetUserByEmailQuery,
          confirmEmailCommand: ConfirmUserEmailCommand,
        },
        password: {
          validateCommand: ValidatePasswordCommand,
          validateUnknownCommand: ValidateUnknownPasswordCommand,
          setPasswordCommand: SetPasswordCommand,
        },
        // user, password, otp, recoveryNotification, verifyNotification are
        // all required together once ports is provided (jwt/token are the
        // only optional pair, defaulting if omitted) — supply stubs or real
        // implementations depending on whether you enable settings.mfa.recovery / .verify
        otp: { /* ... */ },
        recoveryNotification: { /* ... */ },
        verifyNotification: { /* ... */ },
      },
    }),
  ],
  providers: [
    ...userQueryHandlers,
    ...userCommandHandlers,
    ...passwordHandlers,
  ],
})
export class AppModule {}
```

### Step 4 — Add login and refresh controllers

`LocalStrategy` validates the request body against the configured login schema
and calls `LocalService.validateUser()`, which invokes `UserPort` and
`PasswordPort`. The validated **user** is placed on `request.user` — the
strategy does not issue tokens. Your controller issues the token pair by
executing `IssueAuthenticatedResponseCommand`:

```typescript
// src/auth/local.controller.ts
import { Controller, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import {
  ApiBody,
  ApiResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  AuthPublic,
  AuthUser,
  AuthenticatedResponseInterface,
  AuthenticatedUserInterface,
  IssueAuthenticatedResponseCommand,
  LocalGuard,
  authenticationResponseSchema,
  localLoginSchema,
} from '@concepta/nestjs-authentication';

// The body is consumed by the Passport strategy, not @Body(), so the
// OpenAPI body schema is provided manually via the schema's JSON Schema bridge.
const localLoginBodySchema = localLoginSchema['~standard'].jsonSchema?.input?.({
  target: 'openapi-3.0',
});

@Controller('auth/login')
@UseGuards(LocalGuard)
@AuthPublic({ classLevel: true })
@ApiTags('auth')
export class LocalController {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiBody({
    schema: localLoginBodySchema,
    description: 'Schema containing username and password.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    standardSchema: authenticationResponseSchema,
    description: 'Schema containing an access token and a refresh token.',
  })
  @ApiUnauthorizedResponse()
  @Post()
  async login(
    @AuthUser() user: AuthenticatedUserInterface,
  ): Promise<AuthenticatedResponseInterface> {
    return this.commandBus.execute(
      new IssueAuthenticatedResponseCommand({}, user.id),
    );
  }
}
```

The refresh controller is shape-identical — `RefreshGuard` verifies the
refresh token, loads the user via `UserPort.getBySubject()`, and the
controller issues a fresh pair:

```typescript
// src/auth/refresh.controller.ts
import { Controller, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import {
  ApiBody,
  ApiResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  AuthPublic,
  AuthUser,
  AuthenticatedResponseInterface,
  AuthenticatedUserInterface,
  IssueAuthenticatedResponseCommand,
  RefreshGuard,
  authenticationResponseSchema,
  refreshSchema,
} from '@concepta/nestjs-authentication';

const refreshBodySchema = refreshSchema['~standard'].jsonSchema?.input?.({
  target: 'openapi-3.0',
});

@Controller('token/refresh')
@UseGuards(RefreshGuard)
@AuthPublic({ classLevel: true })
@ApiTags('auth')
export class RefreshController {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiBody({
    schema: refreshBodySchema,
    description: 'Schema containing a refresh token.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    standardSchema: authenticationResponseSchema,
    description: 'Schema containing an access token and a refresh token.',
  })
  @ApiUnauthorizedResponse()
  @Post()
  async refresh(
    @AuthUser() user: AuthenticatedUserInterface,
  ): Promise<AuthenticatedResponseInterface> {
    return this.commandBus.execute(
      new IssueAuthenticatedResponseCommand({}, user.id),
    );
  }
}
```

```typescript
// src/me/me.controller.ts
import { Controller, Get } from '@nestjs/common';
import { AuthUser } from '@concepta/nestjs-authentication';

@Controller('me')
export class MeController {
  @Get()
  profile(@AuthUser() user: unknown) {
    return user;
  }
}
```

### Step 5 — Test with curl

```bash
# Obtain tokens
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "alice", "password": "s3cr3t"}'
# => { "accessToken": "eyJ...", "refreshToken": "eyJ..." }

# Access a protected route
curl -X GET http://localhost:3000/me \
  -H "Authorization: Bearer eyJ..."

# Refresh tokens
curl -X POST http://localhost:3000/token/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "eyJ..."}'
# => { "accessToken": "eyJ...", "refreshToken": "eyJ..." }
```

The response bodies match `authenticationResponseSchema`, which is published
to OpenAPI as the named component `AuthenticationResponse`.

---

## Features

### JWT Bearer Authentication

Activated by setting `settings.strategies.jwt`. Registers a global `APP_GUARD`
that enforces JWT verification on every route. Token extraction defaults to
`Authorization: Bearer <token>`.

**Decorators:**

- `@AuthPublic()` — turns off the JWT guard on a route, global or applied
  to the route, along with any guard built with `canDisable: true`, and
  sets core's `@PublicRoute()`. At class level, pass
  `@AuthPublic({ classLevel: true })` to make the intent explicit; a
  class-level `@AuthPublic()` without the option triggers a runtime warning
  on every request. A guard that can't be turned off, such as `LocalGuard`
  or `RefreshGuard`, still authenticates on that route. With only the JWT
  guard, a public route has no signed-in user, even when the caller sends
  a valid token.
- `@AuthPublic({ optional: true })` — a public route that still recognises a
  signed-in caller. A valid token signs them in. A 401 from the guard
  leaves the call anonymous instead of failing it; any other error still
  fails it. The module's own guards answer a missing, invalid or expired
  token, a user `UserPort` can't find or who is inactive, and a failed
  lookup with a 401, so those calls go on anonymous: while your user store
  is down, signed-in callers are anonymous here.
  A method's plain `@AuthPublic()` overrides a controller's
  `{ optional: true }`.
- `@AuthUser()` — injects the verified user object into a route parameter.

```typescript
import {
  AuthPublic,
  AuthUser,
  type AuthenticatedUserInterface,
} from '@concepta/nestjs-authentication';

@AuthPublic({ classLevel: true })
@Controller('public')
export class PublicController {
  @Get()
  open() { return 'no token needed'; }

  @Get('catalog')
  @AuthPublic({ optional: true })
  catalog(@AuthUser() user?: AuthenticatedUserInterface) {
    return user ? 'catalog with your prices' : 'catalog';
  }
}

@Controller('private')
export class PrivateController {
  @Get('me')
  whoAmI(@AuthUser() user: unknown) {
    return user;
  }
}
```

**Detecting `@AuthPublic()`:**

`isAuthPublic()` reads the metadata `@AuthPublic()` sets, without depending
on the underlying metadata key — useful in a custom guard that needs to
know whether a route is marked `@AuthPublic()`, optional or not. Checks
every target given, not just the first:

```typescript
import { isAuthPublic } from '@concepta/nestjs-authentication';

isAuthPublic(context.getHandler(), context.getClass()); // boolean
```

To check a route the way the route audit does, use core's
`isPublicRoute()` instead. The audit reads core's `@PublicRoute()` mark,
which `@AuthPublic()` also sets.

**Catching unauthenticated routes at startup:**

Turn on core's [route audit](../nestjs-core/README.md#route-audit) and this
module adds the `requireAuth` rule: startup fails for a route that no
authentication guard runs on and that isn't marked public with core's
`@PublicRoute()`, which `@AuthPublic()` sets.

These count as authentication guards: the global JWT guard, a guard given
as `appGuard` (a class instance), and any guard built with `AuthGuard()`,
subclasses included. A subclass that lets anonymous callers through still
counts, so mark its routes `@AuthPublic({ optional: true })`: each route
then declares that it is open. Marking a route public, `{ optional: true }`
included, also exempts it from access control's `requireAcl` audit rule,
so a missing grant there is not caught at startup. A public route that
writes, such as a sign-in route marked `@AuthPublic()`, is caught by core's
`requirePrivateWrites` until
you allow it (see core's [Route Audit](../nestjs-core/README.md#route-audit)).

When more than one route is non-public and no authentication guard runs on
any of them, globally or on the route, the rule reports one violation for
the whole application, naming no route, rather than one per route. Turning
guards off with `settings.guards.enable: false` does the same. `allow`
can't exempt either, since it names routes. A `settings.guards.disable`
callback decides per call, so the audit can't see what it lets through.

A guard of your own that authenticates without `AuthGuard()` counts once
you mark it `@AuthenticationGuard()`. It must define `AuthUserCtx` itself,
immutably, when nothing has defined it yet, so the guards after it, and an
access control `actorResolver` that reads `AuthUserCtx`, see the user. It
looks nobody up for you either, so refuse inactive users in that guard. An
`actorResolver` that returns no actor for them refuses only routes with a
grant, `assert` (and `can` answers `false`) and governed repository calls:
the user is still signed in everywhere else, and `@AuthUser()` sees them.

With the global JWT guard, a caller without a token is refused (401) by
that guard, whichever of the two runs first (a route or controller guard
of yours always runs after it, since global guards run first); access
control's check, which runs after authentication, never sees the call.
Mark the routes your guard serves `@AuthPublic({ optional: true })`, so
the JWT guard lets them through, or turn the global guard off with
`appGuard: false`:

```typescript
import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import {
  AuthenticationGuard,
  AuthUserCtx,
} from '@concepta/nestjs-authentication';
import { requireAppContext } from '@concepta/nestjs-core';

@Injectable()
@AuthenticationGuard()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly apiKeys: ApiKeyService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = await this.apiKeys.userFor(request.headers['x-api-key']);

    if (!user || user.active !== true) {
      throw new UnauthorizedException();
    }

    const ctx = requireAppContext(context);

    if (!ctx.supports(AuthUserCtx)) {
      ctx.defineOverlay(AuthUserCtx, { user }, { immutable: true });
    }
    return true;
  }
}
```

When a caller sends both a valid token and an API key, the global JWT
guard runs first and defines `AuthUserCtx`, so this guard keeps the JWT
user. The
module's one-user check (`AuthUserConflictException`, see
[Context Overlay](#context-overlay)) holds only between guards built with
`AuthGuard()`; compare the users in your guard if they must match.

**Guards exported:**

- `JwtGuard` — `AuthGuard('jwt')` subclass with `canDisable` support.
- `AuthGuard` — base factory function; use to build custom guards:
  `AuthGuard(strategyName, options?)`. See `AuthGuardOptions` and
  `AuthGuardCtr` for the option/constructor types.

**Custom token extraction:**

Configure `settings.strategies.jwt` with `jwtFromRequest` (a
`JwtFromRequestFunction` from `passport-jwt`) to change how tokens are
extracted. `ExtractJwt` is re-exported for convenience:

```typescript
import { ExtractJwt } from '@concepta/nestjs-authentication';

settings: {
  strategies: {
    jwt: {
      jwtFromRequest: ExtractJwt.fromUrlQueryParameter('token'),
    },
  },
}
```

---

### Local (Username/Password) Login

Activated by setting `settings.strategies.local`. Registers a `passport-local`
strategy. On each login request the strategy:

1. Validates the request body against the configured `loginSchema` by calling
   its Standard Schema `~standard.validate` method (throws
   `LocalInvalidLoginDataException` on schema issues).
2. Calls `LocalService.validateUser()`, which uses `UserPort.getByUsername()`
   to find the user and `PasswordPort.validate()` to verify the password.
3. Returns the validated **user**, which Passport places on `request.user`.

Token issuance is your controller's responsibility — execute
`IssueAuthenticatedResponseCommand(ctx, user.id)` on the `CommandBus` as shown
in the [End-to-End Example](#end-to-end-example).

**Exported symbols:** `LocalGuard`, `LocalService`, `localLoginSchema`,
`LocalCredentialsInterface`, `LocalServiceInterface`,
`LocalValidateUserInterface`.

**Customize field names and validation:**

```typescript
settings: {
  strategies: {
    local: {
      usernameField: 'email',      // default: 'username'
      passwordField: 'pass',       // default: 'password'
      loginSchema: myLoginSchema,  // optional StandardSchemaV1; default: localLoginSchema
    },
  },
}
```

`loginSchema` accepts any Standard Schema implementation — a plain Zod v4
schema works out of the box. The default `localLoginSchema` requires
`username` (max 255 chars) and `password` (max 72 chars). When you remap
`usernameField`/`passwordField`, the strategy validates an object keyed by
your custom field names, so a custom schema should declare those keys.

The default field names can also be set through the environment variables
`AUTH_LOCAL_USERNAME_FIELD` and `AUTH_LOCAL_PASSWORD_FIELD` (read by the
module's default config).

**Exceptions:** `LocalUnauthorizedException`, `LocalUsernameNotFoundException`,
`LocalUserInactiveException`, `LocalInvalidPasswordException`,
`LocalInvalidLoginDataException`, `LocalInvalidCredentialsException`.

---

### Refresh Tokens

Activated by setting `settings.strategies.refresh`. Registers a Passport
strategy that reads a refresh token from the request body (`refreshToken`
field by default), verifies it via `JwtPort`, and loads the user with
`UserPort.getBySubject()`. The **user** lands on `request.user`; your
controller issues the new access + refresh pair with
`IssueAuthenticatedResponseCommand` (see the
[End-to-End Example](#end-to-end-example)).

A refresh token can't be revoked, and refreshing doesn't retire the old one:
it stays valid until it expires. Every refresh looks its user up, so turning
the user off (or removing them) stops their refresh tokens; changing the
refresh keys stops everyone's.

**Exported symbols:** `RefreshGuard`, `refreshSchema` (validates
`refreshToken` as a JWT via `z.jwt()`).

**Custom token extraction:**

```typescript
import { ExtractJwt } from '@concepta/nestjs-authentication';

settings: {
  strategies: {
    refresh: {
      jwtFromRequest: ExtractJwt.fromBodyField('token'),
    },
  },
}
```

**Exceptions:** `RefreshException`, `RefreshUnauthorizedException`.

---

### Password Recovery

Activated by setting `settings.mfa.recovery`. Provides the following flows,
all requiring `ports.user`, `ports.password`, `ports.otp` and
`ports.recoveryNotification`:

| Flow | `RecoveryService` method | Description |
|---|---|---|
| Recover login | `recoverLogin(ctx, email)` | Sends the user's username to their email |
| Recover password | `recoverPassword(ctx, email)` | Generates an OTP passcode and sends it by email |
| Validate passcode | `validatePasscode(ctx, passcode)` | Validates the OTP passcode |
| Update password | `updatePassword(ctx, passcode, newPassword)` | Uses the passcode up, sets a new password, notifies the user and clears their recovery OTPs |
| Revoke recoveries | `revokeAllUserPasswordRecoveries(ctx, email)` | Clears all active recovery OTPs for a user |

**Exported symbols:** `RecoveryService`, `recoveryRecoverLoginSchema`,
`recoveryRecoverPasswordSchema`, `recoveryUpdatePasswordSchema`,
`recoveryValidatePasscodeSchema`, `RecoveryRecoverLoginParamsInterface`,
`RecoveryRecoverPasswordParamsInterface`,
`RecoveryUpdatePasswordParamsInterface`,
`RecoveryValidatePasscodeParamsInterface`, `RecoveryException`,
`RecoveryOtpInvalidException`.

**Controller pattern:** validate bodies with the exported schemas via the
native `@Body()` schema option and `StandardSchemaValidationPipe`:

```typescript
import {
  Body,
  Controller,
  PlainLiteralObject,
  Post,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { Ctx } from '@concepta/nestjs-core';
import {
  AuthPublic,
  RecoveryRecoverPasswordParamsInterface,
  RecoveryService,
  recoveryRecoverPasswordSchema,
} from '@concepta/nestjs-authentication';

@Controller('auth/recovery')
@AuthPublic({ classLevel: true })
export class RecoveryController {
  constructor(private readonly recoveryService: RecoveryService) {}

  @Post('/password')
  async recoverPassword(
    @Ctx() ctx: PlainLiteralObject,
    @Body({
      schema: recoveryRecoverPasswordSchema,
      pipes: [new StandardSchemaValidationPipe()],
    })
    recoverPasswordParams: RecoveryRecoverPasswordParamsInterface,
  ): Promise<void> {
    await this.recoveryService.recoverPassword(
      ctx,
      recoverPasswordParams.email,
    );
  }
}
```

**Shipped OTP defaults** (override under `settings.mfa.recovery.otp`):

```typescript
settings: {
  mfa: {
    recovery: {
      otp: {
        namespace: 'userOtp',
        category: 'auth-recovery',
        type: 'uuid',
        expiresIn: '1h',
        duplicateStrategy: 'DEACTIVATE',
        rateSeconds: 60,    // window, in seconds, that rateThreshold counts over
        rateThreshold: 5,   // max requests within rateSeconds window
      },
    },
  },
}
```

**Notification dispatch:** Recovery events are dispatched fire-and-forget via
`RecoveryNotificationPort`, which calls `CommandBus.execute()` with the command
class you provide in `ports.recoveryNotification`. Register a `@CommandHandler`
for each command class in your application module. A rejecting handler is not
silent — see [Custom Notification Commands](#custom-notification-commands)
for the `NotificationSendFailedEvent` published on failure.

```typescript
ports: {
  recoveryNotification: {
    sendRecoverLoginNotificationCommand: SendRecoverLoginCommand,
    sendRecoverPasswordNotificationCommand: SendRecoverPasswordCommand,
    sendPasswordUpdatedNotificationCommand: SendPasswordUpdatedCommand,
  },
}
```

Each command receives `(ctx, email, ...params)` — see
`SendRecoverLoginNotificationCommandInterface`,
`SendRecoverPasswordNotificationCommandInterface`, and
`SendPasswordUpdatedNotificationCommandInterface` for the exact shapes.

---

### Email Verification

Activated by setting `settings.mfa.verify`. Provides OTP-based email
verification using two endpoints — send and confirm. A confirmed passcode
sends `UserPort`'s `confirmEmailCommand` for the user it was made for; your
handler decides what confirming does (record the verified email, activate a
new account) and returns the user, or `null` if it finds none. Verification
sets nothing on the user itself: `active` means only "allowed to sign in",
so a user you turned off stays off however often they verify, unless your
handler turns them on. With no handler registered, confirming fails and
confirms nobody.

Updating a password and confirming a user both use their passcode up through
the OTP port's `consume` (with `@concepta/nestjs-otp`, wire `consumeCommand`
to its `ConsumeOtpCommand`), which returns the passcode's user and removes the
passcode in one call. Each then clears the feature's passcodes of only that
user. For a passcode to be single-use under concurrent requests, run the
consume handler inside a transaction.

**`VerifyService` methods:** `send(ctx, { email })`,
`validatePasscode(ctx, { passcode })`, `confirmUser(ctx, { passcode })`,
`revokeAllUserVerifyToken(ctx, { email })`.

**Exported symbols:** `VerifyService`, `verifySchema`, `verifyUpdateSchema`,
`VerifySendParamsInterface`, `VerifyConfirmParamsInterface`,
`VerifyException`, `VerifyOtpInvalidException`.

**Controller pattern** (same native `@Body()` schema option as recovery):

```typescript
import {
  Body,
  Controller,
  Patch,
  PlainLiteralObject,
  Post,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { Ctx } from '@concepta/nestjs-core';
import {
  AuthPublic,
  VerifyConfirmParamsInterface,
  VerifySendParamsInterface,
  VerifyService,
  verifySchema,
  verifyUpdateSchema,
} from '@concepta/nestjs-authentication';

@Controller('auth/verify')
@AuthPublic({ classLevel: true })
export class VerifyController {
  constructor(private readonly verifyService: VerifyService) {}

  @Post('/send')
  async send(
    @Ctx() ctx: PlainLiteralObject,
    @Body({
      schema: verifySchema,
      pipes: [new StandardSchemaValidationPipe()],
    })
    verifyParams: VerifySendParamsInterface,
  ): Promise<void> {
    await this.verifyService.send(ctx, { email: verifyParams.email });
  }

  @Patch('/confirm')
  async confirm(
    @Ctx() ctx: PlainLiteralObject,
    @Body({
      schema: verifyUpdateSchema,
      pipes: [new StandardSchemaValidationPipe()],
    })
    verifyUpdateParams: VerifyConfirmParamsInterface,
  ): Promise<void> {
    const { passcode } = verifyUpdateParams;
    await this.verifyService.confirmUser(ctx, { passcode });
  }
}
```

**Shipped OTP defaults** (override under `settings.mfa.verify.otp`):

```typescript
settings: {
  mfa: {
    verify: {
      otp: {
        namespace: 'userOtp',
        category: 'auth-verify',
        type: 'uuid',
        expiresIn: '24h',
        duplicateStrategy: 'DEACTIVATE',
        rateSeconds: 60,
        rateThreshold: 5,
      },
    },
  },
}
```

**Notification dispatch:** `VerifyNotificationPort` fires
`sendVerifyNotificationCommand` via the command bus. The command receives
`(ctx, email, passcode, tokenExp)` — see `SendVerifyNotificationCommandInterface`.
A rejecting handler publishes `NotificationSendFailedEvent` — see
[Custom Notification Commands](#custom-notification-commands):

```typescript
ports: {
  verifyNotification: {
    sendVerifyNotificationCommand: SendVerifyCommand,
  },
}
```

---

### OAuth Provider Router

`AuthRouterGuard` dispatches auth requests to named provider guards based on
the `?provider=` query parameter. It does not implement any OAuth strategy
itself — the strategies live in downstream provider packages.

**Login flow:**

```text
GET /auth/login?provider=google   →   AuthRouterGuard   →   AuthGoogleGuard
```

**Callback flow** (OAuth `code` + `state`):

```text
GET /auth/callback?code=xxx&state={"provider":"google"}
  →   AuthRouterGuard (extracts provider from state JSON)
  →   AuthGoogleGuard
```

**Wiring provider guards:**

```typescript
import { AuthGithubGuard } from '@concepta/nestjs-auth-github';
import { AuthGoogleGuard } from '@concepta/nestjs-auth-google';

AuthenticationModule.forRoot({
  // ...settings + ports...
  guards: [
    { name: 'google', guard: AuthGoogleGuard },
    { name: 'github', guard: AuthGithubGuard },
  ],
})
```

The `AuthRouterGuard` is exported and can be applied to any controller:

```typescript
import { AuthRouterGuard, AuthPublic } from '@concepta/nestjs-authentication';

@AuthPublic()
@UseGuards(AuthRouterGuard)
@Get('login')
async login() {}

@AuthPublic()
@UseGuards(AuthRouterGuard)
@Get('callback')
async callback(@Req() req: Request) {
  return req.user;
}
```

**OAuth utility types** (used by provider packages, re-exported here):
`OAuthAuthenticateOptionsInterface`, `OAuthParamsInterface`,
`OAuthRequestInterface`, `processOAuthParams`.

**Router exceptions:** All router errors extend `AuthRouterException`, the
only router exception in the public exports. Client mistakes — a missing
`?provider=` parameter or a provider with no registered guard — are rejected
with **400 Bad Request**. Server-side misconfiguration (missing guard config,
invalid guard) surfaces as 500. An `HttpException` thrown by the delegated
provider guard (e.g. a Passport strategy rejecting credentials) is re-thrown
unchanged — the router does not rewrite its status or body, so its message is
the provider guard's own. Any other
unexpected failure from the provider guard is wrapped as
`AuthRouterAuthenticationFailedException` with **500** and `fault: 'internal'`.

The router's own refusals send a fixed message: none names the provider asked
for or repeats what the provider guard said. The provider, and for a wrapped
failure the guard's error, are in the exception's `context` for logs. A
provider is a registered name only: a name a plain object inherits, such as
`constructor`, is refused like any unregistered one.

---

## Validation Schemas

All request/response bodies are described by Zod v4 schemas built with the
schema helpers from `@concepta/nestjs-core`:

- `conformsTo<T>()(schema)` — pins the schema's output type to a domain
  interface at compile time.
- `withOpenApi(schema)` — attaches a JSON Schema bridge so the schema can be
  rendered into OpenAPI (used for request bodies).
- `withNamedComponent(schema, name)` — additionally registers the schema as a
  named OpenAPI component (used for `authenticationResponseSchema` →
  `AuthenticationResponse`).

| Schema | Shape | Conforms to |
|---|---|---|
| `localLoginSchema` | `{ username: string (≤255), password: string (≤72) }` | `AuthenticationLoginInterface` |
| `refreshSchema` | `{ refreshToken: jwt }` | `AuthenticationRefreshInterface` |
| `authenticationResponseSchema` | `{ accessToken: string, refreshToken: string }` | `AuthenticatedResponseInterface` |
| `verifySchema` | `{ email: email }` | `VerifySendParamsInterface` |
| `verifyUpdateSchema` | `{ passcode: string (≤36) }` | `VerifyConfirmParamsInterface` |
| `recoveryRecoverLoginSchema` | `{ email: email }` | `RecoveryRecoverLoginParamsInterface` |
| `recoveryRecoverPasswordSchema` | `{ email: email }` | `RecoveryRecoverPasswordParamsInterface` |
| `recoveryUpdatePasswordSchema` | `{ passcode: string (≤36), newPassword: string (≤72) }` | `RecoveryUpdatePasswordParamsInterface` |
| `recoveryValidatePasscodeSchema` | `{ passcode: string (≤36) }` | `RecoveryValidatePasscodeParamsInterface` |

Two usage patterns:

- **Body consumed by your controller** — pass the schema to the native
  `@Body({ schema, pipes: [new StandardSchemaValidationPipe()] })` option;
  OpenAPI documentation is derived automatically.
- **Body consumed by a Passport strategy** (local login, refresh) — the
  strategy validates internally via the schema's `~standard.validate`; document
  the body manually:

  ```ts
  @ApiBody({
    schema: theSchema['~standard'].jsonSchema?.input?.({
      target: 'openapi-3.0',
    }),
  })
  ```

Responses are documented with
`@ApiResponse({ status, standardSchema: authenticationResponseSchema })`.

---

## Configuration Reference

### Module Options

```typescript
AuthenticationModule.forRoot({
  settings?: AuthenticationSettingsInterface;
  ports?: AuthenticationPortsInterface;
  // extras (passed as the second arg to setExtras):
  appGuard?: false | CanActivate;
  guards?: AuthRouterGuardConfigInterface[];
})
```

`forRoot` / `forRootAsync` set `global: true` (module available app-wide).
`register` / `registerAsync` do not, but they are not feature-scoped auth:
Passport keeps one strategy per name for the whole process, and each
registration adds its own application-wide guard and interceptor. Configure
`settings.strategies` in one registration only; startup fails with
`AuthenticationStrategyRegistrationException` when more than one does in the
same application. A further registration without strategies, for example to
sign tokens with other keys, is fine.

The check sees one application. Passport strategies are shared by the whole
process, so two applications in one process that both configure strategies
still replace each other's: run one application per process, or configure
strategies in one of them.

### JWT Settings

Configured under `settings.jwt` (see `JwtPolicySettingsInterface`). Both
`access` and `refresh` accept `TokenOptionsInterface`, which extends
`JwtModuleOptions` from `@nestjs/jwt` minus `secretOrPrivateKey` and
`secretOrKeyProvider` (and narrows `secret`/`publicKey` to `string | Buffer`).
`issuer`, `audience`, `algorithms` and `clockTolerance` (under
`signOptions`/`verifyOptions`) all pass straight through to the underlying
`@nestjs/jwt` calls, same as `expiresIn`.

```typescript
settings: {
  jwt: {
    access: {
      secret: process.env.JWT_ACCESS_SECRET,   // min 32 chars recommended
      signOptions: { expiresIn: '15m', issuer: 'my-app', audience: 'my-api' },
      verifyOptions: { issuer: 'my-app', audience: 'my-api' },
    },
    refresh: {
      secret: process.env.JWT_REFRESH_SECRET,  // must differ from access secret
      signOptions: { expiresIn: '7d' },
    },
  },
}
```

Asymmetric keys (RS256/ES256) work the same way, via `privateKey`/`publicKey`
instead of a shared `secret` — set `signOptions.algorithm`/`verifyOptions.algorithms`
to match:

```typescript
settings: {
  jwt: {
    access: {
      privateKey: process.env.JWT_ACCESS_PRIVATE_KEY, // sign
      publicKey: process.env.JWT_ACCESS_PUBLIC_KEY,   // verify
      signOptions: { algorithm: 'RS256', expiresIn: '15m' },
      verifyOptions: { algorithms: ['RS256'] },
    },
  },
}
```

`secretOrKeyProvider` — `@nestjs/jwt`'s hook for dynamic/JWKS key resolution
— is deliberately **not** part of `TokenOptionsInterface`: it's a
module-level construct, and this package always registers the underlying
`NestJwtModule` with empty options, resolving keys per call instead. Setting
it here would type-check and then silently never run. For JWKS or other
external token verification, override at the `JwtPort` tier instead — see
[Two-Tier CQRS Architecture](#two-tier-cqrs-architecture) below.

Defaults when `signOptions.expiresIn` is omitted: access = **1h**, refresh =
**24h** — and the module emits a `process.emitWarning`
(`AUTHENTICATION_JWT_NO_EXPIRY`) urging you to set it explicitly. Warnings
are also emitted for secrets shorter than 32 characters
(`AUTHENTICATION_JWT_WEAK_SECRET`).

Access and refresh tokens need their own keys: startup fails with
`JwtSharedKeyException` if `access` and `refresh` share a `secret`, a
`publicKey` or a `privateKey` (compared by their bytes, however each is
given), or name keys of one key pair in any of those fields, such as one
side's private key and the other's public key (compared by public half; key
material that can't be read as a key is compared by its bytes only).

Every token the module signs also carries a `token_use` claim, `access` or
`refresh`, and the module's verifier refuses a token whose claim
isn't the type it is verifying, or that has none. A refresh token is never
accepted as a bearer token, and an access token never mints new tokens,
whatever the keys. Tokens issued before this claim existed are refused, so
callers sign in again.

### Strategy Settings

Presence of a strategy key activates that Passport strategy:

```typescript
settings: {
  strategies: {
    jwt?: JwtStrategyPolicySettingsInterface;     // { jwtFromRequest? }
    local?: LocalStrategyPolicySettingsInterface; // { usernameField?, passwordField?, loginSchema? }
    refresh?: RefreshStrategyPolicySettingsInterface; // { jwtFromRequest? }
  },
}
```

Omitting a strategy key entirely disables that strategy.
`loginSchema` is any `StandardSchemaV1` (default: `localLoginSchema`).

The JWT and refresh strategies need a `ports.user` to start: they look up
the token's user on every call and refuse a missing or inactive one.

To check a token yourself, send one of these queries on your `QueryBus`,
picked by whether its user must be looked up too:

| Call | Checks |
| --- | --- |
| `VerifyAccessTokenQuery` / `VerifyRefreshTokenQuery` | The token only |
| `ValidateTokenQuery(ctx, payload)` | A verified payload's user: `false` for a missing or inactive one |
| `ValidateAndVerifyAccessTokenQuery` / `ValidateAndVerifyRefreshTokenQuery` | The token, then its user: throws for a missing or inactive one |

The user checks need a `UserPort`: without one they throw
`AuthenticationUserPortRequiredException` (500, fault `usage`) before
checking anything, reporting the missing port as a misconfiguration
rather than refusing the caller. To check tokens another service issues
without a `UserPort`, use `VerifyAccessTokenQuery` / `VerifyRefreshTokenQuery`.

### MFA Settings

> **Naming note:** despite the name, this is OTP-based password recovery and
> email/account verification (see the [Features](#features) table above) —
> not a second factor at login. There is no login-time MFA step today.

Presence of an MFA key activates that feature:

```typescript
settings: {
  mfa: {
    recovery?: AuthenticationMfaFeatureSettingsInterface; // { otp?: Partial<...> }
    verify?: AuthenticationMfaFeatureSettingsInterface;   // { otp?: Partial<...> }
  },
}
```

`OtpPolicySettingsInterface`:

```typescript
{
  otp: {
    category: string;           // groups OTPs (e.g. 'auth-recovery')
    namespace: string;          // OTP repository namespace (e.g. 'userOtp')
    type: string;               // OTP type (e.g. 'uuid', 'numeric')
    expiresIn: string;          // e.g. '1h'
    duplicateStrategy?: 'ALLOW' | 'DEACTIVATE';
    rateSeconds?: number;       // 0 disables rate limiting (emits warning)
    rateThreshold?: number;     // 0 disables rate limiting (emits warning)
  }
}
```

Each `otp` field you give replaces only that default; the rest keep theirs,
so leaving out `rateSeconds` or `rateThreshold` keeps the rate limit. Either
one at `0` turns the limit off and emits a warning.

A known email past its passcode rate limit (the OTP port refusing with a 429)
is answered as an unknown email is: nothing is sent, and the response has the
same status and body, so the limit doesn't reveal whether an email has an
account. A custom OTP port's create handler must refuse for its rate limit
with an `HttpException` of status 429; any other error reaches the caller.

Shipped defaults: both features use
`namespace: 'userOtp'`, `type: 'uuid'`, `duplicateStrategy: 'DEACTIVATE'`,
`rateSeconds: 60`, `rateThreshold: 5`; recovery uses
`category: 'auth-recovery'` with `expiresIn: '1h'`, verify uses
`category: 'auth-verify'` with `expiresIn: '24h'`.

### Port Settings

Ports connect the module's domain layer to your application's CQRS handlers.
`jwt` and `token` are optional and fall back to built-in defaults; once `ports`
is provided, `user`, `password`, `otp`, `recoveryNotification` and
`verifyNotification` are all required together:

```typescript
ports: {
  jwt?: JwtPortSettings;                        // optional; defaults are used if omitted
  user: UserPortSettings;                       // required
  password: PasswordPortSettings;               // required
  otp: OtpPortSettings;                         // required
  recoveryNotification: RecoveryNotificationPortSettings;  // required
  verifyNotification: VerifyNotificationPortSettings;       // required
}
```

Each setting object maps port methods to Command/Query constructor classes that
your application registers as CQRS handlers. See the
[End-to-End Example](#end-to-end-example) for a full wiring pattern.

**Built-in token commands/queries** (exported; send them on your
`CommandBus` / `QueryBus`):

| Symbol | Type |
|---|---|
| `IssueAccessTokenCommand` | `Command<string>` |
| `IssueRefreshTokenCommand` | `Command<string>` |
| `IssueAuthenticatedResponseCommand` | `Command<AuthenticatedResponseInterface>` |
| `VerifyAccessTokenQuery` | `Query<PlainLiteralObject>` |
| `VerifyRefreshTokenQuery` | `Query<PlainLiteralObject>` |
| `ValidateTokenQuery` | `Query<boolean>` |
| `ValidateAndVerifyAccessTokenQuery` | `Query<PlainLiteralObject>` |
| `ValidateAndVerifyRefreshTokenQuery` | `Query<PlainLiteralObject>` |

The built-in token handlers are always registered. To change how tokens are
signed or verified, override `ports.jwt`.

### Extras

```typescript
AuthenticationModule.forRoot({
  // extras are passed directly alongside settings/ports:
  appGuard?: false | CanActivate;
  guards?: AuthRouterGuardConfigInterface[];
})
```

- `appGuard: false` — disables the global `APP_GUARD` entirely.
- `appGuard: myGuard` — a guard instance, used as the `APP_GUARD` in place
  of `JwtGuard`, as is: nothing is injected into it. To use a `JwtGuard`
  subclass, set `appGuard: false` and register it as `APP_GUARD` yourself
  (see [Disabling the Global Guard](#disabling-the-global-guard)).
- `guards` — registers named guards for `AuthRouterGuard` dispatch.

`appGuard` applies only when `settings.strategies.jwt` is set. A guard given
as `appGuard` without it fails startup with
`AuthenticationFeatureConfigException`, instead of being left unregistered.

---

## Exceptions

All exceptions in this package extend `RuntimeException` from
`@concepta/nestjs-core`, which itself extends Nest's `HttpException` — no
custom exception filter registration is required. Errors render on the wire
as:

```json
{
  "statusCode": 401,
  "message": "The provided username or password is incorrect. Please try again.",
  "errorCode": "AUTH_LOCAL_INVALID_CREDENTIALS_ERROR",
  "error": "Unauthorized"
}
```

A local sign-in refused for an unknown username, an inactive user or a wrong
password sends exactly this body, whatever the cause; the password is checked
before whether the user is active. The cause is the exception's class
(`LocalUsernameNotFoundException`, `LocalUserInactiveException`,
`LocalInvalidPasswordException`), and the username is in its `context`, both
for logs only.

The full list of exported exception classes is in the
[Exports Reference](#exports-reference).

---

## Advanced

### Two-Tier CQRS Architecture

The module uses a two-tier CQRS chain for token operations:

```text
Your code
  ↓ dispatches IssueAccessTokenCommand
  → IssueAccessTokenHandler
      ↓ calls JwtPort.signAccessToken()
      → JwtPort dispatches SignAccessTokenCommand
        → SignAccessTokenHandler
            ↓ calls JwtService.signAccessToken()
```

The override point is the `JwtPort` tier: provide custom `ports.jwt` settings
to swap out the signing/verification CQRS classes. The token commands and
queries above it are the module's own and always go through `JwtPort`.

Default `JwtPort` settings use the built-in `SignAccessTokenCommand`,
`SignRefreshTokenCommand`, `JwtVerifyAccessTokenQuery`, and
`JwtVerifyRefreshTokenQuery`.

#### Verifying externally-issued tokens (JWKS / OIDC)

By default, `JwtVerifyAccessTokenQuery` verifies tokens this module itself
issued, against `settings.jwt`. To accept tokens from an external identity
provider (Azure AD/Entra, Auth0, etc.) instead, provide a
`ports.jwt.verifyAccessTokenQuery` implementing `JwtVerifyTokenQueryInterface`
that verifies against the provider's JWKS endpoint (e.g. via `jwks-rsa`) and
checks `iss`/`aud` — this is the tier `create-verify-token-callback.util.ts`
wires into the JWT Passport strategy for you, so no other module code needs
to change. A verifier you supply replaces the module's `token_use` check
along with its key check: refusing the provider's other token types (an ID
token, a refresh token) is yours, by whatever claim that provider writes.

This alone does not "log in" a caller: `JwtStrategy.validate` still calls
`UserPort.getBySubject` with the verified token's subject and throws
`JwtUnauthorizedException` if no matching local user exists (see
`infrastructure/strategies/jwt/jwt.strategy.ts`). Verifying an external
token and auto-provisioning a local user on first sight are two different
concerns — the latter needs either a pre-provisioning step or a custom
`UserPort`/strategy, not just a `ports.jwt` override. `nestjs-federated`
handles the adjacent "link this external identity to a local user" problem,
but performs no token verification itself.

### Custom Notification Commands

Recovery and verify notifications are dispatched fire-and-forget. The module
provides the port interface contracts; you provide the handlers:

```typescript
import { Command } from '@nestjs/cqrs';
import {
  SendRecoverPasswordNotificationCommandInterface,
} from '@concepta/nestjs-authentication';

export class SendRecoverPasswordCommand
  extends Command<void>
  implements SendRecoverPasswordNotificationCommandInterface
{
  constructor(
    public readonly ctx: PlainLiteralObject,
    public readonly email: string,
    public readonly passcode: string,
    public readonly tokenExp: Date,
  ) {
    super();
  }
}

@CommandHandler(SendRecoverPasswordCommand)
export class SendRecoverPasswordHandler
  implements ICommandHandler<SendRecoverPasswordCommand>
{
  constructor(private readonly mailer: MailerService) {}

  async execute(command: SendRecoverPasswordCommand): Promise<void> {
    await this.mailer.sendMail({
      to: command.email,
      template: 'recover-password',
      context: { passcode: command.passcode, expires: command.tokenExp },
    });
  }
}
```

If your command handler rejects, the port publishes `NotificationSendFailedEvent`
on the `EventBus` — it carries `ctx`, `email`, the command class, and an
`AuthenticationEmailException` wrapping the original error. Register an
`@EventsHandler(NotificationSendFailedEvent)` to log or retry; the send
itself is never retried by the module and the originating request is
unaffected.

### Disabling the Global Guard

To disable the global guard entirely:

```typescript
AuthenticationModule.forRoot({
  // settings.jwt and ports as in the Quick Start
  settings: { jwt, strategies: { jwt: {} } },
  ports,
  appGuard: false,
})
```

To protect only specific routes, leave the global guard enabled and use
`@AuthPublic()` on handlers (or `@AuthPublic({ classLevel: true })` on
controllers) that should be publicly accessible.

`settings.guards.disable` is a callback that skips authentication for any
call it returns `true` for. It runs on every request, so base it on the
route, never on what the client sends: a callback that skips JWT when an
`x-api-key` header is present lets any client turn authentication off by
sending that header. For callers authenticated another way, such as API
keys, authenticate them in a guard of their own instead (see the
`ApiKeyGuard` example under
[JWT Bearer Authentication](#jwt-bearer-authentication)). With the global
JWT guard, a caller without a token is refused (401) by that guard,
whichever of the two runs first (a route or controller guard of yours
always runs after it): mark its routes `@AuthPublic({ optional: true })`,
or set `appGuard: false`.

`settings.guards.disable` and `settings.guards.enable: false` apply only to
the JWT guard and guards built with `canDisable: true`. `LocalGuard`,
`RefreshGuard` and `AuthRouterGuard` still run.

To replace the default `JwtGuard` with a subclass of your own as the global
guard, set `appGuard: false` and register the subclass as `APP_GUARD`
yourself, so Nest injects its dependencies. `forRoot` registers the module
globally, so the `GuardsPolicy` the guard needs resolves in any module.
`appGuard` itself takes a guard instance and uses it as is, injecting
nothing into it, so a `JwtGuard` subclass created with `new` fails on every
call.

```typescript
import { Injectable, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';

import {
  AuthenticationModule,
  JwtGuard,
} from '@concepta/nestjs-authentication';

@Injectable()
class MyAppGuard extends JwtGuard {
  // override canActivate or handleRequest
}

@Module({
  imports: [
    AuthenticationModule.forRoot({
      // settings.jwt and ports as in the Quick Start
      settings: { jwt, strategies: { jwt: {} } },
      ports,
      appGuard: false,
    }),
  ],
  providers: [{ provide: APP_GUARD, useClass: MyAppGuard }],
})
export class AppModule {}
```

`appGuard` applies only when `settings.strategies.jwt` is set; a guard given
without it fails startup.

### What "public route" means

Several marks and settings open a route, and each means something slightly
different today:

| What you write | What it does |
| --- | --- |
| `@AuthPublic()` | Opens the route to guards built with `canDisable` (`JwtGuard`), signing nobody in. `LocalGuard`, `RefreshGuard` and `AuthRouterGuard` still run. Also sets core's public-route mark, which the route audit reads. |
| `@AuthPublic()` on a controller | Opens every route of the controller the same way; a route's own mark wins. Warns on every request unless you pass `{ classLevel: true }`, which changes nothing else. |
| `@AuthPublic({ optional: true })` | Opens the route, but signs in a caller whose credentials check out; a 401 lets the call through as nobody, any other error fails it. A route's own plain `@AuthPublic()` turns its controller's optional off. |
| `isAuthPublic(...targets)` | Is `true` when any target carries the mark, with no precedence between them. |
| `settings.guards.enable: false` | Opens every `canDisable` guard for every call. The route audit then reports one violation. |
| `settings.guards.disable` | Opens a `canDisable` guard for the calls it returns `true` for, after the marks are read, signing nobody in. The route audit can't see it. |
| Core's `@PublicRoute()` alone | The route audit counts the route as public, but it opens no guard. |

The route audit reads only core's public-route mark, so it treats an optional
route as public too.

### Context Overlay

The authenticated user is published into the Rockets `AppContextHost` as the
`AuthUserCtx` overlay:

```typescript
import { AuthUserCtx } from '@concepta/nestjs-authentication';
import { getAppContext } from '@concepta/nestjs-core';

// In a handler on HTTP, where it is always defined (with no user on a
// call nobody authenticated):
const { user } = getAppContext(request).with(AuthUserCtx);

// In a guard, or anything that may run before AuthUserContextOverlay
// (such as an interceptor that runs before it), where it is absent until
// a guard built with AuthGuard() that authenticates the call defines it:
const ctx = getAppContext(request);
const user = ctx.supports(AuthUserCtx) ? ctx.with(AuthUserCtx).user : undefined;
```

This is exactly how the `@AuthUser()` decorator resolves the user, and it is
useful in command/query handlers that need access to the authenticated user
without taking it as a parameter.

The signed-in user is not yet an actor: repositories governed by an
authority, and access control, decide by core's `ActorCtx`. Access
control's `actorResolver` turns this user into one, with the roles your
application gives them:

```typescript
AccessControlModule.forRoot({
  actorResolver: {
    actorFor: async (ctx) => {
      const host = AppContextHost.from(ctx);
      const user = host.supports(AuthUserCtx)
        ? host.with(AuthUserCtx).user
        : undefined;
      return user
        ? { kind: 'role', roles: await rolesOf(user.id), userId: user.id }
        : undefined;
    },
  },
});
```

A guard built with `AuthGuard()` that authenticates a call defines
`AuthUserCtx`, immutably. Guards that run after it, such as an
authorization guard, can read the user, and nothing later in the call can
change who the user is. One call acts for one user: a second such guard
that authenticates the same user (the same `id`) changes nothing, and one
that authenticates someone else refuses the call with
`AuthUserConflictException` (401), as it does when either user has no
`id`. This check holds only between guards built with `AuthGuard()`: a
guard of your own that defines `AuthUserCtx` only when it is absent keeps
the user an earlier guard signed in.

In a guard of your own that authenticates, mark it
`@AuthenticationGuard()` and define `AuthUserCtx` yourself, immutably, when
nothing has defined it yet, so the guards after it see the user (see the
`ApiKeyGuard` example under
[JWT Bearer Authentication](#jwt-bearer-authentication)):

```typescript
const ctx = requireAppContext(context);

if (!ctx.supports(AuthUserCtx)) {
  ctx.defineOverlay(AuthUserCtx, { user }, { immutable: true });
}
```

Setting only `request.user` isn't enough. `AuthUserContextOverlay` copies
`request.user` into `AuthUserCtx` when nothing defined it, but only after
every guard has run. Until then, a guard after yours, or an access control
`actorResolver` asked before the overlay (from a grant's guard, or from
`AccessContextOverlay`, an interceptor that may run first), that reads
`AuthUserCtx` finds it undefined. On a call nobody authenticated, such as
a public route, the overlay defines it with no user. Don't define
`AuthUserCtx` in a handler
or interceptor on HTTP: an authenticating guard or `AuthUserContextOverlay`
defines it, and redefining it fails.

A guard that runs *before* authentication sees neither `request.user` nor
`AuthUserCtx`, so authentication must run before access control's guard.
Keep it global, or put its `@UseGuards` below the access-control decorator
at the same level (class or method): the lower decorator's guard runs
first. A guard on the controller runs before one on a method.

The module's own sign-ins (local login, and the JWT and refresh guards,
which need a `UserPort` to start) refuse a user whose `active` isn't
`true`, the same way as a user `UserPort` can't find.
`ValidateTokenQuery` and the `ValidateAndVerify*` queries look the user up
too: `ValidateTokenQuery` answers `false` for a missing or inactive user, and
the `ValidateAndVerify*` queries throw a 401. They require a `UserPort` and
throw `AuthenticationUserPortRequiredException` (500, `usage`) without one.
`VerifyAccessTokenQuery` / `VerifyRefreshTokenQuery` check only the token.
A guard of your own looks
nobody up: refuse inactive users in that guard. An `actorResolver` that
returns no actor for them refuses only routes with a grant, `assert` (and
`can` answers `false`) and governed repository calls: the user is still
signed in everywhere else, and `@AuthUser()` sees them. Where the module
looks the user up, turning a user off takes effect on their next call,
with no need to wait for their tokens to expire.

The overlay reads `request.user`, so it attaches on HTTP only, and so does
access control's `AccessContextOverlay`. A guard built with `AuthGuard()`
reads the HTTP request only. On any other transport it reads nothing from
the message and refuses the call with `AuthTransportUnsupportedException`
(the transport's exception filter decides what the caller gets; over HTTP
it would be a 401), unless the guard is off for that handler: on a guard
that can be turned off, such as the JWT guard, `@AuthPublic()` (`{ optional:
true }` included) lets it through with no user, as do `settings.guards` and
its `disable` callback. To authenticate another transport's calls in such a
guard, override `getRequest` to return that transport's request; it defines
no `AuthUserCtx`. So on other transports nothing in this module defines
`AuthUserCtx`: core's [RPC (preview)](../nestjs-core/README.md#rpc-preview)
shows how a message handler signs its caller in and what protects it. In a
WebSocket gateway, `@AuthUser()` throws `AppContextUnavailableException`.

---

## Exports Reference

### Module and Registration

| Symbol | Description |
|---|---|
| `AuthenticationModule` | `forRoot`, `forRootAsync`, `register`, `registerAsync` |
| `AuthenticationOptionsInterface` | Module options shape |
| `AuthenticationOptionsExtrasInterface` | Extras (appGuard, guards) shape |
| `AuthenticationPortsInterface` | Ports configuration shape |
| `AuthenticationSettingsInterface` | Settings shape (jwt, strategies, mfa, guards) |
| `AuthenticationStrategiesSettingsInterface` | `settings.strategies` shape |
| `AuthenticationMfaSettingsInterface` | `settings.mfa` shape |

### Guards and Strategies

| Symbol | Description |
|---|---|
| `JwtGuard` | JWT bearer guard (`AuthGuard('jwt')`) |
| `LocalGuard` | Local strategy guard (`AuthGuard('local')`) |
| `RefreshGuard` | Refresh token guard (`AuthGuard('refresh')`) |
| `AuthRouterGuard` | OAuth provider dispatcher |
| `AuthRouterGuardsRecord` | Named-guard record type for the router |
| `AuthRouterGuardConfigInterface` | `{ name, guard }` config entry |
| `AuthGuard` | Guard factory function |
| `AuthGuardOptions` | `{ canDisable? }` guard options |
| `AuthGuardCtr` | Guard constructor type |
| `JwtStrategy` | `passport-jwt` strategy |
| `JwtPassportStrategy` | Low-level Passport JWT strategy base |
| `JwtPassportOptionsInterface` | Options for `JwtPassportStrategy` |
| `PassportStrategyFactory` | Factory for creating Passport strategies |
| `createVerifyTokenCallback` | Builds a `JwtVerifyTokenCallback` from `JwtPort` |
| `JwtVerifyTokenCallback` | Token verification callback type |

### Decorators

| Symbol | Description |
|---|---|
| `@AuthPublic(options?)` | Turns off the JWT guard and any `canDisable: true` guard on a route or a whole controller (at class level, pass `{ classLevel: true }` to silence the per-request warning), and sets core's `@PublicRoute()` |
| `AuthPublicOptions` / `AuthPublicMetadata` | Decorator option/metadata types |
| `@AuthUser()` | Injects the authenticated user into a route parameter |
| `@AuthenticationGuard()` | Declares a guard of your own as authentication for the `requireAuth` route audit rule |

### Schemas

| Symbol | Description |
|---|---|
| `authenticationResponseSchema` | Access + refresh token response (OpenAPI component `AuthenticationResponse`) |
| `localLoginSchema` | Default login body (`username`, `password`) |
| `refreshSchema` | Refresh request body (`refreshToken` as JWT) |
| `recoveryRecoverLoginSchema` | Recover-login request body |
| `recoveryRecoverPasswordSchema` | Recover-password request body |
| `recoveryUpdatePasswordSchema` | Update-password request body |
| `recoveryValidatePasscodeSchema` | Validate-passcode request body |
| `verifySchema` | Verify send request body |
| `verifyUpdateSchema` | Verify confirm request body |

### Services

| Symbol | Description |
|---|---|
| `JwtService` | Low-level JWT sign/verify service |
| `LocalService` | Username/password user validation (`validateUser`) |
| `RecoveryService` | Recovery flows (see [Password Recovery](#password-recovery)) |
| `VerifyService` | Verification flows (see [Email Verification](#email-verification)) |

### Ports

| Symbol | Description |
|---|---|
| `JwtPort` / `JwtPortSettings` | Sign/verify raw JWTs |
| `UserPort` / `UserPortSettings` | User lookup and email confirmation |
| `PasswordPort` / `PasswordPortSettings` | Password validation and set |
| `OtpPort` / `OtpPortSettings` | OTP create/validate/consume/clear |
| `RecoveryNotificationPort` / `RecoveryNotificationPortSettings` | Recovery email dispatch |
| `VerifyNotificationPort` / `VerifyNotificationPortSettings` | Verify email dispatch |
| `AUTHENTICATION_JWT_PORT_TOKEN` | Injection token for `JwtPort` |

**Port command/query contracts:** `SignTokenCommandInterface`,
`JwtVerifyTokenQueryInterface`, `GetUserByIdQueryInterface`, `GetUserBySubjectQueryInterface`,
`GetUserByUsernameQueryInterface`, `GetUserByEmailQueryInterface`,
`ConfirmUserEmailCommandInterface`,
`ValidatePasswordCommandInterface`,
`ValidateUnknownPasswordCommandInterface`, `SetPasswordCommandInterface`, `CreateOtpCommandInterface`,
`ValidateOtpQueryInterface`, `ConsumeOtpCommandInterface`,
`ClearOtpCommandInterface`,
`SendRecoverLoginNotificationCommandInterface`,
`SendRecoverPasswordNotificationCommandInterface`,
`SendPasswordUpdatedNotificationCommandInterface`,
`SendVerifyNotificationCommandInterface`.

### Policies

| Symbol | Description |
|---|---|
| `JwtPolicy` / `JwtPolicySettingsInterface` | JWT signing settings (access/refresh secrets, expiry) |
| `JwtStrategyPolicy` / `JwtStrategyPolicySettingsInterface` | JWT Passport strategy settings |
| `LocalStrategyPolicy` / `LocalStrategyPolicySettingsInterface` | Local strategy settings (fields, `loginSchema`) |
| `RefreshStrategyPolicy` / `RefreshStrategyPolicySettingsInterface` | Refresh strategy settings |
| `GuardsPolicy` / `GuardsPolicySettingsInterface` | Guard enable/disable settings |
| `RecoveryPolicy` / `RecoveryPolicySettingsInterface` | Recovery OTP settings |
| `VerifyPolicy` / `VerifyPolicySettingsInterface` | Verify OTP settings |
| `OtpPolicy` / `OtpPolicySettingsInterface` | Base OTP policy |

### Domain Interfaces, Aggregates, and Events

| Symbol | Description |
|---|---|
| `Token` | Token lifecycle aggregate |
| `TokenIssuedEvent` | Emitted when a token is issued |
| `TokenRevokedEvent` | Raised by `Token.revoke()`; no shipped flow revokes a token or checks for one (see [Refresh Tokens](#refresh-tokens)) |
| `NotificationSendFailedEvent` | Emitted when a verify/recovery notification send fails |
| `TokenInterface` / `TokenType` / `TokenCreatableInterface` | Token shapes |
| `TokenOptionsInterface` | Per-token JWT options (extends `JwtModuleOptions`) |
| `AuthenticatedUserInterface` | Shape of `request.user` |
| `AuthenticatedResponseInterface` | `{ accessToken, refreshToken }` |
| `AuthenticationLoginInterface` | Login credentials shape |
| `AuthenticationRefreshInterface` | `{ refreshToken }` shape |
| `AuthenticationAccessInterface` | `{ accessToken }` shape |
| `AuthorizationPayloadInterface` | JWT payload (`sub`, ...) |
| `AuthenticationUserInterface` / `AuthenticationUserResult` | UserPort result shapes |
| `AuthenticationOtpInterface` / `AuthenticationOtpCreatableInterface` | OtpPort shapes |
| `LocalCredentialsInterface` / `LocalValidateUserInterface` / `LocalServiceInterface` | Local login contracts |
| `RecoveryRecoverLoginParamsInterface` | `{ email }` |
| `RecoveryRecoverPasswordParamsInterface` | `{ email }` |
| `RecoveryUpdatePasswordParamsInterface` | `{ passcode, newPassword }` |
| `RecoveryValidatePasscodeParamsInterface` | `{ passcode }` |
| `VerifySendParamsInterface` | `{ email }` |
| `VerifyConfirmParamsInterface` | `{ passcode }` |

### Exception Classes

| Symbol | Description |
|---|---|
| `AuthenticationException` | Base domain exception |
| `AuthenticationEmailException` | Notification dispatch failure |
| `TokenException` | Base token exception |
| `TokenAlreadyRevokedException` | Token revoked twice |
| `JwtSharedKeyException` | Access and refresh settings share a key (startup) |
| `AuthenticationAccessTokenException` | Access token error |
| `AuthenticationRefreshTokenException` | Refresh token error |
| `JwtException` | Base JWT exception |
| `JwtVerifyException` | JWT verification failure |
| `JwtAuthenticationException` | JWT auth failure |
| `JwtUnauthorizedException` | JWT strategy unauthorized |
| `LocalException` | Base local exception |
| `LocalUnauthorizedException` | Local strategy unauthorized |
| `LocalUsernameNotFoundException` | Username not found |
| `LocalUserInactiveException` | User is inactive |
| `LocalInvalidPasswordException` | Password mismatch |
| `LocalInvalidLoginDataException` | Login body failed schema validation |
| `LocalInvalidCredentialsException` | Credentials rejected |
| `RefreshException` | Base refresh exception |
| `RefreshUnauthorizedException` | Refresh strategy unauthorized |
| `RecoveryException` | Base recovery exception |
| `RecoveryOtpInvalidException` | Recovery OTP invalid |
| `VerifyException` | Base verify exception |
| `VerifyOtpInvalidException` | Verify OTP invalid |
| `AuthRouterException` | Base router exception (500 by default; `ProviderMissing`/`ProviderNotSupported` render 400. `AuthRouterGuard` classifies an unexpected provider-guard failure as 500/internal; an `HttpException` raised by the delegated guard is re-thrown unchanged.) |
| `AuthUserConflictException` | Two guards on one call authenticated different users, or either user has no `id` (401) |
| `AuthTransportUnsupportedException` | A guard built with `AuthGuard()`, not turned off for the handler, or `AuthRouterGuard` ran on a call that isn't HTTP (401 over HTTP; `usage`) |
| `AuthenticationUserPortRequiredException` | `validateToken` or a `ValidateAndVerify*` query ran with no `UserPort` configured (500, `usage`) |
| `AuthenticationFeatureConfigException` | Feature misconfiguration |
| `AuthenticationStrategyRegistrationException` | Strategies configured in more than one registration (startup) |

### Default CQRS Commands and Queries

| Symbol | Tier |
|---|---|
| `IssueAccessTokenCommand` | Token |
| `IssueRefreshTokenCommand` | Token |
| `IssueAuthenticatedResponseCommand` | Token |
| `VerifyAccessTokenQuery` | Token |
| `VerifyRefreshTokenQuery` | Token |
| `ValidateTokenQuery` | Token |
| `ValidateAndVerifyAccessTokenQuery` (+ `ValidateAndVerifyAccessTokenQueryInterface`) | Token |
| `ValidateAndVerifyRefreshTokenQuery` (+ `ValidateAndVerifyRefreshTokenQueryInterface`) | Token |
| `SignAccessTokenCommand` | JwtPort |
| `SignRefreshTokenCommand` | JwtPort |
| `JwtVerifyAccessTokenQuery` | JwtPort |
| `JwtVerifyRefreshTokenQuery` | JwtPort |

### Context Overlay Exports

| Symbol | Description |
|---|---|
| `AuthUserCtx` | `OverlayRef` for the authenticated user context |
| `AuthUserContextOverlay` | `APP_INTERCEPTOR` that defines `AuthUserCtx` on calls no guard authenticated |
| `AuthUserContextInterface` | Shape of the user context overlay |

### OAuth Utilities

| Symbol | Description |
|---|---|
| `processOAuthParams` | Extract and normalize OAuth callback params |
| `OAuthAuthenticateOptionsInterface` | Options passed to `passport.authenticate()` |
| `OAuthParamsInterface` | Normalized OAuth params (provider, state, code) |
| `OAuthRequestInterface` | Extended request with OAuth state |
| `ExtractJwt` / `JwtFromRequestFunction` | Re-exports from `passport-jwt` |

---

## Related Packages

**Runtime dependencies:**

- [`@concepta/nestjs-core`](../nestjs-core) — `AppContextHost`, `OverlayRef`,
  `ReferenceId`, schema helpers (`conformsTo`, `withOpenApi`,
  `withNamedComponent`), event/exception base classes.
- [`@concepta/nestjs-password`](../nestjs-password) — password hashing and
  validation (typically used in `PasswordPort` command handlers).
- [`@concepta/nestjs-user`](../nestjs-user) — ready-made user module with
  CQRS queries/commands that satisfy `UserPortSettings`.

**OAuth provider packages** (strategies, guards, and controllers live here):

- [`@concepta/nestjs-auth-apple`](../nestjs-auth-apple) — Apple OAuth2 strategy.
- [`@concepta/nestjs-auth-github`](../nestjs-auth-github) — GitHub OAuth2 strategy.
- [`@concepta/nestjs-auth-google`](../nestjs-auth-google) — Google OAuth2 strategy.
- [`@concepta/nestjs-federated`](../nestjs-federated) — Federated identity storage
  (required by all OAuth provider packages).

**OTP integration** (required for recovery and verify features):

- [`@concepta/nestjs-otp`](../nestjs-otp) — ready-made OTP module with CQRS
  queries/commands that satisfy `OtpPortSettings`.
