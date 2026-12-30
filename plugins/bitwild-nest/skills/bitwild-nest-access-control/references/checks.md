# Checks on records, and in handlers

## Only their own records

A grant says what a caller may do with invoices, not with which ones.

- **Data in `@bitwild/nestjs-repository`:** use its row scope. It holds for
  every read and write, lists included, and answers 404 for someone else's row.
- **Anything else:** add an access query service. It runs once a grant has let
  the call in (ACCESS-FEAT-013):

```ts
import { Injectable } from '@nestjs/common';

import {
  type AccessControlContextInterface,
  type CanAccess,
} from '@bitwild/nestjs-access-control';
import { type Actor } from '@bitwild/nestjs-core';

import { type Document, DocumentStore } from './document.store.js';

// Reach is not in the rules, so the roles that read every record are here.
// Reading them all is not changing them all: that needs a list of its own.
const READS_ALL = ['auditor'];

/** One answer for single records and for lists. */
export function reaches(
  actor: Actor,
  action: string,
  document: Document | undefined,
): boolean {
  if (actor.kind !== 'role') return false;
  if (
    action === 'read' &&
    actor.roles.some((role) => READS_ALL.includes(role))
  ) {
    return true;
  }

  // A missing document is refused like someone else's, so the answer
  // doesn't tell which ids exist.
  return actor.userId !== undefined && document?.ownerId === actor.userId;
}

@Injectable()
export class ReachDocumentQuery implements CanAccess {
  constructor(private readonly documents: DocumentStore) {}

  async canAccess(context: AccessControlContextInterface): Promise<boolean> {
    const params: unknown = context.getRequest('params');
    const id: unknown =
      typeof params === 'object' && params !== null
        ? Reflect.get(params, 'id')
        : undefined;

    return reaches(
      context.getActor(),
      context.getQuery().action,
      typeof id === 'string' ? this.documents.get(id) : undefined,
    );
  }
}
```

```ts
@Get(':id')
@AccessControlReadOne('document')
@AccessControlQuery({ service: ReachDocumentQuery })
one(@Param('id') id: string) {
  const document = this.documents.get(id);
  // Only a caller who reads every document gets this far without one.
  if (!document) throw new NotFoundException();
  return document;
}
```

- **It doesn't narrow a list.** It answers yes or no for the call. Filter the
  list yourself with the same function:
  `all.filter((document) => reaches(ctx.with(ActorCtx), 'read', document))`.
- **The route needs a grant too.** Without one, each call fails with a 500. A
  caller no service allows is refused, and with several services one is enough
  (ACCESS-SEC-011). `@AccessControlQuery()` with no service, like
  `@AccessControlGrant()` with no grant, throws as the application loads
  (ACCESS-INV-006).
- **Where to register it:** in `providers` of your own module when it injects
  your services. The module's `queryServices` option registers it for you
  (ACCESS-FEAT-009). Without the option, it is found in your other modules
  (ACCESS-OPT-007).
- **Its context** gives `getActor()`, `getQuery()` (the grant),
  `getAbility()`, `getContext()`, `getExecutionContext()` and `getRequest()`,
  which is `undefined` outside HTTP (ACCESS-FEAT-025). The actor, the grant
  and the ability are copies: changing them changes nothing later
  (ACCESS-SEC-027, ACCESS-SEC-014). The contexts and the request are the live
  ones.

## In a handler, command or job

| Call | Answers |
| --- | --- |
| `assertFields(ctx, fields)` | May the caller touch these fields, under the grant that let them in? Only behind a checked route |
| `assert(ctx, action, resource, { fields })` | Throws a 403 unless the actor may (ACCESS-FEAT-015) |
| `can(ctx, action, resource, { fields })` | The same, as a boolean (ACCESS-FEAT-014) |
| `decision(ctx)` | Which grant let the call in: actor, action, resource (ACCESS-FEAT-017). A copy, or `undefined` when no route checked it (ACCESS-INV-003) |

All of them are on `AccessControlService`. All but `decision` are asynchronous:
**without `await`, a refused call carries on.**

- **Pass `fields` when you write.** Without them, `can` and `assert` check the
  resource only: a denied field doesn't refuse, and an allow for some fields
  lets the whole resource through (ACCESS-OPT-013).
- **`accessFieldPaths(body)` lists what a merging update touches:** every leaf,
  as it goes over the wire (ACCESS-SEC-036). When you replace a nested object
  whole, add the parent: `[...accessFieldPaths(changes), 'profile']`.
- **The route's check runs before every interceptor,** so a cached response
  can't skip it (ACCESS-SEC-015).

## Building it by hand

Rarely needed. "Constructing by hand" in the README has the details.

- `resolve`, `authorize` and `refusal` are the steps of a check
  (ACCESS-FEAT-019). A guard built on them records no grant, so nothing filters
  the response and `assertFields` refuses. Keep the decorators.
- `ActorCtxResolver` returns the actor already on the call, else asks your
  resolver (ACCESS-FEAT-023).
- `AccessCtxDecisionSource` returns the decision the route's guard recorded
  (ACCESS-FEAT-024), and nothing when no route checked the call
  (ACCESS-SEC-038).

<!-- reviewed: ACCESS-DEC-034 -->
<!-- explains: ACCESS-FEAT-009, ACCESS-FEAT-013, ACCESS-FEAT-014,
     ACCESS-FEAT-015, ACCESS-FEAT-017, ACCESS-FEAT-019, ACCESS-FEAT-023,
     ACCESS-FEAT-024, ACCESS-FEAT-025, ACCESS-INV-003, ACCESS-INV-006,
     ACCESS-OPT-007, ACCESS-OPT-013, ACCESS-SEC-011, ACCESS-SEC-014,
     ACCESS-SEC-015, ACCESS-SEC-027, ACCESS-SEC-036, ACCESS-SEC-038 -->
