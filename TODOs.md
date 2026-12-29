# TODOs

The one list of open work, a few lines per item. Delete an item when it ships or
is dropped: git history has what shipped, and the
[Assurance Ledger](assurance/README.md) has what the code guarantees and its
open findings.

## Release

- **Merge `feature/bitwild-modules` to `main`,** with a merge commit. Run `pnpm review:check` and the three docker stacks first;
  afterwards require the checks on `main`.
- **Put `nestjs-otp` in the ledger.** It has no claims yet. Decide with it
  whether beta needs every package in the ledger.
- **Lift the zod pin.** Packages are held at `~4.4.3`, because 4.5.0 changes how
  `z.toJSONSchema()` hoists `$ref`/`$defs` and breaks nestjs-crud's OpenAPI tests
  (`swagger-request-body.spec.ts`, `petstore.spec.ts`). Fix the hoisting, or
  update the tests if the new output is fine.
- **Deprecate the retired packages on npm:**
  - `nestjs-common@8.0.0-alpha.6`: what is still used is in nestjs-core;
  - `nestjs-logger`, `nestjs-logger-sentry`, `nestjs-logger-coralogix`: point to
    `nestjs-pino`;
  - `nestjs-email`: point to the notification ports and
    `@nestjs-modules/mailer`.

## Needs a decision or design

- **Ports and slots.** A slot is an interface with a conformance suite; a port is
  one apps implement without a suite. Only the repository adapter is a slot
  today. Sort the rest: row scope, authority, transaction factory, durable
  driver; access control's actor resolver, grants provider and `CanAccess`;
  authentication's user, password, OTP, JWT and notification ports.
- **Eager relations into governed or row-scoped rows.** Refused at startup today
  (REPOSITORY-SEC-010). Can they be decided and scoped instead?
- **Row scope and views.** Row scope can't tell which tables a view reads, or
  that two paths name one SQLite file. The TypeORM README tells the implementer
  to scope these. Closing it means the adapter reporting a view's tables.
- **Adapters report capabilities at runtime,** so startup can refuse what an
  adapter can't serve.
- **An isolation-level option** on the transaction API, so a conformance case can
  show that a create at repeatable read or stronger never updates.
- **Database errors as useful exceptions.** The adapter reports a neutral
  `violation` (`unique`, `foreign-key`, …) and the repository throws an exception
  a module can catch. Waiting on a second module that needs it.
- **Column to API-path mapping.** CRUD exposes it per route, so the
  access-control policy can check a query field under both names. Today, under
  that policy, a renamed field can't be filtered or sorted by either name.
- **CRUD subclass restrictions.** Should a subclass's `@CrudFilter`/`@CrudAllow`
  narrow its base class's instead of replacing it?
- **Refresh token rotation and revocation.** Needs a store port and a place for
  the check.
- **Grant storage in nestjs-role.** Is it still planned? Decided: the module
  stores grants, ships no presets, copies a preset on assign, and keeps an
  append-only audit of role changes; access control stays dependency-free, and a
  grants provider joins the two. Open: seeding a grid
  from a role; how self-only values feed row scope; unique role names, batch
  lookups, checks on assign, orphans on delete.
- **Fields projected from another system,** writable only by that system. An app
  can do this today with per-actor field denies: document a recipe, or leave it
  to the app?
- **Request context on WebSocket.** `@Ctx()` and `@Transactional()` throw there
  today. Likely a connection context plus a fresh child per message, passed
  explicitly, never through AsyncLocalStorage.
- **Federated refusals name the entity class.** Three in `repository-adapter.ts`
  should name the entity key. The rule that messages are wire-safe leaves the
  federated read path out, so this needs a decision.
- **Port the remaining v7 packages** from the `v7` branch: `nestjs-auth-apple`,
  `nestjs-auth-github`, `nestjs-auth-google`, `nestjs-event`, `nestjs-org`,
  `nestjs-report` and `nestjs-swagger-ui`. None is queued.

## Small

- Test a call whose ctx carries both an actor and a transaction, for
  REPOSITORY-FEAT-008, -017, -026 and -032.
- Should a `403` from an implementer's `RowScopeBase#refuse` take the authority
  form?
- Claims for the adapters' own refusals (`entityError`, `RUNTIME_ERROR`).
- Is `softDelete`'s "row passed without its delete date" refusal still needed,
  now the stored row decides?
- CRUD: test the always-added primary and persist columns under an authority that
  hides them (CRUD-SEC-006).
- CRUD: remove the public `CrudAdapter#checkFilterIsArray`, which only its own
  tests call.
- CRUD: refuse a sort with more than two segments (`a.b.c` drops `c` today) and
  an `If-Match` version too large to hold exactly.
- Authentication: `OAuthRequestInterface` uses `express` types the package
  doesn't declare. Declare `@types/express`, or drop the dependency on it.
- Core lists `rxjs` as both a dependency and a peer, and access control as a
  dependency only. Make it a peer in both.
- Run an unused-exports check, and decide whether it becomes a gate.
- API reports say when a forgotten export is exported from `.`.
- Map settled `SEC` claims to ASVS 5.0.0.
- Tutorials: the minimum interface, and provider overrides. After the API
  settles.

## Ideas, not planned

- Per-module CRUD setup: a `register()` module with its own request policy,
  settings or adapter for its controllers.
- `transactional` on a hand-written `@CrudController`.
- Query caching; needs repository support first.
- Narrower public signatures, so fewer internal types are exported.
- More examples: a full stack, soft delete and restore routes, route audit,
  turning a user off, a joined relation, generated CRUD over repository
  authority.
- Sorting by a to-one federated relation. Refused today, and federation gets no
  new development.
