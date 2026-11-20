---
id: CRUD-DEC-014
status: accepted
date: 2026-11-20
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-028
---

# A search keeps every key of every branch

## Context and Problem Statement

An `s` parameter, or a default filter given in search form, combines keys,
`$and` branches and `$or` branches. How is each combined, and what shapes
are refused?

## Decision Drivers

- A route's default filter narrows what a caller reaches; a key dropped
  from a branch widens it.
- A shape with two readings is refused rather than read one way.

## Considered Options

- AND every key of an object and of each branch, AND `$and` branches, OR
  `$or` branches, AND keys beside `$or` with it, and refuse with 400 a
  non-array `$and` or `$or` and any key beside `$and`.
- Read only the first key of each branch.

## Decision Outcome

Chosen option: the first. Every key a search holds takes part in the where,
and a shape it can't read one way is refused with 400.

### Consequences

- Good, because a search-form default filter keeps every condition it
  states.
- Bad, because a key beside `$and` must be moved into one of its branches.

### Confirmation

CRUD-SEC-028, accepted in this record. Its covering tests are listed in
`assurance/manifest.lock.md`.

## More Information

Accepted by Marshall Sorenson on 2026-11-20.
