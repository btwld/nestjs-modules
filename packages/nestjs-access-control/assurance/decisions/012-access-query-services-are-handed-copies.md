---
id: ACCESS-DEC-012
status: accepted
date: 2026-11-25
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-011
  - ACCESS-SEC-014
---

# Access query services are handed copies

## Context and Problem Statement

A route's access query services were handed the guard's own query and
ability: the same objects the guard then records as its decision, which
`assertFields`, the response filter and the CRUD policy read. What should
a service be handed?

## Decision Drivers

- ACCESS-SEC-014 says the recorded decision is immutable.
- Query services are the implementer's code, and one route can have
  several.

## Considered Options

- Hand each service a frozen copy of the query and an ability built for it.
- Hand them the guard's own objects, and document that a service must not
  change them.

## Decision Outcome

Chosen option: "Hand each service a frozen copy of the query and an
ability built for it".

- `getQuery()` returns a frozen copy of the query, with a copy of the
  actor.
- `getAbility()` returns an ability built for that service from a copy of
  the rules.
- Each service gets its own, so nothing one changes reaches the next
  service or the recorded decision.

### Consequences

- Good, because the recorded decision holds what the guard decided,
  whatever a query service does with what it is handed.
- Bad, because the guard builds one ability per query service on each
  call.
- ACCESS-SEC-011 and SEC-014 widen to say so, and are accepted here.

### Confirmation

ACCESS-SEC-011 and SEC-014, accepted in this record. Their covering tests
are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Hand them the guard's own objects, and document it

- Bad, because a change a service makes reaches every later check, and
  nothing reports it.

## More Information

Decided by Marshall Sorenson on 2026-11-24, in the access-control decision
session; built on 2026-11-25.
