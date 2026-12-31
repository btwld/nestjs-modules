# One rule set for routes and data

When the data is in `@bitwild/nestjs-repository`, its **authority** can decide
the routes too, so roles are written once (ACCESS-FEAT-006). Without this
option, access control's rules decide the routes alone (ACCESS-OPT-004).

```ts
import { Injectable, Module, type PlainLiteralObject } from '@nestjs/common';

import { AccessControlModule } from '@bitwild/nestjs-access-control';
import {
  type Actor,
  actorKeys,
  type AuthorityRuleInterface,
} from '@bitwild/nestjs-core';
import {
  CaslAuthority,
  type CaslAuthorityRulesInterface,
} from '@bitwild/nestjs-repository/optional/casl';

import { actorResolver } from './actor.resolver.js';

const RULES: Record<string, AuthorityRuleInterface[]> = {
  'role:clerk': [
    { action: ['create', 'read', 'update'], subject: 'invoice' },
    {
      action: 'read',
      subject: 'invoice',
      fields: ['internalNotes'],
      inverted: true,
    },
  ],
};

@Injectable()
export class InvoiceRules implements CaslAuthorityRulesInterface {
  rulesFor(_ctx: PlainLiteralObject, actor: Actor): AuthorityRuleInterface[] {
    return actorKeys(actor).flatMap((key) => RULES[key] ?? []);
  }
}

@Module({
  providers: [
    InvoiceRules,
    {
      provide: CaslAuthority,
      inject: [InvoiceRules],
      useFactory: (rules: InvoiceRules) => new CaslAuthority(rules),
    },
  ],
  exports: [CaslAuthority],
})
export class InvoiceAuthorityModule {}

@Module({
  imports: [
    // RepositoryModule.forRoot({ imports: [InvoiceAuthorityModule], ... })
    // with authority: { access: 'governed', authority: CaslAuthority }
    // on the entity.
    AccessControlModule.forRootAsync({
      imports: [InvoiceAuthorityModule],
      inject: [CaslAuthority],
      useFactory: (authority: CaslAuthority) => ({
        authority: { authority, except: ['report'] },
        settings: {
          grants: { 'role:clerk': [{ action: 'export', subject: 'report' }] },
        },
        actorResolver,
      }),
    }),
  ],
})
export class AppModule {}
```

The complete application is the module's
[shared-rules](https://github.com/btwld/nestjs-modules/tree/main/packages/nestjs-access-control/examples/shared-rules)
example.

## Who decides what

- **The authority decides each route first,** the route's resource as the
  subject and its action as the verb. Anything but an allow is a 403, and the
  grants can't overrule it (ACCESS-SEC-006).
- **Name the resource as the entity is keyed** in `RepositoryModule.forRoot`. A
  misspelled one is refused.
- **The actor's own grants can then only take away.** Their denies count, their
  allows don't. The response shows fields only if the authority allows `read`
  too (ACCESS-SEC-007).
- **Declare your own verbs,** such as `approve`, on the `CaslAuthority`. It
  refuses rules with a verb or resource it doesn't know.
- **The route's check asks about the action only.** The authority's column rules
  hold where data passes through the governed repository. A handler that returns
  data from elsewhere isn't filtered by them.

## Resources with no entity

`except` names resources the authority doesn't govern, such as `report`. The
grants decide those alone (ACCESS-FEAT-007, ACCESS-OVR-001). Without `except`,
the authority decides every checked route, and refuses such a resource
(ACCESS-OPT-005).

- **A resource the authority governs can't be excepted.** Naming one stops
  startup (ACCESS-SEC-009), and the authority would still decide it
  (ACCESS-SEC-008). An authority you write yourself needs a `governs` method
  for this. Without one, the grants decide whatever `except` names.
- **The list is read once,** at startup. Changing the array later does nothing
  (ACCESS-SEC-010).

## Where a rule goes

- **Who may read or change which data and columns:** the authority. It holds for
  jobs and other services too, not only routes. Fields are the stored columns.
- **What one API hides or refuses beyond that:** a deny in the grants. Fields
  are named as the API sends them.

<!-- reviewed: ACCESS-DEC-034 -->
<!-- explains: ACCESS-FEAT-006, ACCESS-FEAT-007, ACCESS-OPT-004,
     ACCESS-OPT-005, ACCESS-OVR-001, ACCESS-SEC-006, ACCESS-SEC-007,
     ACCESS-SEC-008, ACCESS-SEC-009, ACCESS-SEC-010 -->
