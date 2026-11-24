---
id: ACCESS-DEC-009
status: accepted
date: 2026-11-24
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-037
  - ACCESS-SEC-038
---

# Accept the actor overlay and decision source entries

## Context and Problem Statement

Access control's security entries were written as candidates, each stating
only what the code enforces. They are accepted by area. This record covers
how the actor is defined on a call's context, and how the route's decision
is read back.

## Decision Drivers

- An entry is accepted only with a passing test that asserts its
  statement.

## Considered Options

- Accept the area's entries in one record.
- Accept each entry in its own record.

## Decision Outcome

Chosen option: "Accept the area's entries in one record": ACCESS-SEC-037
and SEC-038.

### Consequences

- On HTTP, the overlay defines a missing `ActorCtx` from the actor
  resolver, immutably and frozen, and never replaces one
  (ACCESS-SEC-037).
- `AccessCtxDecisionSource` returns only the decision the route guard
  recorded (ACCESS-SEC-038).

### Confirmation

ACCESS-SEC-037 and SEC-038, accepted in this record. Their covering tests
are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-24.
