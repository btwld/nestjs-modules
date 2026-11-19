---
id: CRUD-DEC-007
status: accepted
date: 2026-11-19
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-018
  - CRUD-SEC-019
  - CRUD-SEC-021
  - CRUD-SEC-022
---

# Accept the response and error security entries

## Context and Problem Statement

CRUD's security entries were written as candidates, each stating only what
the code enforces. They are accepted by area. This record covers what a
response may hold and how an unexpected error reaches the caller.

## Decision Drivers

- An entry is accepted only with a passing test that asserts its
  statement.
- An entry whose statement a planned change will alter stays a candidate,
  and is accepted with that change.

## Considered Options

- Accept the area's entries in one record.
- Accept each entry in its own record.

## Decision Outcome

Chosen option: "Accept the area's entries in one record":
CRUD-SEC-018, SEC-019, SEC-021 and SEC-022.

### Consequences

- An unexpected handler error is an internal `500` (CRUD-SEC-018).
- An object response goes through its response schema, resolved for each
  handler; with no schema it is refused with a `500` instead of being sent
  (CRUD-SEC-019, CRUD-SEC-021, CRUD-SEC-022).
- CRUD-SEC-020 stays a candidate for now.

### Confirmation

CRUD-SEC-018, SEC-019, SEC-021 and SEC-022, accepted in this record. Their
covering tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-19.
