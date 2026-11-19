---
id: CRUD-DEC-005
status: accepted
date: 2026-11-19
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-007
  - CRUD-SEC-014
---

# Accept the paging and column narrowing security entries

## Context and Problem Statement

CRUD's security entries were written as candidates, each stating only what
the code enforces. They are accepted by area. This record covers how a list
or read is narrowed to columns and how a page is capped.

## Decision Drivers

- An entry is accepted only with a passing test that asserts its
  statement.
- The repository narrows column reads; CRUD tells it what the route and
  the caller ask for.

## Considered Options

- Accept the area's entries in one record.
- Accept each entry in its own record.

## Decision Outcome

Chosen option: "Accept the area's entries in one record":
CRUD-SEC-007 and SEC-014.

### Consequences

- Read narrows the same way as List (CRUD-SEC-007).
- A route's `maxLimit` caps a larger requested limit (CRUD-SEC-014).
- CRUD-SEC-027 stays a candidate for now.

### Confirmation

CRUD-SEC-007 and SEC-014, accepted in this record. Their covering tests are
listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-19. Read narrowing like List was
decided on 2026-11-14.
