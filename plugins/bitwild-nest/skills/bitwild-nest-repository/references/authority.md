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

- `subject` is the entity's `forRoot` key. The actions are `create`, `read`,
  `readSoftDeleted`, `update`, `delete`, `softDelete` and `restore`.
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
  `update` and `void` (REPOSITORY-SEC-019). Declare the name:
  `new CaslAuthority(rules, { actions: ['void'] })`.
- `upsert` needs both `create` and `update`, whichever it turns out to do
  (REPOSITORY-SEC-015). `replace` needs `update` on every column but the key,
  since it erases what it leaves out (REPOSITORY-SEC-024).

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
