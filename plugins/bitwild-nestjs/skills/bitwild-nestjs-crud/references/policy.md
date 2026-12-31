# Who may call a route

A request policy decides whether each CRUD request may run. It is asked before
any of nine operations: list, read, create, createBatch, update, replace,
delete, softDelete and restore. If it throws, the operation stops with that
error's status, and nothing is written (CRUD-SEC-001).

`CatalogPolicy` in [setup.md](setup.md) is a complete one.

**With `@bitwild/nestjs-access-control`, don't write your own.** Use its
`AccessControlCrudPolicy` and put a grant on each operation: the
`bitwild-nestjs-access-control` skill, "Generated CRUD routes".

## What it is given

- **`ctx`,** the CRUD context: the `operation`, the parsed `query`, the
  `params` (CRUD-SEC-002).
- **`body`,** already validated, on a create, update or replace, and `{ bulk }`
  on a batch create. A list, read, delete, soft delete or restore has none.
- **`ctx.responsePaths`,** every field path the route's response schema sends,
  such as `category.name`. It is `undefined` when that can't be worked out,
  because the schema transforms the record or passes unknown keys through:
  treat that as "refuse". It can't be changed by code that runs earlier
  (CRUD-INV-031).

To read who is acting, use `AppContextHost.from(ctx)` and `ActorCtx`, as
`CatalogPolicy` does. Define `ActorCtx` in a guard, from the user
authentication verified: [setup.md](setup.md) has one.

## When it is asked

After guards, and after the query, `If-Match` and the body are checked. So a
caller who may not write gets a 400 for a wrong body, or a 428 for a missing
version, and a 403 only for a request that is otherwise right. Nothing is
written either way.

To answer 403 first, refuse the role in a guard as well, set on each operation
with `extraDecorators: [Roles('manager')]`, where `Roles` is a decorator of
your own that the guard reads. Refuse a route that has none. Keep the policy:
the guard can't check the parsed query.

## What it must do

- **Only allow or refuse.** It never narrows the request: a policy that edits
  `ctx` or the body isn't caught, and the change runs. It can even reach later
  requests, since they share the route's options. To limit rows or
  columns, use the repository's row scope and authority.
- **Decide by `ctx.operation`.** `ctx.action` is a category for choosing
  hooks: create and createBatch are `CREATE`, list and read `READ`, update,
  replace and restore `UPDATE`, delete and softDelete `DELETE`
  (CRUD-SEC-024).
- **Check the query too.** Filtering or sorting by a hidden column gives its
  value away one guess at a time, and `includeDeleted=1` shows deleted rows.
  Look at `filter`, `or`, `sort`, `search` (the `s` parameter) and
  `includeDeleted`. List what callers may name, not what they may not: a
  column added later is then private. `select` is in `query.fields`; it only
  leaves columns out, so it needs no check.
- **Check it on every operation, not only list and read.**
  `PATCH /products/1?filter=cost||$gt||20` answers 200 or 404, and so gives the
  cost away. `CatalogPolicy` refuses customers every write, so it never gets
  that far. A policy for a role that may write must.
- **Check the body where a role may set only some fields.** Refuse a key the
  role may not set, in the body or in each item of `bulk`. Give such a field no
  default in the body schema: the policy would see it as sent.
- **Decide for each entity.** The root's policy is asked for every one, those
  added later included. Look at `ctx.entity`, and refuse one it doesn't know.

An [authority](https://github.com/btwld/nestjs-modules/blob/main/packages/nestjs-repository/README.md)
on the entity does this for columns and deleted rows, for every caller and not
only for routes. Prefer it once there are roles. It can't say "may filter by
this, but is never sent it": use the policy and the response schema for that.

## Which policy runs

| Where the controller is | Policy |
| --- | --- |
| `CrudModule.forFeature({ requestPolicy, crud })` | That one |
| `forFeature` without one | `forRoot`'s (CRUD-OPT-004) |
| Declared in a module importing `CrudModule.register({ requestPolicy })` | That one |
| `register` without one | `forRoot`'s, or allow-all when there is no `forRoot` (CRUD-OPT-003) |
| None given anywhere | Allow-all: every request runs (CRUD-FEAT-028, CRUD-OPT-001) |

- **A module's own policy replaces the root's** (CRUD-SEC-003). To keep both,
  write one that calls the other.
- **A `register` policy doesn't reach a `forFeature` imported beside it.** They
  are separate modules. Give `forFeature` its own.
- **The startup warning looks at `forRoot` only.** It is logged when `forRoot`
  gives no policy even if every module gives its own, since one added later
  would be open. Without `forRoot`, it is logged for each module with none
  (CRUD-FEAT-041).
- **For an application meant to be open,** give `forRoot`
  `new CrudAllowAllPolicy()`. It says so on purpose, and nothing is logged.

## What goes around it

- **A resolver of your own.** Inject `CRUD_REQUEST_POLICY_TOKEN` and ask the
  policy first, as the built-in ones do.
- **A handler, adapter or repository called directly.**
- **`@CrudQueryParams()` routes,** which aren't CRUD operations.

The repository's row scope and authority still hold there: the CRUD adapter
passes the request's context on every call it makes (CRUD-SEC-023).

<!-- reviewed: CRUD-DEC-047 -->
<!-- explains: CRUD-FEAT-028, CRUD-FEAT-041, CRUD-INV-031, CRUD-OPT-001,
     CRUD-OPT-003, CRUD-OPT-004, CRUD-SEC-001, CRUD-SEC-002, CRUD-SEC-003,
     CRUD-SEC-023, CRUD-SEC-024 -->
