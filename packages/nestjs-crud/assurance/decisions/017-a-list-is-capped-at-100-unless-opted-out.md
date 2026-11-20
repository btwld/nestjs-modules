---
id: CRUD-DEC-017
status: accepted
date: 2026-11-20
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-031
---

# A list is capped at 100 unless opted out

## Context and Problem Statement

A list route with no `maxLimit` returned every row a request asked for, or
every row when it asked for none. What bounds a list by default?

## Decision Drivers

- A list should not return an unbounded number of rows unless the app says
  so.
- A cap is set once for the app, and per route where it differs.

## Considered Options

- Cap at `forRoot`'s `settings.maxLimit`, else 100; `false` is the only
  opt-out.
- Leave a list uncapped unless its route sets a `maxLimit`.

## Decision Outcome

Chosen option: the first. A route's own `maxLimit` comes first. A larger
`limit` is taken as the cap.

The statement is scoped: where `forRoot`'s settings apply, it is stated for
an app that registers CRUD only through `forRoot` and `forFeature`, which
is what its tests cover. That every list with no `maxLimit` of its own is
capped, and that only `false` uncaps one, is stated for any app.

### Consequences

- Good, because no list is unbounded by accident.
- Bad, because a list that should return more than 100 rows must say so.

### Confirmation

CRUD-SEC-031, accepted in this record. Its covering tests are listed in
`assurance/manifest.lock.md`. CRUD-OVR-001 relaxes it (CRUD-DEC-018).

## More Information

Accepted by Marshall Sorenson on 2026-11-20.
