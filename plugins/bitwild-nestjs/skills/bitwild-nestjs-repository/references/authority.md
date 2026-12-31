# Authority: who may do what

Authority decides which actions a caller may take on an entity, and on which
columns. Row scope decides which rows. Both hold for every repository call.
The README's "Object Authority" is the full reference.

## Rules with CASL

Install `@casl/ability`. Give each actor its rules, and export the authority
from a module:

```ts
import { Injectable, Module, type PlainLiteralObject } from '@nestjs/common';

import {
  type Actor,
  actorKeys,
  type AuthorityRuleInterface,
} from '@bitwild/nestjs-core';
import {
  CaslAuthority,
  type CaslAuthorityRulesInterface,
} from '@bitwild/nestjs-repository/optional/casl';

const RULES: Record<string, AuthorityRuleInterface[]> = {
  'role:clerk': [
    { action: ['create', 'read', 'update'], subject: 'order' },
    // Clerks never see what an order costs the business.
    { action: 'read', subject: 'order', fields: ['cost'], inverted: true },
  ],
  'system:billing-sync': [
    { action: 'read', subject: 'order' },
    { action: 'update', subject: 'order', fields: ['total', 'status'] },
  ],
};

@Injectable()
export class OrderRules implements CaslAuthorityRulesInterface {
  rulesFor(_ctx: PlainLiteralObject, actor: Actor): AuthorityRuleInterface[] {
    return actorKeys(actor).flatMap((key) => RULES[key] ?? []);
  }
}

@Module({
  providers: [
    OrderRules,
    {
      provide: CaslAuthority,
      inject: [OrderRules],
      useFactory: (rules: OrderRules) => new CaslAuthority(rules),
    },
  ],
  exports: [CaslAuthority],
})
export class AuthorityModule {}
```

Then declare it, and require a declaration from every entity:

```ts
RepositoryModule.forRoot({
  imports: [AuthorityModule],
  authority: { required: true },
  adapters: [
    {
      adapter: TypeOrmPostgresRepositoryModule,
      entities: [
        {
          key: 'order',
          entity: OrderEntity,
          authority: { access: 'governed', authority: CaslAuthority },
        },
        {
          key: 'country',
          entity: CountryEntity,
          authority: { access: 'open', reason: 'public reference data' },
        },
      ],
    },
  ],
});
```

- **Governed, open or undeclared.** Only a governed entity is decided, each
  call by action and by column (REPOSITORY-FEAT-022, REPOSITORY-SEC-011). An
  undeclared one is open to everyone (REPOSITORY-OPT-015).
- **`authority: { required: true }` makes an undeclared entity a startup
  failure** (REPOSITORY-SEC-012). It is off by default (REPOSITORY-OPT-013).
- **`CaslAuthority` decides from your rules** (REPOSITORY-FEAT-028). Provide
  one, as a singleton; a request-scoped one fails startup
  (REPOSITORY-SEC-013). Each entity it governs tells it its key and columns, so
  you don't list them (REPOSITORY-INV-006).
- **It asks for an actor's rules once per `ctx`,** so a change to stored rules
  counts from the next request (REPOSITORY-SEC-037). Check stored rules with
  `ruleProblems(rules)` before saving them. `ruleGaps(rules)` lists the actions
  no rule decides.
- **An authority of your own** implements `AuthorityInterface` from
  `@bitwild/nestjs-core`. It is given the actor, the entity's key, the action
  and every column (REPOSITORY-SEC-018). It is asked about `read` on a write
  too, only to trim what the write returns.
- `subject` is the entity's `forRoot` key. The actions are `create`, `read`,
  `readSoftDeleted`, `update`, `delete`, `softDelete` and `restore`. For any
  other subject, such as a screen, pass `subjects: ['dashboard']`; without it,
  only governed entities may be named (REPOSITORY-OPT-025).
- Nothing is allowed until a rule allows it, and a deny (`inverted`) always
  wins, whatever the order or the role (REPOSITORY-SEC-034).
- A rule naming an unknown entity, action or column fails every call of that
  actor with a 500 (REPOSITORY-SEC-036). Fix the name; the message lists them.
- Leave `fields` off rules for `delete`, `softDelete` and `restore`: they are
  decided for the whole row, and a rule that has them fails every call of that
  actor with the same 500 (REPOSITORY-SEC-083).
- Reading with `withDeleted` needs `readSoftDeleted` as well as `read`, on the
  entity and on each governed one it joins, and returns only the columns both
  allow (REPOSITORY-SEC-082).
- An operation of your own, such as voiding an invoice, goes on the write:
  `update(row, data, { ctx, action: 'void' })`. The actor then needs both
  `update` and `void` (REPOSITORY-FEAT-034, REPOSITORY-SEC-019). Without
  `action`, the call is decided as an `update` alone (REPOSITORY-OPT-008), so
  pass it in the one service method that voids. Declare the name, or rules
  using it are refused (REPOSITORY-OPT-026):
  `new CaslAuthority(rules, { actions: ['void'] })`. Type those rules
  `AuthorityRuleInterface<string>`: on its own the type knows only the seven
  actions.
- A deny can carry `pending`, naming the approval it waits for. The refusal's
  `context` then names that gate, but only if no settled deny refuses it too
  (REPOSITORY-SEC-035).
- Each method asks for the action of its name. `count` and every `find` ask for
  `read`, `createMany` for `create`, `deleteMany` for `delete`, `replace` for
  `update`, and `upsert` for both `create` and `update`, whichever it turns out
  to do (REPOSITORY-SEC-015). `replace` needs `update` on every column but the
  key, since it erases what it leaves out (REPOSITORY-SEC-024).

## The actor

The authority reads who is acting from `ActorCtx` on the call's `ctx`. Without
one, a governed entity answers 403 (REPOSITORY-SEC-016).

- **HTTP, with `@bitwild/nestjs-access-control`:** its `actorResolver` defines
  the actor. Don't define it again yourself; that fails.
- **HTTP, without it:** define it in a guard that runs after authentication,
  from the verified user.
- **A job or queue consumer** acts as a system, with rules of its own, not as
  whichever user's account started it.

```ts
import {
  ActorCtx,
  AppContextHost,
  frozenActor,
  requireAppContext,
} from '@bitwild/nestjs-core';

// In a guard: canActivate(context: ExecutionContext)
requireAppContext(context).defineOverlay(
  ActorCtx,
  frozenActor({ kind: 'role', roles: user.roles, userId: user.id }),
  { immutable: true },
);

// In a job
const ctx = new AppContextHost();
ctx.defineOverlay(
  ActorCtx,
  frozenActor({ kind: 'system', name: 'billing-sync' }),
  { immutable: true },
);
```

If the entity has a row scope too, the job's `ctx` also needs `RowScopeCtx`.

## When it is decided

- **When the call starts, before hooks and before anything is read**
  (REPOSITORY-SEC-017). So a refused caller's answer is the same whether or not
  the row exists. It is a 403, unless nobody may make the call, such as an
  `update` of an append-only entity.
- **The response says only the action and the entity,** such as "Not allowed to
  update order". Why, and which columns, are in the exception's `context`, for
  your logs (REPOSITORY-SEC-028).
- **Joined rows are decided too.** A join into a governed entity needs `read`
  on it, and returns only the columns the caller may read there
  (REPOSITORY-SEC-027).
- **You can't make a call skip it** (REPOSITORY-SEC-033). For work the caller
  has no right to, run it as a system actor with rules of its own. Only the
  repository's own lookups skip it: `RowScopeBase` finding the row a write
  names, so a caller may write a row they can't read (REPOSITORY-SEC-030), and a
  cascade finding its related rows (REPOSITORY-SEC-031).

## Columns a caller may not read

- A read that names one in `select`, `where`, `order` or a join is refused
  (REPOSITORY-SEC-020). A read that names no columns leaves it out of the
  result (REPOSITORY-SEC-021).
- To choose the columns an endpoint returns, pass `within`, not `select`:
  hidden columns are dropped instead of refused (REPOSITORY-SEC-022).
- `select: []` is no `select`: it returns every column the caller may read, or
  those in `within`, not none (REPOSITORY-FEAT-031).
- A write returns the primary key and the columns the caller may read, nothing
  else (REPOSITORY-SEC-026).
- So a property can be missing from a row your service reads or writes. Don't
  treat a missing column as an empty one.
- Don't hide the version or delete date column from a role that edits rows.
  Its updates of rows it read are then refused, as "Not allowed to read"
  (REPOSITORY-SEC-025).

## Columns a caller may not write

- Every column a write sets must be allowed, except the primary key
  (REPOSITORY-SEC-024). Where a caller must not choose the key, keep it out of
  the data.
- The columns the row scope sets need no rights. A column your own hook sets,
  such as `createdBy`, does: allow it for every role whose writes the hook
  runs on (REPOSITORY-SEC-023).

## Cascading writes

Writing an order with its lines needs rights on the lines too: the table is in
[relations.md](relations.md).

## Complete examples

In the module's repository, under
[`packages/nestjs-repository/examples`](https://github.com/btwld/nestjs-modules/tree/main/packages/nestjs-repository/examples):
`role-based-orders` (roles and a job), `rules-from-storage` (rules an admin
edits), and `invoices` (authority, row scope and a cascade together).

<!-- reviewed: REPOSITORY-DEC-085 -->
<!-- explains: REPOSITORY-FEAT-022, REPOSITORY-FEAT-028, REPOSITORY-FEAT-031,
     REPOSITORY-FEAT-034, REPOSITORY-INV-006, REPOSITORY-OPT-008,
     REPOSITORY-OPT-013, REPOSITORY-OPT-015, REPOSITORY-OPT-025,
     REPOSITORY-OPT-026, REPOSITORY-SEC-011, REPOSITORY-SEC-012,
     REPOSITORY-SEC-013, REPOSITORY-SEC-015, REPOSITORY-SEC-016,
     REPOSITORY-SEC-017, REPOSITORY-SEC-018, REPOSITORY-SEC-019,
     REPOSITORY-SEC-020, REPOSITORY-SEC-021, REPOSITORY-SEC-022,
     REPOSITORY-SEC-023, REPOSITORY-SEC-024, REPOSITORY-SEC-025,
     REPOSITORY-SEC-026, REPOSITORY-SEC-027, REPOSITORY-SEC-028,
     REPOSITORY-SEC-030, REPOSITORY-SEC-031, REPOSITORY-SEC-033,
     REPOSITORY-SEC-034, REPOSITORY-SEC-035, REPOSITORY-SEC-036,
     REPOSITORY-SEC-037, REPOSITORY-SEC-082, REPOSITORY-SEC-083 -->
