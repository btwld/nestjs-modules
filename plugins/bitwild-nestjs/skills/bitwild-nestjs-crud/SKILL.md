---
name: bitwild-nestjs-crud
description: REST endpoints in a NestJS application through @bitwild/nestjs-crud - generated, hand-written and mixed controllers over a @bitwild/nestjs-repository entity, Zod request and response schemas, filtering, sorting, paging and joins from the query string, a request policy, soft delete and restore, batch create, transactions, If-Match and ETag versions, resolvers and CQRS. Use when package.json lists @bitwild/nestjs-crud, when code uses CrudModule, CrudController, ConfigurableCrudBuilder, CrudAdapter, CrudResolverInterface, CrudRequestPolicyInterface or paginatedSchema, when an error such as CRUD_DECORATOR_ERROR, CRUD_QUERY_PARSER_ERROR or CRUD_PRECONDITION_REQUIRED_ERROR or the warning that every CRUD request runs appears, or when the user asks for it. Not for applications using @nestjsx/crud, @dataui/crud or plain NestJS controllers alone.
license: BSD-3-Clause
compatibility: Written for @bitwild/nestjs-crud 0.1.0-alpha.1, NestJS 12 and Node.js 22.12+.
---

# REST endpoints with @bitwild/nestjs-crud

Name an entity registered in `@bitwild/nestjs-repository`, its schemas and the
operations you want, and the module builds the routes. They call the
repository, so its row scope and authority hold on every one.

This skill is written for 0.1.0-alpha.1. **Before you start**, check the
installed version: `npm ls @bitwild/nestjs-crud`. If it differs, trust the
installed README, `node_modules/@bitwild/nestjs-crud/README.md`. It is long:
list its headings with `grep -n '^##' <file>` and read the section you need.

**Then read the references that fit the task**, before writing code:

| The task | Read |
| --- | --- |
| setting it up, or adding an entity's routes | [setup.md](references/setup.md) |
| who may call a route, or use a query on it | [policy.md](references/policy.md) |
| filters, sorting, paging, joins, limiting columns | [queries.md](references/queries.md) |
| creating, updating, deleting, batches, versions, transactions | [writes.md](references/writes.md) |
| what a response holds, schemas, OpenAPI | [responses.md](references/responses.md) |
| your own code in a route, hand-written controllers, CQRS, hooks | [controllers.md](references/controllers.md) |
| an error, or startup stops | [refusals.md](references/refusals.md) |

Rows, tenants, roles on data, relations and cascades are the repository's: use
the `bitwild-nestjs-repository` skill for them, and
`bitwild-nestjs-access-control` for grants on routes.

Don't add this package to an application that doesn't use it unless the user
asks.

## Where other advice doesn't apply

| Usual advice | Here |
| --- | --- |
| Generated routes are safe until opened up | **Every request runs** until you give a request policy (CRUD-FEAT-028) |
| `class-validator` DTOs, `@Exclude()`, `ClassSerializerInterceptor` | Zod schemas, for bodies and responses alike |
| Hide a column by leaving it out of the response | It can still be filtered and sorted by: [policy.md](references/policy.md) |
| `where: { userId }` in each handler | The repository's row scope. This package needs nothing for it |
| `@InjectRepository()` in the controller | The resolver, or `@InjectCrudAdapter('product')` |
| A 412 for a stale `If-Match` | A 409, as for every version conflict |

## Set it up

1. Register the entity in `RepositoryModule.forRoot()`, under a singular key
   such as `product`.
2. Import `CrudModule.forRoot({ requestPolicy })` once, in the root module.
3. Write a response schema with only the fields a caller may be sent, and a
   body schema with only the fields a caller may set.
4. Import `CrudModule.forFeature({ crud: { controller, operations } })` in the
   feature's module. List only the operations the application needs.

The code: [references/setup.md](references/setup.md). Install every
`@bitwild/nestjs-*` package at the same version.

## Ask the user

These are product decisions. Don't guess them:

- Who may call each operation?
- Which columns must some callers never learn, not even by filtering or
  sorting?
- Does deleting remove the row, or only hide it? Who may see or restore hidden
  rows?
- Can two people edit one row at once? If so, require a version.
- May any list return every row?

**If nobody can answer,** build the least that makes the task work: no route
for an operation nobody asked for, and a policy that refuses what is unclear.
List the question in your summary.

## Rules

**Who may call**

- **Give `forRoot` a `requestPolicy`.** Without one, startup logs a warning and
  every request runs in each module that gives none (CRUD-FEAT-041).
- **A module's own policy replaces the root's.** They are never combined
  (CRUD-SEC-003).
- **A policy decides by `ctx.operation`, not `ctx.action`,** which counts a
  restore as an update and a soft delete as a delete (CRUD-SEC-024).
- **A policy checks the query on writes too, and the body's fields** where a
  role may set only some: [policy.md](references/policy.md).
- **The body and `If-Match` are checked before the policy.** To answer 403
  before a 400 or 428, check the role in a guard as well.

**Schemas**

- **The response schema decides what is sent** (CRUD-SEC-019). `z.object` drops
  the keys it doesn't name. Never use `z.any`, `z.looseObject` or `z.record`
  for a response: they send every column.
- **Make every field a response can lack `.optional()`.** A `?select=`, an
  excluded column or an authority leaves fields out, and a missing required one
  is a 500 (CRUD-SEC-020).
- **The body schema validates the body** (CRUD-FEAT-038), and every field it
  lets through is written. Leave out the id, the version, the dates and
  anything the caller may not choose.
- **Give each write its own body schema.** An update takes the fields it
  changes: `fields.partial()`. A replace needs them all.

**Columns**

- **`@CrudAllow` and `@CrudExclude` limit what a list or read returns, and
  nothing else** (CRUD-FEAT-015). Callers can still filter and sort by the
  column, and a create or update still answers with it unless the response
  schema leaves it out. Hide a column with an authority, or refuse it in the
  policy.

**Queries**

- **A list returns 100 rows at most** unless you say otherwise
  (CRUD-SEC-031). Set `maxLimit: false` only for a table that stays small, and
  say so (CRUD-OVR-001).
- **Join a relation on the route** with `@CrudJoin`, or it can't be filtered
  or sorted by (CRUD-FEAT-019).
- **A route's own filter, columns and joins only add to its controller's**
  (CRUD-INV-024). A route can't undo a controller's restriction.
- **A default `@CrudFilter` doesn't stop a create.** Nothing is read first, so
  a caller can create a row the filter would hide. Use row scope for that.

**Writes**

- **A write to a row reads it first, as the caller,** so it needs the right to
  read as well (CRUD-INV-029).
- **Turn on `requireVersion` where people edit from a screen.** Otherwise the
  later save silently wins (CRUD-OPT-014).
- **Set `transactional: true` on a generated controller whose writes do more
  than one thing,** such as cascades or hooks that write. Its list and reads
  stay outside (CRUD-INV-026).

**Hand-written code**

- **Go through the resolver.** It is what asks the policy (CRUD-SEC-001). A
  handler that calls the adapter or repository itself skips it.
- **Bind the context with `@Ctx(CrudCtx)`,** not `@Ctx()`.
- **Your own handler class runs only under `CrudOperationResolver` or
  `CrudCqrsResolver`.** The default resolver never calls it.

## Never

- Give `forRoot` a `CrudAllowAllPolicy` only to silence the warning, or a module
  its own policy only to get past a 403. Say what it opens, and ask.
- Turn body validation off (`validation: false`) to get past a 400.
- Make a response schema pass unknown keys through to get past a 500.
- Change `ctx` or the body in a policy. Nothing checks it, and the change is
  what runs.
- Edit anything in `node_modules`.

## Before you finish

Test through HTTP: a caller without the right gets a 403 on every write that is
otherwise valid, `If-Match` included, and nothing changes, a hidden column is missing from every response and refused in
`filter`, `or`, `sort` and `s`, and a stale `If-Match` gets a 409. Then build
the application, if it has a build, and start it once: most mistakes stop
startup, and the missing-policy warning shows there.

Ids such as `CRUD-SEC-001` name guarantees in the
[assurance report](https://github.com/btwld/nestjs-modules/blob/main/assurance/REPORT.md).
It is very long: search it for the id.

<!-- reviewed: CRUD-DEC-047 -->
<!-- explains: CRUD-FEAT-015, CRUD-FEAT-019, CRUD-FEAT-028, CRUD-FEAT-038,
     CRUD-FEAT-041, CRUD-INV-024, CRUD-INV-026, CRUD-INV-029, CRUD-OPT-014,
     CRUD-OVR-001, CRUD-SEC-001, CRUD-SEC-003, CRUD-SEC-019, CRUD-SEC-020,
     CRUD-SEC-024, CRUD-SEC-031 -->
