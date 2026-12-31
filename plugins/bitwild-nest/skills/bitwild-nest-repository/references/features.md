# Hooks, versions, soft delete, history

Each is optional and set per entity in `forRoot`. The README's section of the
same name has the rest.

## Hooks: filling in or enforcing values

**You may not need one.** When a single service method creates the rows, pass
it the signed-in user's id from the controller, never from the body, and
write `create({ number, createdBy: userId }, { ctx })`:

```ts
import { createParamDecorator, type ExecutionContext } from '@nestjs/common';

/** `@UserId() userId: string`, on a route whose guard needs a user. */
export const UserId = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<{ user: { id: string } }>().user.id,
);
```

Use a hook when several places create them, or when no caller may get it
wrong.

A hook changes what a call sends or returns, on every call that reaches the
entity, jobs included. This one needs the actor on `ctx`, set up as in
[authority.md](authority.md):

```ts
import { Injectable, type PlainLiteralObject } from '@nestjs/common';

import {
  ActorCtx,
  AppContextHost,
  type DeepPartial,
} from '@bitwild/nestjs-core';
import { BeforeCreate, RepoHook } from '@bitwild/nestjs-repository';

import { type OrderEntity } from './order.entity.js';

@RepoHook()
@Injectable()
export class OrderCreatorHook {
  @BeforeCreate({ replace: true })
  stampCreator(
    order: DeepPartial<OrderEntity>,
    ctx?: PlainLiteralObject,
  ): DeepPartial<OrderEntity> {
    const host = AppContextHost.from(ctx);
    const actor = host.supports(ActorCtx) ? host.with(ActorCtx) : undefined;
    // null: a system, a job or a seeder
    const createdBy = actor?.kind === 'role' ? (actor.userId ?? null) : null;

    return { ...order, createdBy };
  }
}
```

Register it on the entity, `hooks: [OrderCreatorHook]`, and list the class in
some module's `providers`.

- **Enforcing a value needs `{ replace: true }`** on `@BeforeCreate`,
  `@BeforeUpdate`, `@BeforeUpsert`, `@BeforeReplace` or `@BeforeWrite`.
  Without it the caller's value wins, silently (REPOSITORY-OPT-021): a
  `createdBy` in the request body would beat the hook's. Leave it off only
  for a default the caller may change.
- **Each decorator covers its own operation.** `@BeforeCreate` doesn't run for
  `createMany` or `upsert`. `@BeforeWrite` covers them all, but receives an
  array on `createMany`. So the hook above enforces `createdBy` on `create`
  only: keep the column out of request schemas, and add a hook for every other
  write your code makes.
- **A hook in `hooks` runs on every call to the entity,** with or without `ctx`
  (REPOSITORY-SEC-061). To run one for a route's calls only, put
  `@UseHooks(TheHook)` on the route (REPOSITORY-FEAT-020). It then runs for
  every entity that request reads or writes. Without `hooks`, only those run
  (REPOSITORY-OPT-020).
- **Several hooks run one after another,** each given what the one before
  returned. Those with the same decorator run in the order they are declared,
  `@BeforeWrite` runs before `@BeforeCreate` and its like, and those with
  `{ replace: true }` run after the rest (REPOSITORY-INV-008).
- **Don't scope tenants with a hook.** It misses every operation it isn't
  written for. That is what a row scope is for.
- **A read hook must keep the caller's filter:** combine the two with
  `Where.and`.
- **On a governed entity, a column a hook adds counts as the caller's,** who
  needs the right to it. A hook can't change who the call is decided for, and
  its own calls to a repository are decided as the caller too
  (REPOSITORY-SEC-062).
- **What an `@After...` hook returns is what the caller gets**
  (REPOSITORY-INV-035). Use it to mask a field or hide a row of a list, and
  return the whole row, not only what you changed. One that returns nothing
  changes nothing.
- **`@AfterRead` covers `find` and `findOne` only.** A CRUD list route reads
  through `findAndCount`, so mask there with `@AfterFindAndCount` too.
- **Don't hide rows in a read hook of an entity a cascade writes to.** The
  cascade doesn't find them, and creates new ones in their place.
- **Return a new object; don't edit the one you are handed.** Before a write
  that can be the caller's own object.
- **A `deleteMany` hook can't keep a row back by leaving it out.** Returning
  fewer or more rows is refused (REPOSITORY-SEC-003). To keep a row, throw.
- **An `@After...` hook that throws doesn't undo the write,** unless the call
  is in a transaction.

## Stale edits

An entity with a version column refuses an `update` or `replace` made with an
out-of-date row (REPOSITORY-INV-002). That doesn't cover two people editing one
form, since each request reads the row again. Return `version` to the client,
take it back with the change, and pass it:

```ts
await orders.update(order, { number }, { ctx, expectedVersion: version });
```

- `delete`, `softDelete` and `restore` check the version **only** when you
  pass `expectedVersion` (REPOSITORY-OPT-007).
- `upsert` and `deleteMany` don't take it.
- On a mismatch the answer is 409 (REPOSITORY-FEAT-033). Let the user see the
  new row; don't retry with the newer version.
- Do it in a transaction, where the check can't be raced.
- If you use `select` on a row you will write back, include its key, version and
  delete date.

## Soft delete

- `softDelete(row)` sets the delete date and `restore(row)` clears it. An
  entity with no delete date column refuses both (REPOSITORY-INV-001).
- Reads leave soft-deleted rows out, joined ones too (REPOSITORY-OPT-006).
  Pass `withDeleted: true` to include them. On a governed entity that also
  needs `readSoftDeleted` (REPOSITORY-SEC-082).
- A soft-deleted row can't be changed: `restore` it first (REPOSITORY-SEC-005).
  Setting its delete date to `null` doesn't bring it back.
- Only `softDelete` sets the delete date. Any other write that does is a 400
  (REPOSITORY-SEC-080), so a seed creates the row, then soft deletes it.
- Soft deleting a row twice is safe, and so is restoring a live one: nothing is
  written (REPOSITORY-SEC-039). No hook runs either, and you get back the copy
  you passed, so read the row again if you need its stored state.
- It still holds its key and its unique values. Creating the key again is a 409
  (REPOSITORY-SEC-004); a repeated unique value is a `REPOSITORY_DATABASE_ERROR`
  (500), so catch that and answer 409.

## Rows that never change

`writePolicy: { access: 'append-only', reason }` allows creates and reads, and
refuses the rest for everyone, whatever their rights (REPOSITORY-SEC-064).
Write with `create`: `upsert` is refused for a new row too. Without a
`writePolicy`, rows can change (REPOSITORY-OPT-016), unless
`requireWritePolicyDeclaration` makes that a startup failure; it is off by
default (REPOSITORY-OPT-012).

- Give the entity no delete date column, or startup fails
  (REPOSITORY-SEC-065).
- Correct a record by adding one that points at it (`correctedId`), and read
  the current one with `resolveCorrectionChain(repository, record, { ctx })`
  (REPOSITORY-FEAT-023).
  It stops at the last record this caller may see. It throws when records
  correct each other in a circle, or after 100 corrections unless you pass
  `maxDepth` (REPOSITORY-SEC-066).
- Nothing stops two records correcting the same one: add a unique index on
  `correctedId`.
- Generate the `id`; never take it from the request.
- Foreign keys from it must be `RESTRICT` or `NO ACTION`. The database's
  `CASCADE` and `SET NULL` get past the policy.

## A history of changes

`activity: { store: 'activity' }` on an entity records every write in another
entity (REPOSITORY-FEAT-024). Without it, nothing is recorded
(REPOSITORY-OPT-017). Use this rather than a hook of your own.

- A record holds the entity's key, the operation, the row's id, the columns
  changed, the time and the request's correlation id (REPOSITORY-INV-007). A
  `create` or `replace` names every column, a delete none.
- The store extends your adapter's `Activity...Entity`, is registered in
  `forRoot`, and is append-only. Drizzle's adapter has no such base, and no
  tested setup for a store: tell the user before building one.
- If the entity has a row scope, the store must declare one too. Startup checks
  the whole setup (REPOSITORY-SEC-060).
- **It records which columns changed, not their values,** until you set
  `values: true` (REPOSITORY-OPT-018). Then list passwords, tokens and
  personal data in `omit`: every other changed value is copied
  (REPOSITORY-OPT-019), and records can't be deleted.
- **It doesn't record who.** Fill `actorId` in a `@BeforeCreateMany()` hook on
  the store: "Adding the actor" in the README. Return every record it is
  handed: one it leaves out isn't stored.
- An `update` that changes no value is recorded too (REPOSITORY-SEC-058).
- If the record can't be stored, the write fails (REPOSITORY-SEC-059), but the
  change is already made. Write in a transaction, with the store on the entity's
  datasource, so a change is never kept without its record.
- Writers need no rights on a governed store: the repository writes the records
  itself. Anyone who reads the store does need them (REPOSITORY-SEC-029).

## Unit tests

`@bitwild/nestjs-repository/testing` has `createMockRepository()` and
`createMockTransaction()` for Vitest (REPOSITORY-FEAT-005). A mock checks
nothing: test row scope, authority and refusals with a real adapter, as
[tenant-setup.md](tenant-setup.md) does on SQLite.

<!-- reviewed: REPOSITORY-DEC-085 -->
<!-- explains: REPOSITORY-FEAT-005, REPOSITORY-FEAT-020, REPOSITORY-FEAT-023,
     REPOSITORY-FEAT-024, REPOSITORY-FEAT-033, REPOSITORY-INV-001,
     REPOSITORY-INV-002, REPOSITORY-INV-007, REPOSITORY-INV-008,
     REPOSITORY-INV-035, REPOSITORY-OPT-006, REPOSITORY-OPT-007,
     REPOSITORY-OPT-012, REPOSITORY-OPT-016, REPOSITORY-OPT-017,
     REPOSITORY-OPT-018, REPOSITORY-OPT-019, REPOSITORY-OPT-020,
     REPOSITORY-OPT-021, REPOSITORY-SEC-003, REPOSITORY-SEC-004,
     REPOSITORY-SEC-005, REPOSITORY-SEC-029, REPOSITORY-SEC-039,
     REPOSITORY-SEC-058, REPOSITORY-SEC-059, REPOSITORY-SEC-060,
     REPOSITORY-SEC-061, REPOSITORY-SEC-062, REPOSITORY-SEC-064,
     REPOSITORY-SEC-065, REPOSITORY-SEC-066, REPOSITORY-SEC-080,
     REPOSITORY-SEC-082 -->
