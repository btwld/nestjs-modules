# Hooks, versions, soft delete, history, messages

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
  array on `createMany`.
- **Don't scope tenants with a hook.** It misses every operation it isn't
  written for. That is what a row scope is for.
- **A read hook must keep the caller's filter:** combine the two with
  `Where.and`.
- **On a governed entity, a column a hook adds counts as the caller's,** who
  needs the right to it.
- **What an `@After...` hook returns is what the caller gets.** Use it to mask
  a field or hide a row of a list, and return the whole row, not only what you
  changed. One that returns nothing changes nothing.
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
out-of-date row. That doesn't cover two people editing one form, since each
request reads the row again. Return `version` to the client, take it back with
the change, and pass it:

```ts
await orders.update(order, { number }, { ctx, expectedVersion: version });
```

- `delete`, `softDelete` and `restore` check the version **only** when you
  pass `expectedVersion` (REPOSITORY-OPT-007).
- `upsert` and `deleteMany` don't take it.
- On a mismatch the answer is 409. Let the user see the new row; don't retry
  with the newer version.
- Do it in a transaction, where the check can't be raced.
- If you use `select` on a row you will write back, include its key, version and
  delete date.

## Soft delete

- `softDelete(row)` sets the delete date and `restore(row)` clears it. An
  entity with no delete date column refuses both.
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
Write with `create`: `upsert` is refused for a new row too.

- Give the entity no delete date column.
- Correct a record by adding one that points at it (`correctedId`), and read
  the current one with `resolveCorrectionChain(repository, record, { ctx })`.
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
entity. Use this rather than a hook of your own.

- The store extends your adapter's `Activity...Entity`, is registered in
  `forRoot`, and is append-only. Drizzle's adapter has no such base, and no
  tested setup for a store: tell the user before building one.
- If the entity has a row scope, the store must declare one too.
- **It records which columns changed, not their values,** until you set
  `values: true` (REPOSITORY-OPT-018). Then list passwords, tokens and
  personal data in `omit`: every other changed value is copied
  (REPOSITORY-OPT-019), and records can't be deleted.
- **It doesn't record who.** Fill `actorId` in a `@BeforeCreateMany()` hook on
  the store: "Adding the actor" in the README.
- An `update` that changes no value is recorded too (REPOSITORY-SEC-058).
- Write in a transaction, with the store on the entity's datasource, so a change
  is never kept without its record.

## Transactions

- `@Transactional()` on a controller or handler wraps the request, and `ctx`
  then carries the transaction. `@Transactional(false)` opts one handler out.
  A handler's own settings replace its controller's, they don't add to them:
  repeat `readOnly: true` where it should still hold (REPOSITORY-FEAT-003).
- `readOnly: true` refuses writes made with its `ctx` (REPOSITORY-SEC-081) and
  always rolls back.
- A run times out after 30 seconds (REPOSITORY-OPT-010). Change it with
  `timeout` on the run or decorator, or `defaultTimeout` in `forRoot`. After a
  timeout, retry on a new `ctx`.
- A nested run joins the outer one. If either fails, both roll back, even if
  you catch the error.
- Await everything inside the run.

## Messages that must not be lost

`onCommit` runs in memory: if the process stops right after the commit, the
email is never sent. When that matters, use `DurableMessaging.publish` from
`@bitwild/nestjs-repository/optional/outbox`, which stores the message in the
same transaction. TypeORM on Postgres, MySQL or MariaDB only: "Durable
Messaging" in the README.

## Unit tests

`@bitwild/nestjs-repository/testing` has `createMockRepository()` and
`createMockTransaction()` for Vitest. A mock checks nothing: test row scope,
authority and refusals with a real adapter, as
[tenant-setup.md](tenant-setup.md) does on SQLite.
