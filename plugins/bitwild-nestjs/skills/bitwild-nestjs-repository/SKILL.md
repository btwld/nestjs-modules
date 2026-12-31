---
name: bitwild-nestjs-repository
description: Database access in a NestJS application through @bitwild/nestjs-repository - registering entities and an adapter (TypeORM or Drizzle), passing ctx, multi-tenant row scope, authority over actions and columns, cascading writes, transactions, and what each startup or runtime refusal asks for. Use when package.json lists @bitwild/nestjs-repository, when code uses RepositoryModule.forRoot, @InjectDynamicRepository, RowScopeBase, CaslAuthority or TransactionScope, when an error such as AUTHORITY_REFUSED_ERROR or ROW_SCOPE_BOOT_CHECK_FAILED_ERROR appears, or when the user asks for it. Not for applications using TypeORM, Drizzle or Prisma on their own.
license: BSD-3-Clause
compatibility: Written for @bitwild/nestjs-repository 0.1.0-alpha.1, NestJS 12 and Node.js 22.12+.
---

# Data access with @bitwild/nestjs-repository

One repository checks every read and write, whichever ORM is underneath: only
an entity's own columns go in and out, and row scope, authority and write
policy hold for every caller, not only for HTTP requests.

This skill is written for 0.1.0-alpha.1. **Before you start**, check the
installed version: `npm ls @bitwild/nestjs-repository`. If it differs, trust
the installed README, `node_modules/@bitwild/nestjs-repository/README.md`. It
is long: list its headings with `grep -n '^##' <file>` and read the section you
need. The adapter's README, next to it, covers what differs per database.

**Then read the references that fit the task**, before writing code. They have
the code to start from:

| The application has | Read |
| --- | --- |
| any query beyond a lookup by id: filters, sorts, paging, joins | [queries.md](references/queries.md) |
| tenants, or rows that belong to a user | [tenant-setup.md](references/tenant-setup.md) |
| admins who read more, joins between scoped rows, a scope that isn't one column | [row-scope.md](references/row-scope.md) |
| a parent with child rows, such as an order and its lines | [relations.md](references/relations.md) |
| roles, or columns only some may see or change | [authority.md](references/authority.md) |
| several writes that belong together, or messages that must not be lost | [transactions.md](references/transactions.md) |
| enforced values, versions, soft delete, history | [features.md](references/features.md) |
| a database other than SQLite, or Drizzle | [adapters.md](references/adapters.md) |
| a database no published adapter covers | [custom-adapter.md](references/custom-adapter.md) |
| an error from the repository | [refusals.md](references/refusals.md) |

Don't add this package to an application that doesn't use it unless the user
asks.

## Where other advice doesn't apply

General NestJS and ORM advice, NestJS's own skills included, is wrong in these
places once an entity is registered here:

| Usual advice | Here |
| --- | --- |
| `@InjectRepository(Order)`, `repo.update()`, `db.update()` | `@InjectDynamicRepository('order')` and its methods. The ORM used directly skips every check and the activity log |
| `where: { id, userId }` in each query | A row scope declared once, and `ctx` on every call |
| Read the user from a global or `AsyncLocalStorage` | Pass `ctx` as an argument. Nothing is ambient |
| `dataSource.transaction()` | `TransactionScope.run(ctx, async (txCtx) => ...)`, or `@Transactional()` on the controller |
| `onDelete: 'cascade'`, TypeORM's `cascade` | `relations: { lines: { cascade: true } }` in `forRoot`. A database's `onDelete` still runs, but unseen by the checks |
| `drizzle-orm@rc` | `drizzle-orm@^0.45`, which this version's Drizzle adapter needs. That adapter has no relations |

## Set it up

1. Import `CoreModule.forRoot({})`, then your ORM's module, then
   `RepositoryModule.forRoot()` once, in the root module. Register every
   entity there, under the adapter for its database (REPOSITORY-FEAT-017).
2. In each feature module, import `RepositoryModule.forFeature(['order'])` and
   inject with `@InjectDynamicRepository('order')`, typed
   `RepositoryInterface<OrderEntity>` (REPOSITORY-FEAT-018).
3. Pass `ctx` from the controller (`@Ctx() ctx: AppContextHost`) through every
   service to every repository call.
4. Start the application. Most mistakes stop it with a message naming the
   entity: see [references/refusals.md](references/refusals.md).

Each database has its own adapter, for TypeORM (Postgres, MySQL, MariaDB,
Oracle, SQL Server, SQLite) or Drizzle (Postgres, MySQL, MariaDB, SQLite).

Install every `@bitwild/nestjs-*` package at the same version.

## Ask the user

These are product decisions. Don't guess them, and don't pick the permissive
answer to make startup pass:

- Whose rows are they: a tenant's, a user's, or everyone's? An entity with no
  `rowScope` is not scoped, and startup only objects if it relates to one that
  is.
- Who may do what, on which columns? An entity with no `authority` is open to
  every caller.
- May its rows ever change, or only be added to (`writePolicy`)?

Then turn on the setting that makes a forgotten answer fail startup:
`requireRowScopeDeclaration`, `authority: { required: true }`,
`requireWritePolicyDeclaration`.

**If nobody can answer,** leave that question's declaration and setting out,
don't declare anything `open`, and list the question in your summary with what
its absence allows, such as "anyone in a tenant can change all its orders".
Rows that clearly belong to a tenant or a user are scoped either way.

## Rules

**Calling the repository**

- **Pass `ctx` on every call.** Without it a governed entity refuses the call
  (REPOSITORY-SEC-016), and a scoped one built on `RowScopeBase` answers 403
  (REPOSITORY-SEC-043).
- **Write with the row you read:** `update(row, changes, { ctx })`,
  `delete(row, { ctx })`. Find the row first; with a row scope, another
  tenant's row isn't found, so answer 404.
- **Name every relation you read in `join`.** Filtering or sorting through one
  that isn't joined is refused, and so is sorting through a list
  (REPOSITORY-SEC-007). The repository loads nothing lazily.
- **Write columns, not relations.** Send `customerId`, not `customer: {...}`.
  A relation in the data is refused unless it is marked `cascade`
  (REPOSITORY-SEC-001).
- **`create` refuses a primary key that is already stored**
  (REPOSITORY-SEC-004). Use `upsert` to insert or update.
- **Two people can edit one row.** Send its version to the client, and pass it
  back as `expectedVersion`. Deletes check no version without it
  (REPOSITORY-OPT-007).
- **Validate request bodies,** and take only the fields a caller may set. The
  repository refuses unknown columns, but a body can still set any real column,
  `id` and `status` included. `tenant-setup.md` shows it with Nest's own pipe.

**Row scope**

- **Take the scope from the signed-in user,** never from a header, body or
  query the client controls. Put it on `RowScopeCtx`, immutable, before the
  handler runs, and define it even when the user has no tenant. An empty string
  counts as a tenant, so turn it into `undefined`.
- **Refuse a caller with no tenant in a guard too.** The repository refuses
  them, but only once it is called, so an invalid body would answer 400 first.
- **Every child row needs a foreign key that includes the tenant:**
  `(tenantId, orderId)`, not `orderId` alone and not a bare column. The scope
  doesn't check foreign keys, so without it the database stores a line that
  names another tenant's order. Looking the order up first protects only the
  code that does it. Entities, cascading writes and reads:
  [references/relations.md](references/relations.md).
- **Let the database generate the key of a scoped entity.** With a key the
  caller chooses, two tenants writing at once can overwrite each other, and an
  ordinary transaction doesn't prevent it: "Choosing a key yourself" in
  [references/queries.md](references/queries.md).
- **A relation from an unscoped entity to a scoped one stops startup**
  (REPOSITORY-SEC-049). Scope both, or declare the relation on the scoped side
  only.
- **Joining two scoped entities is refused by default**
  (REPOSITORY-SEC-047). Read the related rows through their own repository,
  with `ctx`. Set `joinable` only if every read of that resolver is exactly
  equality on its scope columns: a wrong claim leaks rows silently.

**Authority**

- Row scope decides *which rows*, authority *which actions and columns*. Most
  applications with roles need both. Rules, the actor and jobs:
  [references/authority.md](references/authority.md).
- **A route guard doesn't replace it,** and it doesn't replace a guard: a job
  or another service reaches the repository without passing a route.

**Hooks**

- **A hook that enforces a value, such as `createdBy`, needs
  `{ replace: true }`.** Without it, the caller's own value wins
  (REPOSITORY-OPT-021).
- Hooks, stale edits, soft delete, append-only rows and change history:
  [references/features.md](references/features.md). Use these before writing
  your own.

**Transactions**

- **Inside a run, pass `txCtx` to every repository call.** A call with no
  `ctx`, or one built separately, is outside the transaction: its write stays
  when the run rolls back. On SQLite it blocks instead, until the run times
  out.
- **Under `@Transactional()`, the request's `ctx` already carries the
  transaction.** Pass it on as usual.
- **Do outside work in `txCtx.trx.onCommit(() => ...)`:** emails, queues, HTTP
  calls.
- **Run cascading writes in a transaction.** The repository never opens one
  itself, so a refusal halfway leaves the first rows written.
- Timeouts, runs inside runs and lasting messages:
  [references/transactions.md](references/transactions.md).

**Jobs, seeders and scripts** build their own context: `new AppContextHost()`,
then `defineOverlay` for `RowScopeCtx` and `ActorCtx`. Seed through the
repository, so the scope columns are set and checked.

## Never

- Edit anything in `node_modules`.
- Declare an entity `open`, or set `relax`, `joinable` or
  `allowEagerRelations`, only to get past a refusal. Each one gives up a check:
  say what it gives up, and ask.
- Use the ORM or raw SQL to get around a refusal.

## Before you finish

Test what matters most, through HTTP: a second tenant sees none of the first
one's rows, gets a 404 changing one by id, and a request with no tenant is
refused. With authority, test one refused role too.

Then build the application and start it once. Some mistakes, such as entities
that import each other, stop the built application while its tests pass.

Ids such as `REPOSITORY-SEC-043` name guarantees in the
[assurance report](https://github.com/btwld/nestjs-modules/blob/main/assurance/REPORT.md).
It is very long: search it for the id.

<!-- reviewed: REPOSITORY-DEC-085 -->
<!-- explains: REPOSITORY-FEAT-017, REPOSITORY-FEAT-018, REPOSITORY-SEC-007 -->
