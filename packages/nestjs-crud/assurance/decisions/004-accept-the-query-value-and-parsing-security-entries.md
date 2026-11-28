---
id: CRUD-DEC-004
status: accepted
date: 2026-11-19
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-008
  - CRUD-SEC-009
  - CRUD-SEC-011
  - CRUD-SEC-012
  - CRUD-SEC-013
  - CRUD-SEC-017
---

# Accept the query value and parsing security entries

## Context and Problem Statement

CRUD's security entries were written as candidates, each stating only what
the code enforces. They are accepted by area. This record covers what a
query string's values and operators must be before a query is built.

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
CRUD-SEC-008, SEC-009, SEC-011, SEC-012, SEC-013 and SEC-017.

### Consequences

- Filter operators, filter values, search objects and search operator
  arguments are checked before a query is built (CRUD-SEC-008,
  CRUD-SEC-009, CRUD-SEC-011, CRUD-SEC-012).
- Numeric query parameters must be numbers (CRUD-SEC-013).
- Caller text a refusal message repeats is sanitized, including every
  control character (CRUD-SEC-017; added 2026-11-19, with the change that
  made it remove them all).

### Confirmation

CRUD-SEC-008, SEC-009, SEC-011, SEC-012, SEC-013 and SEC-017, accepted in
this record. Their covering tests are listed in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-19. CRUD-SEC-013's wording is
superseded by CRUD-DEC-022 (2026-11-28).
