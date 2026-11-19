---
id: CRUD-DEC-002
status: accepted
date: 2026-11-19
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-001
  - CRUD-SEC-002
  - CRUD-SEC-003
---

# The request policy runs at the resolver entry and only refuses

## Context and Problem Statement

An app needs one place to decide whether a CRUD request may run at all,
before any query or command. Where that check runs, and whether it may
change the request as well as refuse it.

## Decision Drivers

- The check must not be skippable by forgetting to configure it.
- One check for every operation of every built-in resolver.
- The CRUD context is built from decorator metadata shared between
  requests.

## Considered Options

- `CrudRequestPolicyInterface.check({ ctx, body })`, injected as required
  into each built-in resolver and called at the start of every operation;
  it refuses by throwing.
- The same, but returning a narrowed request.
- A check inside `CrudContextOverlay.attach`.
- A class decorator deriving actions for each route.

## Decision Outcome

Chosen option: the policy injected as required and called at the start of
every operation of the three built-in resolvers, refusing by throwing.

A policy never narrows: it does not change the context or body it is
handed. This is a contract on the implementer, not something the resolvers
check.

A custom resolver, or a handler called directly, is outside the policy.

### Consequences

- Good, because a module always provides a policy (allow-all when none is
  given), so a resolver cannot be built without one.
- Good, because every built-in operation asks it before doing anything.
- Bad, because narrowing must happen elsewhere (the repository's authority
  and row scope).

### Confirmation

CRUD-SEC-001 to SEC-003, accepted in this record. Their covering tests are
listed in `assurance/manifest.lock.md`. What runs when no policy is given
anywhere is CRUD-FEAT-028, not a security entry.

## Pros and Cons of the Options

### A narrowed request

- Bad, because changing the CRUD context would carry over through shared
  decorator metadata.
- Bad, because nothing needed it.

### A check inside `CrudContextOverlay.attach`

- Bad, because it would run apart from the operation it decides.

### A class decorator deriving actions

- Bad, because per-operation `extraDecorators` already cover it, and the
  route audit catches a route left without a grant.

## More Information

Decided by Marshall Sorenson on 2026-11-10 and 2026-11-11; built in
`17691522`. Accepted on 2026-11-19 with the request policy entries,
CRUD-SEC-001 to SEC-003.
