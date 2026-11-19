---
id: CRUD-DEC-006
status: accepted
date: 2026-11-19
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-015
  - CRUD-SEC-016
  - CRUD-SEC-026
---

# Accept the path param and write body security entries

## Context and Problem Statement

CRUD's security entries were written as candidates, each stating only what
the code enforces. They are accepted by area. This record covers how path
params name the row a request reaches and how a write's body is checked.

## Decision Drivers

- An entry is accepted only with a passing test that asserts its
  statement.
- An entry states only what the code enforces today.

## Considered Options

- Accept the area's entries in one record.
- Accept each entry in its own record.

## Decision Outcome

Chosen option: "Accept the area's entries in one record":
CRUD-SEC-015, SEC-016 and SEC-026.

### Consequences

- Path params must be configured and typed (CRUD-SEC-015).
- Each configured path param that is not disabled pins the row read and
  replaces the body's value for its key (CRUD-SEC-016).
- A CRUD body is validated against its resolved schema (CRUD-SEC-026).

### Confirmation

CRUD-SEC-015, SEC-016 and SEC-026, accepted in this record. Their covering
tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-19.
