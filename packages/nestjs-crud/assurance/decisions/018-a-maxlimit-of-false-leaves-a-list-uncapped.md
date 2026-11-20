---
id: CRUD-DEC-018
status: accepted
date: 2026-11-20
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-OVR-001
---

# A maxLimit of false leaves a list uncapped

## Context and Problem Statement

CRUD-SEC-031 caps every list. Some lists read a table that stays small and
should return every row. How does an app say so?

## Decision Drivers

- An opt-out of a security default is registered as an override, so it
  shows in the manifest.
- The opt-out is explicit: no value but `false` turns the cap off.

## Considered Options

- `maxLimit: false`, in `forRoot`'s settings or as `@CrudMaxLimit(false)`.
- A very large `maxLimit`.

## Decision Outcome

Chosen option: "`maxLimit: false`". In `forRoot`'s settings it uncaps every
list route with no `maxLimit` of its own; `@CrudMaxLimit(false)` uncaps its
route. A list with no `limit` then returns every row. Like CRUD-SEC-031, it
is stated for an app that registers CRUD only through `forRoot` and
`forFeature`.

### Consequences

- Good, because an uncapped list is visible in the code and the manifest.
- Bad, because an uncapped list on a growing table returns more rows over
  time.

### Confirmation

CRUD-OVR-001, accepted in this record. Its covering tests, and those of
CRUD-SEC-031, are listed in `assurance/manifest.lock.md`.

## More Information

Accepted by Marshall Sorenson on 2026-11-20.
