# Writing rules

```ts
import { type AuthorityRuleInterface } from '@bitwild/nestjs-core';

export const supportRules: AuthorityRuleInterface[] = [
  { action: 'read', subject: 'user' },
  { action: 'read', subject: 'user', fields: ['password'], inverted: true },
  { action: 'update', subject: 'user', fields: ['notes', 'address'] },
];
```

- **`action`** is `create`, `read`, `update`, `delete`, `softDelete`,
  `restore`, `readSoftDeleted`, or a verb of your own. **`subject`** is the
  resource your routes name. Both can be lists.
- **`fields`** limits the rule to those fields. Leave it out for all of them.
- **`inverted: true`** makes the rule a deny.
- **There are no `conditions`,** though CASL has them. A rule with
  `conditions` can't be used (ACCESS-INV-001, ACCESS-SEC-017). To limit a role
  to some records, see [checks.md](checks.md).
- **Type rules as `AuthorityRuleInterface`.** A mistyped verb then fails to
  compile. `settings.grants` takes any verb, so there a typo is silent: a
  mistyped deny denies nothing. For your own verbs:
  ``AuthorityRuleInterface<`${ActionEnum}` | 'approve'>``.

## Fields

- **A field covers everything beneath it, and nothing else.** `address` covers
  `address.city`, not `addressLine`. There are no patterns (ACCESS-SEC-019).
- **Denying a field also protects its parents.** With `profile.ssn` denied, a
  write to `profile` as a whole is refused (ACCESS-SEC-020).
- **Leave out array positions.** `items.amount` covers every item
  (ACCESS-SEC-021).
- **A field with an empty name (`""`) is always refused** in a write and
  dropped from a response, inside JSON columns too (ACCESS-SEC-048).
- **Fields are named as the API sends them,** not as the database stores them.

## A deny that waits on a decision

`pending` on a deny names what it waits for, such as `pending: 'legal-review'`.
It refuses as any deny does, and the refusal names that gate, for your logs
(ACCESS-FEAT-029). Without it, a deny is final (ACCESS-OPT-014).

## Rules in a database

Pass a `grantsProvider`. It replaces `settings.grants`, which are then not used
(ACCESS-FEAT-004):

```ts
import { Module } from '@nestjs/common';

import { AccessControlModule } from '@bitwild/nestjs-access-control';

import { PermissionsModule, PermissionsService } from './permissions.module.js';

@Module({
  imports: [
    AccessControlModule.forRootAsync({
      imports: [PermissionsModule],
      inject: [PermissionsService],
      useFactory: (permissions: PermissionsService) => ({
        grantsProvider: {
          rulesFor: async (_ctx, actor) =>
            actor.kind === 'role'
              ? [
                  ...(await permissions.forRoles(actor.roles)),
                  ...(await permissions.forUser(actor.userId)),
                ]
              : permissions.forSystem(actor.name),
        },
      }),
    }),
  ],
})
export class AppModule {}
```

- **It is asked on every check, and nothing is cached** (ACCESS-INV-004). An
  edit applies to the next call. If you cache in it, clear the cache on an
  edit.
- **A user's own rules can add to a role's, but can't undo its deny.**
- **Check rules before saving them.** `accessGrantsProblems(grants)` lists what
  is wrong with a set keyed by actor, and is empty when it is fine
  (ACCESS-FEAT-020). For one actor's list, use core's `authorityRuleProblems`.
- **Rules that can't be used fail the call with a 500,** before anything is
  decided (ACCESS-SEC-017). One bad row locks its role out.
- **Without a provider,** `StaticAccessGrantsProvider` gives the rules in
  `settings.grants` (ACCESS-FEAT-022, ACCESS-OPT-002). They are checked at
  startup, which lists every problem at once (ACCESS-INV-001).

## Showing permissions in a UI

`accessControl.effectiveRules(ctx)` lists what the caller is decided by, so a
page can hide what they can't do (ACCESS-FEAT-018). It returns allows first, as
copies holding only `action`, `subject`, `fields` and `inverted`. With an
authority that gives its rules, as `CaslAuthority` does, it combines both rule
sets. With one that doesn't, it lists the caller's own rules only, whose allows
the authority may still refuse. It is empty when nobody is acting
(ACCESS-INV-002). It is a hint for the page. The API still decides.

<!-- reviewed: ACCESS-DEC-034 -->
<!-- explains: ACCESS-FEAT-004, ACCESS-FEAT-018, ACCESS-FEAT-020,
     ACCESS-FEAT-022, ACCESS-FEAT-029, ACCESS-INV-001, ACCESS-INV-002,
     ACCESS-INV-004, ACCESS-OPT-002, ACCESS-OPT-014, ACCESS-SEC-017,
     ACCESS-SEC-019, ACCESS-SEC-020, ACCESS-SEC-021, ACCESS-SEC-048 -->
