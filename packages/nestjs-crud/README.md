# @bitwild/nestjs-crud

Decorator-driven CRUD module for NestJS. Generates REST endpoints from
configuration, with per-method option customization and three controller
build modes: fully generated, pre-decorated, and hybrid.

## Project

[![NPM Latest](https://img.shields.io/npm/v/@bitwild/nestjs-crud)](https://www.npmjs.com/package/@bitwild/nestjs-crud)
[![NPM Downloads](https://img.shields.io/npm/dw/@bitwild/nestjs-crud)](https://www.npmjs.com/package/@bitwild/nestjs-crud)
[![GH Last Commit](https://img.shields.io/github/last-commit/btwld/nestjs-modules?logo=github)](https://github.com/btwld/nestjs-modules)
[![GH Contrib](https://img.shields.io/github/contributors/btwld/nestjs-modules?logo=github)](https://github.com/btwld/nestjs-modules/graphs/contributors)
[![NestJS Dep](https://img.shields.io/github/package-json/dependency-version/btwld/nestjs-modules/peer/@nestjs/common/main?label=NestJS&logo=nestjs&filename=packages%2Fnestjs-crud%2Fpackage.json)](https://www.npmjs.com/package/@nestjs/common)

## Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Module Registration](#module-registration)
- [Architecture Overview](#architecture-overview)
- [Controller Build Modes](#controller-build-modes)
- [Operation Decorators](#operation-decorators)
- [Route Option Decorators](#route-option-decorators)
- [Query String Parameters](#query-string-parameters)
- [Paginated Response](#paginated-response)
- [Serialization and Validation](#serialization-and-validation)
- [OpenAPI Documents](#openapi-documents)
- [Resolvers](#resolvers)
- [Request Policy](#request-policy)
- [CQRS Integration](#cqrs-integration)
- [Specifications and Hooks](#specifications-and-hooks)
- [Exceptions](#exceptions)
- [Entry Points](#entry-points)

## Installation

```sh
yarn add @bitwild/nestjs-crud
# required peers
yarn add @nestjs/common @nestjs/config @nestjs/core @nestjs/swagger rxjs
```

This package is **ESM-only** and targets **NestJS 12** on
**Node >= 22.12**. Request and response shapes are defined with **Zod v4**
schemas (Standard Schema) — `zod` is a direct dependency.

### Dependencies

| Package | Notes |
| --- | --- |
| `@bitwild/nestjs-core` | Core interfaces, utilities, schema helpers, and hook system |
| `@bitwild/nestjs-repository` | Repository abstraction layer |
| `@standard-schema/spec` | Standard Schema types |
| `qs` | Query-string parsing |
| `zod` | Schema validation and serialization (Standard Schema) |

### Peer Dependencies

| Package | Required | Notes |
| --- | --- | --- |
| `@nestjs/common` | Yes | NestJS core — install explicitly, no longer bundled |
| `@nestjs/core` | Yes | Module reference and reflection — install explicitly |
| `@nestjs/config` | Yes | Module option registration via `registerAs` |
| `@nestjs/swagger` | Yes | OpenAPI decorator support — install explicitly |
| `rxjs` | Yes | Interceptor pipeline |
| `@bitwild/nestjs-repository-typeorm` | No | TypeORM repository adapters |
| `@nestjs/cqrs` | No | Only for `CrudCqrsResolver`, from `@bitwild/nestjs-crud/optional/cqrs` |

## Quick Start

Define an entity, Zod schemas, and register a fully generated CRUD endpoint.

### Entity

```ts
import { Entity, PrimaryGeneratedColumn, Column, DeleteDateColumn } from 'typeorm';

@Entity()
export class PhotoEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column()
  description!: string;

  @Column({ default: 0 })
  views!: number;

  @DeleteDateColumn({ nullable: true })
  deletedAt!: Date | null;
}
```

### Schemas

Request and response shapes are Zod schemas. Helpers from
`@bitwild/nestjs-core`:

- `conformsTo<Interface>()(schema)` — pins a schema to a TypeScript interface
  at compile time (no runtime effect)
- `withNamedComponent(schema, id)` — registers the schema as a named OpenAPI
  component (bare component id, e.g. `Photo`)
- `withOpenApi(schema)` — enables OpenAPI JSON schema output for schemas
  documented inline (typically request bodies)

```ts
import { z } from 'zod';
import {
  conformsTo,
  referenceIdSchema,
  withNamedComponent,
  withOpenApi,
} from '@bitwild/nestjs-core';
import { paginatedSchema } from '@bitwild/nestjs-crud';

export const photoSchema = withNamedComponent(
  conformsTo<PhotoEntity>()(
    referenceIdSchema.extend({
      name: z.string(),
      description: z.string(),
      views: z.number(),
      deletedAt: z.date().nullable(),
    }),
  ),
  'Photo',
);

export const photoCreateSchema = withOpenApi(
  photoSchema.pick({
    name: true,
    description: true,
  }),
);

export const photoUpdateSchema = withOpenApi(
  photoSchema.pick({
    name: true,
    description: true,
    views: true,
  }),
);

export const photoPaginatedSchema = withNamedComponent(
  paginatedSchema(photoSchema),
  'PhotoPaginated',
);
```

Required fields suit a route whose responses always hold them. Mark a field
`.optional()` when a response can leave it out (`?select=`,
`allow`/`exclude`, or an authority hiding columns); see
[Serialization](#serialization).

### Feature Module

```ts
import { Module } from '@nestjs/common';
import { Operation } from '@bitwild/nestjs-core';
import { CrudModule } from '@bitwild/nestjs-crud';

@Module({
  imports: [
    CrudModule.forFeature<PhotoEntity>({
      crud: {
        controller: {
          path: 'photos',
          entity: 'photo',
          request: { body: photoSchema },
          response: {
            resource: photoSchema,
            paginated: photoPaginatedSchema,
          },
        },
        operations: [
          { operation: Operation.List },
          { operation: Operation.Read },
          { operation: Operation.Create, request: { body: photoCreateSchema } },
          { operation: Operation.Update },
          { operation: Operation.Delete },
        ],
      },
    }),
  ],
})
export class PhotoModule {}
```

`entity: 'photo'` is the repository key. `CrudModule.forFeature()` imports
that repository on its own, so the adapter can use it — the default
`CrudAdapter`, your own adapter class, or a provider you write that injects
`getDynamicRepositoryToken('photo')`.

### App Module

Register the entity once, in `RepositoryModule.forRoot()`:

```ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RepositoryModule } from '@bitwild/nestjs-repository';
import { TypeOrmPostgresRepositoryModule } from '@bitwild/nestjs-repository-typeorm/postgres';
import { CrudModule } from '@bitwild/nestjs-crud';

@Module({
  imports: [
    TypeOrmModule.forRoot({ /* ... */ }),
    RepositoryModule.forRoot({
      adapters: [
        {
          adapter: TypeOrmPostgresRepositoryModule,
          entities: [{ key: 'photo', entity: PhotoEntity }],
        },
      ],
    }),
    CrudModule.forRoot({}),
    PhotoModule,
  ],
})
export class AppModule {}
```

If you build controllers with `ConfigurableCrudBuilder` and host its
`providers` in your own module, import the repository there yourself:
`RepositoryModule.forFeature(['photo'])`.

### Generated Endpoints

| Method | Path | Operation |
| --- | --- | --- |
| GET | `/photos` | List (paginated) |
| GET | `/photos/:id` | Read |
| POST | `/photos` | Create |
| PATCH | `/photos/:id` | Update |
| DELETE | `/photos/:id` | Delete |

For a complete, runnable application, see the
[Product catalog](./examples/product-catalog) example.

## Module Registration

### forRoot / forRootAsync

Global registration. Required once per application.

```ts
CrudModule.forRoot({})

// Async with factory
CrudModule.forRootAsync({
  useFactory: async () => ({}),
})
```

### forFeature

Per-entity registration. Generates a controller, adapter provider, and
(optionally) CQRS query/command handlers from the configuration object.

```ts
CrudModule.forFeature<PhotoEntity>({
  crud: {
    controller: {
      path: 'photos',
      entity: 'photo',
      request: {
        body: photoSchema,
        params: {
          id: { field: 'id', type: 'uuid', primary: true },
        },
      },
      response: { resource: photoSchema, paginated: photoPaginatedSchema },
    },
    operations: [
      { operation: Operation.List },
      { operation: Operation.Read },
      { operation: Operation.Create, request: { body: photoCreateSchema } },
      { operation: Operation.Update, request: { body: photoUpdateSchema } },
      { operation: Operation.Delete },
      { operation: Operation.SoftDelete, path: 'soft/:id' },
      { operation: Operation.Restore, path: 'restore/:id' },
    ],
  },
})
```

Per-operation `request.body` schemas override the controller-level schema —
for example, a stricter create schema is enforced only on the Create route
while other operations keep the controller default.

### register / registerAsync

Non-global variants of `forRoot`. Identical options, scoped to the importing
module.

## Architecture Overview

```text
HTTP Request
  |
Controller (generated or hand-written)
  |  @CrudController + @CrudList / @CrudCreate / ...
  |
CrudContextOverlay
  |  Parses params, query string into CrudContextInterface
  |
CrudResolver (dispatches operation)
  |
  +-- CrudAdapterResolver  (direct adapter call — default)
  +-- CrudOperationResolver (handler call, no CQRS bus)
  +-- CrudCqrsResolver      (QueryBus / CommandBus)
  |
CrudAdapter
  |  Wraps RepositoryInterface for CRUD semantics
  |
RepositoryAdapter (@bitwild/nestjs-repository)
  |
Repository Adapter (TypeORM, etc.)
```

- **Controller** — Decorated class with operation methods. Can be fully
  generated, hand-written, or a hybrid of both.
- **CrudContextOverlay** — Parses the HTTP request into a
  `CrudContextInterface` (entity name, route params, query string, options)
  and defines it as an overlay on the request context.
- **Resolver** — Dispatches the operation to the adapter directly, through
  a handler, or through the CQRS bus.
- **CrudAdapter** — Wraps a `RepositoryInterface` and adds pagination,
  field filtering, where-clause building, and entity preparation.

### CRUD Context

`CrudContextOverlay` defines the parsed CRUD context as an overlay on the
request context. In hand-written controller methods, unwrap it by passing
the `CrudCtx` overlay reference to the `@Ctx()` parameter decorator:

```ts
@CrudList()
async list(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoEntity>) {
  return this.resolver.list(ctx);
}
```

### Injecting the CRUD Adapter

`InjectCrudAdapter(name)` injects the adapter registered for an entity key
by `CrudModule.forFeature()` — useful for reusing CRUD semantics from
services:

```ts
import { Injectable } from '@nestjs/common';
import { CrudAdapter, InjectCrudAdapter } from '@bitwild/nestjs-crud';

@Injectable()
export class SomeService {
  constructor(
    @InjectCrudAdapter('photo')
    protected readonly crudAdapter: CrudAdapter<PhotoEntity>,
  ) {}
}
```

Name the key exactly as it is registered: keys that differ only in case are
different entities, each with its own adapter. An entity key has one
adapter for the whole application. Two `forFeature()` modules may register
one key, but only with the same adapter class, given as a class. Startup is
refused with `CrudDecoratorException` when two adapters for one key differ
in class or repository, or one of them is given as a provider of its own.
To serve one entity through two different adapters, register it under two
entity keys.

### Operation-to-Repository Mapping

| Operation | Adapter Method | Repository Method |
| --- | --- | --- |
| List | `list()` | `findAndCount()` |
| Read | `read()` | `findOne()` |
| Create | `create()` | `create()` |
| CreateBatch | `createBatch()` | `createMany()` |
| Update | `update()` | `update()` |
| Replace | `replace()` | `replace()` |
| Delete | `delete()` | `delete()` |
| SoftDelete | `softDelete()` | `softDelete()` |
| Restore | `restore()` | `restore()` |

Update, Replace, Delete, SoftDelete and Restore each call `findOne()` first to
resolve the row (Restore, and SoftDelete with `returnDeleted`, with
`withDeleted`), then pass it to the repository operation. That is why they
return `404` for a row the caller
cannot see, and why `@BeforeFindOne`/`@BeforeRead` hooks fire on a `PATCH`.
On an entity an authority governs, that read is the caller's, and it holds
only the columns the caller may read. So the caller also needs `read` on
the entity and on every column the lookup names: the route's params, any
default filter, and the request's `filter`, `or` and `s`. They need `read`
on the version column too (for Update and Replace, and any write sent with
`If-Match`) and on the delete date (for Update, Replace and SoftDelete), or
the repository refuses the write (`403`) naming that column. Only Create
and CreateBatch write without
reading. (A repository write of your own needs no read permission: an
actor who may only create gets back the new row's key.)

Create, CreateBatch, Update and Replace write the route's params into the
row. Under an authority those are columns the write sets, so the caller
must be allowed to write them, except the primary key: it names the row
and is never counted, so `/things/:id` needs no right on `id`. On all but
Replace, a column row scope stamps itself is not counted either, but a
route param naming a scope column is. A Replace needs every column but the
primary key writable, scope columns included.

**Row-scoped entities are scoped on every route, with nothing to add here.**
Because enforcement lives in the repository this table maps onto, a CRUD
controller over an entity declared `rowScope` is scoped without any filter,
guard or interceptor of its own: list returns only the caller's rows, a read,
update or delete aimed at another scope is a `404`, and a create carrying a
foreign scope column in the body is a `403`. This package contains no
row-scope code — do not add a filter expecting to need one. See the Row Scope
section of `@bitwild/nestjs-repository`.

**Nested rows in a body.** A body may carry the rows of a relation marked
`cascade: true` in `RepositoryModule.forRoot()`, and they are written with the
entity: `PATCH` (`update`) creates and updates the rows it lists, and a
to-one relation set to `null` deletes its row; `PUT` (`replace`) also
deletes the ones it leaves out, and `DELETE` deletes them first. Any other
relation in a body is a `400`. Add the relation to your request schema to
accept it. See Cascading writes in
`@bitwild/nestjs-repository`.

**Update / Replace and optimistic locking.** When the entity carries a
version column (every `Common*` base entity), `update`/
`replace` are guarded by an atomic version compare-and-swap in the
repository layer. A concurrent write that lands between this request's read
and its write is rejected with `409 Conflict` (`OptimisticLockException`)
rather than silently clobbering. This requires `RepositoryModule.forRoot()`
to be imported (it provides `TransactionScope`) — see
[Optimistic Locking](../nestjs-repository-typeorm/README.md#optimistic-locking)
in `@bitwild/nestjs-repository-typeorm`.

That in-request guard can't stop the case optimistic locking exists for:
two people editing the same record from a screen. A and B both open a form
at version 1; B saves first (→ version 2); A saves and, without the
mechanism below, still succeeds (→ version 3), silently discarding B's
change — each request only ever compares against its own fresh read.

### Optimistic Locking Over HTTP (`If-Match` / `ETag`)

`nestjs-crud` closes that gap by accepting the client's expected version
as a request header and threading it down to the repository's
`expectedVersion` option (see [nestjs-repository's Expected Version
section](../nestjs-repository/README.md#expected-version)):

```text
GET   /users/1                  -> 200  ETag: "3"
PATCH /users/1  If-Match: "3"   -> 200  ETag: "4"     (wins)
PATCH /users/1  If-Match: "3"   -> 409                (stale, rejected)
```

- **`ETag`** is emitted on Read and on any write that returns the entity
  body — not on a `204`, so Delete/SoftDelete/Restore carry one only with
  `returnDeleted`/`returnRestored` set. It is derived from
  the entity's version column — never from a `version` key in the response
  body, so an unrelated field of that name never produces a bogus
  validator. Narrowing with `?select=` suppresses it defensively, since the
  tag is a row validator that doesn't vary by representation and a client
  that cached the full body must not get served a validator for the wrong
  shape. A Read whose row leaves the version column out (`allow`/`exclude`,
  or an authority hiding it) carries none either, since Read narrows like
  List. There is no `ETag` on List or CreateBatch — HTTP has no per-item
  entity-tag inside a collection body. Suppressing our own `ETag` doesn't
  disable conditional `GET` entirely: Express (or Fastify) still
  auto-generates its own weak, content-hash `ETag` for any response that
  doesn't already carry one, which is a reasonable fallback for
  representation-varying caching — just not the strong, version-based
  validator this feature emits.
- **`If-Match`** accepts exactly one strong entity-tag (`"3"`) or `*`.
  Comma-separated tag lists and weak tags (`W/"3"`) are RFC 9110 features
  for cache revalidation, not lost-update prevention, and are rejected
  with `400 Bad Request`, as is any non-numeric or unquoted value.
  `If-Match: *` states only "the resource must exist," which
  `getOneOrFail`'s 404 already covers with no header at all — it carries
  no version, so it does **not** satisfy `@CrudRequireVersion()` below.
- **A mismatch returns `409 Conflict`** (`OptimisticLockException`,
  `OPTIMISTIC_LOCK_CONFLICT_ERROR`) — the same exception and error code the
  in-request guard already used, not RFC 9110's `412 Precondition
  Failed`, so clients handle every version conflict on this API the same
  way regardless of which guard caught it.
- **Sending `If-Match` at all is optional** by default — omit it and
  behavior is unchanged from before this feature existed. `Update`,
  `Replace`, `Delete`, `SoftDelete`, and `Restore` all honor it; a read
  route never evaluates it — a stale or malformed `If-Match` on a `GET`
  is simply not checked, since a lost-update precondition has no meaning
  on a read.
- **`If-Match` carrying a version, on an entity with no version column,
  returns `400`** — the resource can't honor a precondition it has no way to
  check. `If-Match: *` carries no version and passes through.

If a resource should *require* a precondition rather than merely accept
one, annotate it with `@CrudRequireVersion()` — at the controller level
(`@CrudController({ request: { requireVersion: true } })`) or per route
(`@CrudUpdate({ request: { requireVersion: true } })`, and similarly for
`Replace`/`Delete`/`SoftDelete`/`Restore`), with the route-level setting
overriding the controller default. A request with no `If-Match` naming a
version — including `If-Match: *` — is rejected with
`428 Precondition Required` before the handler ever runs.

Expose the version column in the resource's response schema so
list-then-edit clients have a value to send without an extra `GET`:

```ts
export const userSchema = withNamedComponent(
  conformsTo<UserInterface>()(
    referenceIdSchema.extend({
      name: z.string(),
      version: z.number(),
    }),
  ),
  'User',
);
```

`?select=`/`allow`/`exclude` narrowing drops any field not explicitly
selected, `version` included — use `persist` in the route's query options
if a narrowing client still needs it.

### Query Fields

`?select=`, `?filter=`, `?or=`, `?sort=` and `?s=` name stored columns:
CRUD passes the names to the repository unrenamed. `?filter=`, `?or=` and
`?s=` become the `where` of List, Read and a write's pre-read, joined with
the route's params and default filter. `?sort=` is used on List only (Read
and the pre-read pass no order), and `?select=` on List and Read only.

A field naming no column is a `400` before the repository decides:
`?filter=`, `?or=` and `?s=` on every route that reads, `?select=` on List
and Read, and `?sort=` on List (Read ignores it). So is a route default
filter, or a default sort on List, naming none. A column the caller may not
read is the repository's `403` instead, so the difference shows that a
column exists, even one no schema names; it shows nothing of its value. A
relation-tagged field is left to the repository.

Registered as the `requestPolicy`, `AccessControlCrudPolicy` runs before
these checks on every route a grant checked, Read included, and checks
`filter`, `or`, `sort` and `s`. A field there that is not in the route's
response is a `403` with refusal `field` instead, whether or not it is a
column. When the response schema can't be described, only a caller whose
`read` a rule naming fields limits gets that `403`; for anyone else, CRUD's
`400` applies.

These checks are against every column the entity reports, not the route's
`allow` and `exclude`: a route that leaves a column out of its responses can
still be filtered and sorted by it. To keep callers from filtering or
sorting by a column, hide it from them with an authority, or refuse it in
the request policy.

A route whose `allow` and `exclude` leave none of the entity's columns, such
as `@CrudAllow(['nmae'])`, is refused at startup with
`CrudDecoratorException`.

List and Read narrow alike: a `?select=` is passed as `select`, and without
one the route's columns are passed as `within`, even when the route leaves
none, which the repository refuses. A `?select=` that the route's `allow`
and `exclude` leave with no column is a `400`; with a primary key it always
keeps that key. On an entity an
[authority](../nestjs-repository/README.md#object-authority) governs, a
List or Read without `?select=` returns the route's columns, plus the
primary key and `persist` columns, less the caller's hidden ones. A
`?select=` naming a hidden column is refused (`403`). This holds whether or
not access control shares the authority. A `?select=` is refused too when
the route's primary or `persist` columns are hidden, since every
`?select=` adds them, and so is a `?filter=`, `?or=` or `?s=`, the route's
default filter, or on List a `?sort=` or default sort, naming a hidden
column. Without `?select=`, a `persist` entry naming no column is a `400`
for every caller the authority lets read, checked before their column
limits; with one, it is checked with the selected columns, so a caller
limited to some columns gets a `403`. A caller who may
read none of the route's columns is refused, not given an empty result.
The pre-read of a write passes neither `select` nor `within`, so it holds
every column the caller may read (every column when no authority limits
them; see the operation mapping above).

`allow` and `exclude` narrow List and Read, and the answers of SoftDelete
and Restore. Create, CreateBatch, Update, Replace and Delete answer with the
written row: not narrowed by the route's `allow`/`exclude`, though the
repository still limits them to the columns the caller may read. Past that,
the response schema shapes those answers, so leave out of it any column the
route must not return.

## Controller Build Modes

`ConfigurableCrudBuilder` supports three controller build paths.

### Fully Generated

Zero hand-written controller code. Pass controller options and an operations
array — the builder generates the controller class, methods, and providers.

```ts
import { Operation } from '@bitwild/nestjs-core';
import { ConfigurableCrudBuilder } from '@bitwild/nestjs-crud';

const builder = new ConfigurableCrudBuilder<PhotoEntity>({
  controller: {
    path: 'photos',
    entity: 'photo',
    request: { body: photoSchema },
    response: {
      resource: photoSchema,
      paginated: photoPaginatedSchema,
    },
  },
  operations: [
    { operation: Operation.List },
    { operation: Operation.Read },
    {
      operation: Operation.CreateBatch,
      request: { bodyBatch: photoCreateBatchSchema },
      response: {
        serialization: { resource: photoCreateBatchResponseSchema },
      },
    },
    { operation: Operation.Create, request: { body: photoCreateSchema } },
    { operation: Operation.Update, request: { body: photoUpdateSchema } },
    { operation: Operation.Delete },
  ],
});

const { controllers, providers } = builder.build();
```

Or use `CrudModule.forFeature()` which wraps the builder internally
(see [Module Registration](#module-registration)). The batch schemas are
defined in [Batch Create Schema](#batch-create-schema).

Generated controllers derive `@CrudBody({ schema })` metadata automatically
from each operation's `request.body` / `request.bodyBatch`, so schema
validation is wired without any hand-written code.

### Pre-Decorated

Full control. You write the controller class with all decorators and method
implementations. The builder extracts handler metadata for provider registration.

```ts
import { Inject } from '@nestjs/common';
import { Ctx } from '@bitwild/nestjs-core';
import {
  CrudController,
  CrudList,
  CrudRead,
  CrudCreate,
  CrudBody,
  CrudCtx,
  CrudAdapterResolver,
  CrudResolverInterface,
  CrudContextInterface,
} from '@bitwild/nestjs-crud';

@CrudController({
  path: 'photos',
  entity: 'photo',
  request: { body: photoSchema },
  response: { resource: photoSchema, paginated: photoPaginatedSchema },
})
export class PhotoController {
  constructor(
    @Inject(CrudAdapterResolver)
    private readonly resolver: CrudResolverInterface,
  ) {}

  @CrudList()
  async list(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoEntity>) {
    return this.resolver.list(ctx);
  }

  @CrudRead()
  async read(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoEntity>) {
    return this.resolver.read(ctx);
  }

  @CrudCreate({ request: { body: photoCreateSchema } })
  async create(
    @Ctx(CrudCtx) ctx: CrudContextInterface<PhotoEntity>,
    @CrudBody({ schema: photoCreateSchema }) dto: PhotoCreatable,
  ) {
    return this.resolver.create(ctx, dto);
  }
}

// Register:
CrudModule.forFeature<PhotoEntity>({
  crud: { controller: { class: PhotoController } },
})
```

`@CrudController` also takes Nest's own `@Controller()` options, `host`,
`version`, `scope` and `durable`, and they work as they do on `@Controller()`.

Two rules for hand-written controllers:

- Pass the `CrudCtx` overlay reference to `@Ctx(...)` — a bare `@Ctx()`
  yields the raw application context, not the `CrudContextInterface`
  defined by `CrudContextOverlay`.
- Supply a body schema for validation: either explicitly via
  `@CrudBody({ schema })`, or by setting `request.body` (or `bodyBatch`) on
  the operation decorator or the controller. The validation pipe resolves
  `@CrudBody({ schema })` first, then falls back to `request.body`/
  `bodyBatch` resolved through the metadata hierarchy (method → class) — so
  a controller-level default is validated, not just a docs placeholder for
  `@ApiBody` to render.

#### Query-String Filtering Outside the Nine Operations

A hand-written route only gets `@Ctx(CrudCtx)` — and with it `ctx.query`'s
parsed filter/sort/pagination — when it carries one of the nine
`@Crud<Operation>` decorators (`@CrudList`, `@CrudRead`, etc.). A custom
search/aggregate/report endpoint that doesn't fit any of them still needs a
way to reuse CRUD's query-string contract. `@CrudQueryParams()` parses it
independently of `@CrudController`, an entity, or an operation tag — it
works on any route:

```ts
import { Controller, Get } from '@nestjs/common';
import {
  CrudParsedQueryInterface,
  CrudQueryParams,
  CrudQueryParamsApi,
} from '@bitwild/nestjs-crud';

@Controller('photos/search')
export class PhotoSearchController {
  @Get()
  @CrudQueryParamsApi()
  async search(@CrudQueryParams() query: CrudParsedQueryInterface<PhotoEntity>) {
    // query.filter, query.sort, query.limit, etc. — parsed the same way a
    // generated @CrudList route's ctx.query is.
  }
}
```

It runs the parser's checks only: malformed input, an unknown operator, a
negative or fractional `limit`, `page` or `offset`. The checks that a field
names a column, and the `maxLimit` cap, are the CRUD adapter's, so this
route gets neither: check the field names and cap `limit` before the query
reaches the repository.

`@CrudQueryParamsApi()` documents the same standard filter/sort/pagination
`@ApiQuery` set generated List/Read routes get. Both decorators are optional
and independent — use either on its own if you don't need the other. Route
**path** params aren't covered here; Nest's native `@Param()` already handles
those with no friction.

### Hybrid

Provide a base class and an operations array. Missing methods are
generated. For a method the class already declares, each option its entry
gives is applied, and every other option stays as the method's own
decorators set it. Options are not applied implicitly to a method the class
inherits: an entry giving any is refused at startup; declare the method on
the class, or give the options on its decorator.

```ts
@CrudController({
  path: 'photos',
  entity: 'photo',
  request: { body: photoSchema },
  response: { resource: photoSchema, paginated: photoPaginatedSchema },
})
export class PhotoController {
  // Generated methods call this.crudResolver: inject it under that name.
  constructor(
    @Inject(CrudAdapterResolver)
    protected readonly crudResolver: CrudResolverInterface,
  ) {}

  @CrudList()
  async list(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoEntity>) {
    // Custom list logic
    return this.crudResolver.list(ctx);
  }
}

// list is augmented; read and create are generated
CrudModule.forFeature<PhotoEntity>({
  crud: {
    controller: { class: PhotoController },
    operations: [
      { operation: Operation.List },
      { operation: Operation.Read },
      { operation: Operation.Create, request: { body: photoCreateSchema } },
    ],
  },
})
```

Methods generated from the `operations` array derive `@CrudBody({ schema })`
automatically from `request.body` / `request.bodyBatch`. A method you write
keeps the parameters it binds. If it binds nothing at its first parameter,
that parameter gets the CRUD context; on a body operation with no
`@CrudBody` of its own, its second parameter gets the body, validated
against the entry's or the controller's `request.body`. Parameters of a
method the class inherits are not bound implicitly: if any would need
binding, startup is refused.

### Comparison

| | Fully Generated | Pre-Decorated | Hybrid |
| --- | --- | --- | --- |
| Controller class | Auto-generated | You write it | You write base |
| Method implementations | Auto-generated | You write them | Mix of both |
| Decorator application | Automatic | Manual | Automatic for new; given options for existing |
| Best for | Standard CRUD | Full customization | Partial customization |

## Operation Decorators

Applied at method level. Each decorator sets the HTTP method, default path,
and operation metadata.

| Decorator | HTTP | Default Path | Operation |
| --- | --- | --- | --- |
| `@CrudList()` | GET | `/` | `Operation.List` |
| `@CrudRead()` | GET | `/:id` | `Operation.Read` |
| `@CrudCreate()` | POST | `/` | `Operation.Create` |
| `@CrudCreateBatch()` | POST | `/bulk` | `Operation.CreateBatch` |
| `@CrudUpdate()` | PATCH | `/:id` | `Operation.Update` |
| `@CrudReplace()` | PUT | `/:id` | `Operation.Replace` |
| `@CrudDelete()` | DELETE | `/:id` | `Operation.Delete` |
| `@CrudSoftDelete()` | DELETE | `/:id` | `Operation.SoftDelete` |
| `@CrudRestore()` | PATCH | `/restore/:id` | `Operation.Restore` |

### Operation Options

All operation decorators (and `operations[]` config entries) accept a common
options object:

```ts
{
  path?: string | string[];
  methodName?: string;                    // Target/created method name (config only)
  request?: {
    params?: CrudParamsOptionsInterface;  // URL param config
    body?: CrudSchema;                    // z.ZodType — single-entity body schema
    bodyBatch?: CrudSchema;               // z.ZodType — batch body schema (CreateBatch)
    validation?: StandardSchemaValidationPipeOptions | false;
  };
  response?: {
    resource?: CrudSchema;                // z.ZodType — single resource response
    paginated?: CrudSchema;               // z.ZodType — paginated response
    serialization?: CrudSerializationOptionsInterface;
    returnDeleted?: boolean;              // Delete/SoftDelete only
    returnRestored?: boolean;             // Restore only
  };
  transactional?: boolean | TransactionalOptions;

  // Query operations (List, Read):
  query?: Type<CrudQueryInterface>;
  queryHandler?: Type<CrudQueryHandlerInterface>;

  // Command operations (Create, Update, Replace, Delete, ...):
  command?: Type<CrudCommandInterface>;
  commandHandler?: Type<CrudCommandHandlerInterface>;

  extraDecorators?: ReturnType<typeof applyDecorators>[];

  api?: {
    operation?: ApiOperationOptions;
    query?: ApiQueryOptions[];
    params?: ApiParamOptions;
    body?: ApiBodyOptions;                // Create/CreateBatch/Update/Replace only
    response?: ApiResponseOptions;
  };
}
```

- `CrudSchema` is `z.ZodType` — every request/response shape is a Zod
  (Standard Schema) schema.
- `validation` merges into the `StandardSchemaValidationPipe` used for
  `@CrudBody()` schemas. Available keys: `transform`,
  `validateCustomDecorators`, `validateOptions`, `errorHttpStatusCode`,
  `exceptionFactory`. Pass `false` to disable validation for the body
  (it is still bound, just unvalidated).
- `api.body` is only read by the four write operations that accept a body
  (Create, CreateBatch, Update, Replace); it's ignored on read/delete
  operations. It merges (`description`, `examples`, `required`, ...) into
  the `@ApiBody()` documenting the resolved request body schema — a
  `schema`/`type` set here is superseded by the resolved schema and has no
  effect. The one exception: when no schema resolves anywhere for the
  operation, `api.body` is instead applied verbatim as a plain `@ApiBody()`
  — that is the one case where a `schema`/`type` set here does take effect.
- `response.serialization` is `CrudSerializationOptionsInterface`:
  `{ resource?: CrudSchema; paginated?: CrudSchema }` — schema
  overrides for response serialization.
- `request.params`, `response.resource` and `response.paginated` given on
  an operation replace the controller's for that route, on its decorator
  and in an `operations[]` entry alike. A route's params pin its row as
  the controller's do, so `/by-owner/:ownerId/:id` with both params
  configured reads only a row whose `ownerId` matches.
- With no params configured, a route has one param, `id`, naming the
  entity's primary key column whatever it is called, and typed by the kind
  its repository reports: on a number-keyed entity `/:id` is parsed as a
  number, and a non-numeric id is refused with `400`; on a UUID-keyed one a
  malformed UUID is refused with `400`. Any other key is taken as a string.
  A controller whose entity has no CRUD adapter, such as one dispatching
  through its own resolver, takes `id` as a string. A route taking an id on
  an entity with no primary key column is refused at startup until its
  params are configured.
- The OpenAPI document shows that default `id` as a string, since the
  document is built from the class before any repository exists. Configure
  `request.params` (or `@CrudParams`) to document its type.
- `methodName` targets (or names) a specific controller method in
  hybrid/generated mode, allowing multiple operations of the same type.
- `extraDecorators` on an operation are applied to its method. Given on
  the builder's `controller`, they are applied to the controller class in
  every build mode, including the options a `setExtras` transform returns.
- `transactional` is also accepted in the builder's `controller` for a
  generated controller, where it covers every write operation at once; read
  operations are opted out. An operation's own setting overrides it either
  way. `@CrudController` does not take it: on a hand-written controller, set
  it on each operation decorator.

### Delete/Restore Response Behavior

By default, Delete, SoftDelete, and Restore return `204 No Content`. Set
`returnDeleted: true` or `returnRestored: true` to return `200 OK` with the
entity body:

```ts
{ operation: Operation.Delete, response: { returnDeleted: true } }
{ operation: Operation.SoftDelete, response: { returnDeleted: true } }
{ operation: Operation.Restore, response: { returnRestored: true } }
```

Set on the controller's `response`, they apply to every Delete, SoftDelete
or Restore route that doesn't set its own, so an operation's
`returnDeleted: false` keeps that route at `204`. A route method the
controller inherits isn't changed for it: if the setting would change its
status, startup is refused with `CRUD_DECORATOR_ERROR`. Declare the method
on the controller, or set the option on its decorator.

SoftDelete and Restore answer with the row read again after the write,
narrowed by the route's columns and `?select=` as a Read is, so a soft
delete of a row already deleted, or a restore of a live one, answers the
same way.

Every CRUD write that names a row (Update, Replace, Delete, SoftDelete,
Restore) reads it first, as the caller, so on a governed entity it needs
read permission as well as its own action. Without it, the request is
refused and nothing is written, with or without `returnDeleted` or
`returnRestored`. Restore finds a soft-deleted row, so it needs
`readSoftDeleted` too. So does SoftDelete with `returnDeleted`: it answers
with the deleted row, so it looks for the row among soft-deleted rows too,
and a caller without `readSoftDeleted` is refused before anything is
written.

## Route Option Decorators

Route option decorators configure query behavior on a per-method basis.
Set on the controller, they apply to every route. A method's restrictions
only combine with the controller's, so a route can narrow what the
controller allows but never widen it:

- `@CrudFilter`: the method's filter is ANDed with the controller's.
- `@CrudAllow`: a route may return only columns both lists name.
- `@CrudExclude`: a route leaves out columns either list names.
- `@CrudPersist`, `@CrudSort` and `@CrudJoin`: both lists apply.

Every other option set on the method replaces the controller's.

A route's default filter bounds what its reads find, and the pre-read of
Update, Replace, Delete, SoftDelete and Restore. Create and CreateBatch read
nothing first, so they can write a row the filter would not find. To bound
what a create writes, use row scope or the request policy.

| Decorator | Description |
| --- | --- |
| `@CrudFilter(filter)` | Server-side default filter conditions |
| `@CrudSort(sort)` | Default sort order |
| `@CrudJoin(join)` | Relations to join |
| `@CrudLimit(n)` | Default page size |
| `@CrudMaxLimit(n)` | Maximum page size (pass `false` for none) |
| `@CrudAllow(columns)` | Whitelist query-accessible columns |
| `@CrudExclude(columns)` | Blacklist columns from queries |
| `@CrudPersist(columns)` | Always include these columns in select |
| `@CrudSerialize(options)` | Serialization schema overrides (`{ resource?, paginated? }`) |
| `@CrudValidate(options)` | `StandardSchemaValidationPipeOptions` or `false` to disable |
| `@CrudReturnDeleted(bool)` | Return entity body on delete |
| `@CrudReturnRestored(bool)` | Return entity body on restore |

### Per-Method Example

```ts
@CrudController({
  path: 'photos',
  entity: 'photo',
  request: { body: photoSchema },
  response: { resource: photoSchema, paginated: photoPaginatedSchema },
})
export class PhotoController {
  @CrudList()
  @CrudLimit(20)
  @CrudMaxLimit(100)
  @CrudSort([{ field: 'createdAt', order: 'DESC' }])
  @CrudAllow(['name', 'description', 'createdAt'])
  async list(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoEntity>) {
    return this.resolver.list(ctx);
  }

  @CrudDelete()
  @CrudReturnDeleted(true)
  async delete(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoEntity>) {
    return this.resolver.delete(ctx);
  }
}
```

### CrudQueryOptionsInterface

These decorators map to `CrudQueryOptionsInterface<T>`:

```ts
interface CrudQueryOptionsInterface<T> {
  allow?: EntityColumn<T>[];
  exclude?: EntityColumn<T>[];
  persist?: EntityColumn<T>[];
  filter?: QueryFilterOption<T>;
  sort?: OrderSortKey<T>[];
  limit?: number;
  maxLimit?: number | false;
  join?: JoinClause[];
}
```

## Query String Parameters

The CRUD module parses HTTP query parameters into `CrudParsedQueryInterface`.

### Parameters

| Parameter | Format | Example |
| --- | --- | --- |
| `select` | `field1,field2` | `?select=name,description` |
| `filter` | `field\|\|$op\|\|value` | `?filter=status\|\|$eq\|\|active` |
| `or` | `field\|\|$op\|\|value` | `?or=status\|\|$eq\|\|archived` |
| `sort` | `field,ASC\|DESC` | `?sort=createdAt,DESC` |
| `limit` | whole number, 0 or more | `?limit=25` |
| `offset` | whole number, 0 or more | `?offset=50` |
| `page` | whole number, 0 or more (1-indexed) | `?page=3` |
| `includeDeleted` | `1` or `0` | `?includeDeleted=1` |
| `s` | JSON search object | `?s={"name":{"$contains":"sunset"}}` |

A `limit`, `offset` or `page` that is negative or not whole is refused with
**400**, so a list never takes more rows than its cap.

`includeDeleted=1` lets any single-row operation *locate* a soft-deleted row,
writes included — every one of them re-reads through `getOneOrFail` first.
Without `includeDeleted=1`, an update, replace, delete or soft-delete aimed at
a soft-deleted row returns **404**, because the row is never found; a
SoftDelete with `returnDeleted` is the exception, since it always looks among
soft-deleted rows too. With it, update and replace return **409**, because
the repository refuses to mutate a soft-deleted row. See
[nestjs-repository's Soft-Deleted Immutability
section](../nestjs-repository/README.md#soft-deleted-immutability). On a
governed entity, `includeDeleted=1` needs `readSoftDeleted` as well as
`read`; without it, the request is refused with **403**.

### Comparison Operators

| Operator | Description |
| --- | --- |
| `$eq` | Equal |
| `$ne` | Not equal |
| `$gt` | Greater than |
| `$gte` | Greater than or equal |
| `$lt` | Less than |
| `$lte` | Less than or equal |
| `$starts` | Starts with |
| `$nstarts` | Does not start with |
| `$ends` | Ends with |
| `$nends` | Does not end with |
| `$contains` | Contains substring |
| `$ncontains` | Does not contain |
| `$in` | In list (comma-separated) |
| `$nin` | Not in list |
| `$null` | Is null (no value needed) |
| `$nnull` | Not null (no value needed) |
| `$between` | Between exactly two values (comma-separated) |

A search (`s`) naming any other operator, even beside one of these, is
refused with `400` `CRUD_QUERY_PARSER_ERROR`, as is any malformed search:
an array as a field's value (write `$in`), an `$or` with no branches or with
one that states no condition, or an array or object where an operator takes
one value. An empty `$and` is allowed, and adds nothing.

### Filter Combination Rules

- Multiple `filter` params are AND-combined
- Multiple `or` params provide an alternative set
- When both present: `(AND of filters) OR (AND of ors)`
- The `s` (search) parameter supersedes `filter` and `or`

### Multiple Filters

```text
GET /photos?filter[0]=status||$eq||active&filter[1]=views||$gt||100
```

### Relation Filters and Sorts

Use dot notation to filter or sort by related entity fields:

```text
GET /photos?filter=author.name||$eq||Alice
GET /photos?sort=author.name,ASC
```

The route must join the relation with `@CrudJoin`; a filter or sort on a
relation it doesn't join is refused with `400`:

```ts
@CrudJoin([{ relation: 'author' }])
```

A sort must be on a to-one relation, like a photo's `author`. A sort on a
to-many relation, like an author's `photos`, is refused with `400`, since an
author has no single photo field to sort by.

## Paginated Response

List operations return a paginated response:

```ts
interface CrudResponsePaginatedInterface<T> {
  data: T[];         // Items on current page
  limit: number;     // Items per page
  count: number;     // Items on current page (data.length)
  total: number;     // Total items across all pages
  page: number;      // Current page (1-indexed)
  pageCount: number; // Total number of pages
}
```

It is exported from `@bitwild/nestjs-crud`.

On a list route, the page the paginated schema produces is marked with
`markPage` from `@bitwild/nestjs-core`, so code that runs after CRUD's
serializer, such as an application-wide interceptor, can ask `isPage`.
A page-shaped value from any other route is not marked.

### Page size

A list returns at most 100 rows. A larger `?limit=` gets 100, and so does a
request with no `limit` on a route without `@CrudLimit`. Change the cap for
every route in `forRoot`, or for one route with `@CrudMaxLimit`:

```ts
CrudModule.forRoot({ settings: { maxLimit: 500 } });

export class PhotoController {
  @CrudList()
  @CrudMaxLimit(20)
  async list(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoEntity>) {
    return this.resolver.list(ctx);
  }
}
```

`false` in either place leaves those lists uncapped, so a request with no
`limit` gets every row. Do this only for a table that stays small.

Settings are given to `forRoot` only. Every CRUD module uses them,
`register()` and `forFeature()` included, whatever order they're imported
in, and without `forRoot` the defaults apply. A route that needs a
different cap sets its own `@CrudMaxLimit`.

A `maxLimit` must be a positive whole number or `false`. Any other value,
`0` included, is refused at startup: in settings with
`CrudSettingsException`, and in `@CrudMaxLimit` with
`CrudDecoratorException`.

### Paginated Response Schema

Wrap your resource schema with the `paginatedSchema` factory and register it
as a named OpenAPI component:

```ts
import { withNamedComponent } from '@bitwild/nestjs-core';
import { paginatedSchema } from '@bitwild/nestjs-crud';

export const photoPaginatedSchema = withNamedComponent(
  paginatedSchema(photoSchema),
  'PhotoPaginated',
);
```

`paginatedSchema(itemSchema)` produces the `{ data, limit, count, total,
page, pageCount }` envelope with `data: z.array(itemSchema)`.

### Batch Create Schema

`createBatchSchema(itemSchema)` builds the request body schema for
`Operation.CreateBatch` — an object with a `bulk` array of 1 to 1,000 items.
A longer `bulk` is refused with `400`, without checking its items:

```ts
import { withOpenApi } from '@bitwild/nestjs-core';
import { createBatchSchema } from '@bitwild/nestjs-crud';

export const photoCreateBatchSchema = withOpenApi(
  createBatchSchema(photoCreateSchema),
);

// Response shape for CreateBatch — a bare array of created resources.
// Schema serialization validates the response verbatim, so the batch
// operation must supply an array schema via response.serialization.resource.
export const photoCreateBatchResponseSchema = z.array(photoSchema);
```

Pass them on the CreateBatch operation:

```ts
{
  operation: Operation.CreateBatch,
  request: { bodyBatch: photoCreateBatchSchema },
  response: { serialization: { resource: photoCreateBatchResponseSchema } },
}
```

To allow more or fewer items, pass `max`:

```ts
createBatchSchema(photoCreateSchema, { max: 5000 });
```

Without a batch schema, the adapter still refuses with `400` a `bulk` that
is empty or holds any element that is not an object, so a batch writes
every element the request holds or none. It sets no maximum: a batch schema
you write yourself needs its own `.max()`.

## Serialization and Validation

### Serialization

Responses are serialized through the resolved Zod response schema.
`CrudSerializeInterceptor` picks the paginated schema
(`response.paginated` / `serialization.paginated`) for paginated
payloads and the resource schema (`response.resource` /
`serialization.resource`) otherwise, validates the outgoing payload against
it, and sends the schema's output.

Serialization is fail-closed:

- A `z.object` schema strips the keys it doesn't declare, so an undeclared
  field is not sent. A schema that passes keys through (`z.looseObject`,
  `.passthrough()`, `z.record`, `z.any`) sends every key the response
  holds; use one only where every column may be sent. No key is treated
  specially by its name: a declared `_secret` is sent like any other.
- If the payload does not satisfy the schema, parsing throws instead of
  returning a partially-valid response: a `500` whose message and safe
  message are generic. The schema's issues, which can name a hidden
  column, are kept only on the exception's original error, for logs.
- A response may hold fewer fields than the entity: `?select=`,
  `allow`/`exclude`, and an authority hiding columns all leave fields out.
  Mark every field that can be left out `.optional()` in the response
  schema; a missing required field fails serialization with a `500`.
- If no response schema resolves at all, the interceptor throws a
  `CrudException` rather than returning unserialized data.

Operation-level `response.serialization` (`{ resource, paginated }`)
overrides the controller-level `response.resource` / `response.paginated`
schemas, per route.

### Validation

Request bodies declared with `@CrudBody({ schema })` are validated by a
per-parameter `StandardSchemaValidationPipe` running the Zod schema. The
default `exceptionFactory` prefixes each issue message with its field path,
producing field-identifying `400 Bad Request` messages such as:

```text
name: Too big: expected string to have <=10 characters
```

Override pipe options per-route via `request.validation`:

```ts
@CrudCreate({
  request: {
    body: photoCreateSchema,
    validation: { errorHttpStatusCode: 422 },
  },
})
```

Or with the route decorator:

```ts
@CrudValidate({ errorHttpStatusCode: 422 })
```

Available options (`StandardSchemaValidationPipeOptions` from
`@nestjs/common`): `transform`, `validateCustomDecorators`,
`validateOptions`, `errorHttpStatusCode`, `exceptionFactory`. The
class-validator era options (`whitelist`, `forbidNonWhitelisted`, etc.) no
longer exist — undeclared keys are handled by the schemas themselves.

Pass `validation: false` (or `@CrudValidate(false)`) to disable validation
for that body — the parameter is still bound, just unvalidated.

In hand-written controllers, the validation schema resolves from
`@CrudBody({ schema })` first, falling back to `request.body`/`bodyBatch`
resolved through the metadata hierarchy (method → class) — so a
controller-level default is validated too, not just a docs placeholder for
`@ApiBody` to render (see [Controller Build Modes](#controller-build-modes)).
Builder-generated and hybrid-generated methods derive `@CrudBody({ schema })`
automatically from `operations[].request.body`.

## OpenAPI Documents

Pass the `standardSchemaConverter` from `@bitwild/nestjs-core` when
creating the swagger document so Zod schemas are converted to OpenAPI
component schemas:

```ts
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { standardSchemaConverter } from '@bitwild/nestjs-core';

const doc = SwaggerModule.createDocument(
  app,
  new DocumentBuilder().setTitle('API').setVersion('1.0').build(),
  { standardSchemaConverter },
);
```

Schemas wrapped with `withNamedComponent(schema, 'Photo')` register under
bare component ids (`Photo`, `PhotoPaginated`); schemas wrapped with
`withOpenApi(schema)` are documented inline (typical for request bodies).

A parameter-level `@CrudBody({ schema })` takes precedence over the
per-operation `request.body`/`bodyBatch` schema, which in turn takes
precedence over the controller-level default — so PATCH/PUT document their
own narrower schemas, and a hand-written controller's explicit `@CrudBody`
schema always wins.

## Resolvers

Resolvers control how operations are dispatched from the controller to the
adapter.

| Resolver | Dispatch | When to Use |
| --- | --- | --- |
| `CrudAdapterResolver` | Calls `CrudAdapter` directly | Default. Simple CRUD |
| `CrudOperationResolver` | Resolves handler via `ModuleRef` | Custom handler logic without CQRS |
| `CrudCqrsResolver` | Dispatches via `QueryBus` / `CommandBus` | Full CQRS with sagas and events |

### Choosing a Resolver

A controller dispatches through `CrudAdapterResolver` unless it names
another, in its controller options or with `@CrudResolver()` on the class
(it is refused on a method):

```ts
@CrudController({
  path: 'photos',
  entity: 'photo',
  resolver: CrudCqrsResolver,
  ...
})
```

A hand-written controller injects the resolver it names, so provide it in
that controller's module. `CrudModule` already provides
`CrudAdapterResolver` and `CrudOperationResolver`. A controller built by
`ConfigurableCrudBuilder` needs nothing more: the resolver it names is in
the builder's `providers`.

## Request Policy

A request policy decides whether a CRUD request may run. Its `check()`
gets a `CrudRequestInterface`: the CRUD context (the operation, the parsed
query, the route parameters) and, for a create, batch create, update or
replace, the validated body. Delete, SoftDelete and Restore get no body.
Throw to refuse. Every built-in resolver asks it before dispatching, for
every operation, however the controller was built.

The policy gets the same context and body the operation then runs with. It
decides by throwing or returning, and must not change them: nothing checks
that it didn't, and what it changes is what runs.

`ctx.responsePaths` lists every field path of one record as the route's
response schema sends it (`total`, `lines.sku`), so a policy can tell an
API name from a column name. It is `undefined` when the schema's output
can't be described in full: a schema that transforms the record, or one
that passes unknown keys through. The array is frozen, so nothing that runs
before the policy can change it.

```ts
import { Operation } from '@bitwild/nestjs-core';
import {
  type CrudRequestInterface,
  type CrudRequestPolicyInterface,
} from '@bitwild/nestjs-crud';

class BatchLimitPolicy implements CrudRequestPolicyInterface {
  check({ ctx, body }: CrudRequestInterface) {
    if (ctx.operation === Operation.CreateBatch) {
      // throw to refuse when `body` ({ bulk }) holds too many rows
    }
  }
}

CrudModule.forRoot({ requestPolicy: new BatchLimitPolicy() });
```

| Where you give `requestPolicy` | Policy a module's requests run |
| --- | --- |
| `forRoot` (or `forRootAsync`) | The root one, in every module importing `CrudModule.register()` or `CrudModule.forFeature()` without its own |
| A module's own `CrudModule.register()` | That module's, for the controllers it declares, instead of the root's, not added to it; to keep both, compose them into one policy. It does not reach the controllers of a `forFeature()` imported beside it |
| `CrudModule.forFeature()` | That feature's, for its own controllers, instead of the root's |
| None of these | `CrudAllowAllPolicy`: every request goes through |

Give `forRoot` a `requestPolicy` in production. To let every request run on
purpose, give it `new CrudAllowAllPolicy()`: the same policy, without the
warning. When `forRoot` gives none, startup warns even if every module gives
its own, since a module added later without one would run every request.
Without `forRoot`, it warns for each module that gives none.

What it checks for is yours; CRUD knows nothing of who is asking. For
grants, use `AccessControlCrudPolicy` from
`@bitwild/nestjs-access-control/optional/crud`: it checks each request's
`filter`, `or`, `sort` and `s`, and its body, against the caller's grant;
`select` is left to the response filter and the repository. A module with
its own `requestPolicy` runs only that one, so to keep
`AccessControlCrudPolicy`'s checks there, compose it into that policy.

In a custom resolver, inject `CRUD_REQUEST_POLICY_TOKEN` and ask the policy
the same way; otherwise no policy runs for it.

## CQRS Integration

Optional integration with `@nestjs/cqrs` for saga, event, and cross-module
routing support.

### Setup

```sh
yarn add @nestjs/cqrs
```

```ts
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { CrudModule } from '@bitwild/nestjs-crud';

@Module({
  imports: [CqrsModule.forRoot(), CrudModule.forRoot({})],
})
export class AppModule {}
```

Then name the resolver on each controller that dispatches through the
buses:

```ts
import { CrudCqrsResolver } from '@bitwild/nestjs-crud/optional/cqrs';

new ConfigurableCrudBuilder<PhotoEntity>({
  controller: { path: 'photos', entity: 'photo', resolver: CrudCqrsResolver },
  operations: [{ operation: Operation.List }],
});
```

### Built-in Queries and Commands

| Operation | Class | Handler |
| --- | --- | --- |
| List | `CrudListQuery` | `CrudListHandler` |
| Read | `CrudReadQuery` | `CrudReadHandler` |
| Create | `CrudCreateCommand` | `CrudCreateHandler` |
| CreateBatch | `CrudCreateBatchCommand` | `CrudCreateBatchHandler` |
| Update | `CrudUpdateCommand` | `CrudUpdateHandler` |
| Replace | `CrudReplaceCommand` | `CrudReplaceHandler` |
| Delete | `CrudDeleteCommand` | `CrudDeleteHandler` |
| SoftDelete | `CrudSoftDeleteCommand` | `CrudSoftDeleteHandler` |
| Restore | `CrudRestoreCommand` | `CrudRestoreHandler` |

### Custom Handlers

Override the handler for a specific operation:

```ts
{ operation: Operation.Create, commandHandler: CustomCreateHandler }
```

Or with the decorator:

```ts
@CrudCreate()
@CrudCommandHandler({ handler: CustomCreateHandler })
async create(
  @Ctx(CrudCtx) ctx: CrudContextInterface<PhotoEntity>,
  @CrudBody({ schema: photoCreateSchema }) dto: PhotoCreatable,
) { ... }
```

## Specifications and Hooks

`CrudSpec` provides factory methods for matching CRUD operations. Specifications
act as boolean gates — a hook method only runs when its spec is satisfied by the
current `CrudContextInterface`.

### CrudSpec Methods

| Method | Description |
| --- | --- |
| `CrudSpec.operation(op)` | Match a specific operation |
| `CrudSpec.action(action)` | Match a category: CREATE, READ, UPDATE or DELETE |
| `CrudSpec.isCreate()` | CREATE category |
| `CrudSpec.isRead()` | READ category |
| `CrudSpec.isUpdate()` | UPDATE category, restore included |
| `CrudSpec.isDelete()` | DELETE category, soft delete included |
| `CrudSpec.isQuery()` | List + Read operations |
| `CrudSpec.isWrite()` | Create + CreateBatch + Update + Replace |
| `CrudSpec.isMutation()` | All state-changing operations |
| `CrudSpec.and(...)` | All specifications must match |
| `CrudSpec.or(...)` | Any specification must match |
| `CrudSpec.not(spec)` | Negate a specification |
| `CrudSpec.always()` | Always matches (default) |
| `CrudSpec.never()` | Never matches |

The categories group operations for hooks (`ctx.action`, typed
`CrudActionCategory`). They are not what an authority decides: soft delete
and restore are actions of their own there. Match `operation` to tell them
apart, and never authorize by the category.

### Defining a Hook

Use `@RepoHook()` from `@bitwild/nestjs-repository` to mark a class as a
repository hook. Decorate methods with lifecycle decorators (`@BeforeCreate`,
`@AfterFind`, etc.) and optionally pass a `CrudSpec` to restrict when the
method runs:

A hook's `ctx` is the app context. The CRUD request lives on it as the
`CrudCtx` overlay, so reach `operation`, `params` and `query` through that —
they are not properties of `ctx` itself.

```ts
import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { AppContextInterface, RuntimeException } from '@bitwild/nestjs-core';
import {
  RepoHook,
  BeforeFind,
  AfterCreate,
  AfterUpdate,
  RepositoryFindOptions,
  Where,
} from '@bitwild/nestjs-repository';
import { CrudCtx, CrudSpec } from '@bitwild/nestjs-crud';

@Injectable()
@RepoHook()
export class AuditHook {
  private readonly logger = new Logger(AuditHook.name);

  // `with()` throws when the overlay is absent, and the same repository is
  // reachable from services that never went through a CRUD route.
  private operationOf(ctx?: AppContextInterface): string {
    return ctx?.supports(CrudCtx) ? ctx.with(CrudCtx).operation : 'repository';
  }

  // Runs on ALL find operations (no spec restriction)
  @BeforeFind()
  async addTenantFilter(
    options: RepositoryFindOptions<PhotoEntity>,
    ctx: AppContextInterface,
  ): Promise<RepositoryFindOptions<PhotoEntity>> {
    // Both absences are refused rather than returning `options` unchanged,
    // which would read across every tenant.
    const { params } = ctx.require(CrudCtx).withCrud();
    const tenantId = params.tenantId;

    if (typeof tenantId !== 'string') {
      throw new RuntimeException({
        message: 'No tenant on the request',
        httpStatus: HttpStatus.FORBIDDEN,
        fault: 'usage',
      });
    }

    const condition = Where.eq('tenantId', tenantId);

    return {
      ...options,
      where: options.where ? Where.and(options.where, condition) : condition,
    };
  }

  // Runs ONLY when the CRUD operation is a Create
  @AfterCreate(CrudSpec.isCreate())
  async logCreation(
    entity: PhotoEntity,
    ctx?: AppContextInterface,
  ): Promise<PhotoEntity> {
    this.logger.log(`Created ${this.operationOf(ctx)}: ${entity.id}`);
    return entity;
  }

  // Runs ONLY on write operations (Create, Update, Replace)
  @AfterUpdate(CrudSpec.isWrite())
  async logModification(
    entity: PhotoEntity,
    ctx?: AppContextInterface,
  ): Promise<PhotoEntity> {
    this.logger.log(`Modified via ${this.operationOf(ctx)}: ${entity.id}`);
    return entity;
  }
}
```

### Registering Hooks

Prefer registering a repository hook on its entity, in
`RepositoryModule.forRoot`:

```ts
import { RepositoryModule } from '@bitwild/nestjs-repository';
import { TypeOrmPostgresRepositoryModule } from '@bitwild/nestjs-repository-typeorm/postgres';

RepositoryModule.forRoot({
  adapters: [
    {
      adapter: TypeOrmPostgresRepositoryModule,
      entities: [{ key: 'photo', entity: Photo, hooks: [AuditHook] }],
    },
  ],
});
```

That hook then runs on every call reaching the entity, including ones no CRUD
route started — another entity's hook writing through this repository, a queue
consumer, a seeder. See the
[nestjs-repository hooks section](https://github.com/btwld/nestjs-modules/tree/main/packages/nestjs-repository#wiring-hooks).

Attach a hook to a *request* instead with `@UseHooks()` from
`@bitwild/nestjs-core`, which takes hook classes. Its list lives on the
request's `ctx`, so the hook runs for every entity that `ctx` reaches — not
just this controller's — and does not run at all outside HTTP. Use it for a
hook that is genuinely cross-cutting or specific to a route:

```ts
import { UseHooks } from '@bitwild/nestjs-core';
import { CrudSpec } from '@bitwild/nestjs-crud';

// Hook runs for every operation on this controller
@UseHooks(AuditHook)
@CrudController({ ... })
export class PhotoController { ... }

// Method-level: adds to class-level hooks
@UseHooks(AuditHook)
@CrudController({ ... })
export class PhotoController {
  @CrudDelete()
  @UseHooks(AdminAuditHook)
  async delete(@Ctx(CrudCtx) ctx) { ... }
}
```

**Gating is a property of the hook, not of where it is registered.** To run a
hook only for some operations, put the specification on the hook itself — on
the hook-method decorator, on a method-level `@Specification`, or on the
class-level `@RepoHook`:

```ts
@RepoHook(CrudSpec.isMutation())
export class AuditHook {
  @BeforeWrite()
  async stamp(data, ctx) { ... }
}
```

### Spec Resolution Priority

When multiple specs are defined, the most specific wins:

1. Hook method parameter: `@BeforeCreate(spec)` — highest
2. Method-level: `@Specification(spec)`
3. Class-level: `@RepoHook(spec)`
4. Default: `CrudSpec.always()` — lowest

### Composing Specifications

```ts
// Write operations that are NOT deletes
CrudSpec.and(CrudSpec.isWrite(), CrudSpec.not(CrudSpec.isDelete()))

// List or Read
CrudSpec.or(
  CrudSpec.operation(Operation.List),
  CrudSpec.operation(Operation.Read),
)

// Specific operation
CrudSpec.operation(Operation.Create)
```

### Available Hook Decorators

Hook method decorators from `@bitwild/nestjs-repository`:

| Decorator | Fires on |
| --- | --- |
| `@BeforeRead` | Any read (find, findOne, count, findAndCount) |
| `@AfterRead` | `find()` and `findOne()` — `count()` and `findAndCount()` use `@AfterCount` and `@AfterFindAndCount` |
| `@BeforeWrite` / `@AfterWrite` | Any write (create, createMany, update, upsert, replace) — note `CreateBatch` maps to `createMany`, so these fire for it |
| `@BeforeTransition` / `@AfterTransition` | Lifecycle changes (softDelete, restore) |
| `@BeforeDestroy` / `@AfterDestroy` | Hard delete |
| `@BeforeFind` / `@AfterFind` | `find()` |
| `@BeforeFindOne` / `@AfterFindOne` | `findOne()` |
| `@BeforeCount` / `@AfterCount` | `count()` |
| `@BeforeFindAndCount` / `@AfterFindAndCount` | `findAndCount()` |
| `@BeforeCreate` / `@AfterCreate` | `create()` |
| `@BeforeCreateMany` / `@AfterCreateMany` | `createMany()` |
| `@BeforeUpdate` / `@AfterUpdate` | `update()` |
| `@BeforeUpsert` / `@AfterUpsert` | `upsert()` |
| `@BeforeReplace` / `@AfterReplace` | `replace()` |
| `@BeforeDelete` / `@AfterDelete` | `delete()` |
| `@BeforeDeleteMany` / `@AfterDeleteMany` | `deleteMany()` |
| `@BeforeSoftDelete` / `@AfterSoftDelete` | `softDelete()` |
| `@BeforeRestore` / `@AfterRestore` | `restore()` |

## Exceptions

| Exception | Description |
| --- | --- |
| `CrudException` | Base CRUD exception |
| `CrudContextException` | Error during context building (interceptor) |
| `CrudDecoratorException` | Invalid decorator configuration |
| `CrudSettingsException` | Invalid module settings, refused at startup |
| `CrudQueryException` | Error executing a query or command |
| `CrudPreconditionRequiredException` | A route requires `If-Match` and the request did not send one (HTTP 428) |

## Entry Points

| Import Path | Contents |
| --- | --- |
| `@bitwild/nestjs-crud` | Module, adapter, decorators, the adapter and operation resolvers, queries/commands/handlers, request policy, schema factories (`paginatedSchema`, `createBatchSchema`), specifications, exceptions |
| `@bitwild/nestjs-crud/optional/cqrs` | `CrudCqrsResolver`. Requires `@nestjs/cqrs` |

The types `CrudCqrsResolver` uses, such as `CrudResolverInterface` and
`CrudContextInterface`, come from `@bitwild/nestjs-crud` itself; import them
from there.
