---
id: CRUD-DEC-021
status: accepted
date: 2026-11-23
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-032
  - CRUD-SEC-033
  - CRUD-SEC-034
  - CRUD-SEC-035
  - CRUD-SEC-036
---

# Accept the post-review security entries

## Context and Problem Statement

The fixes made after the CRUD review each added a candidate security entry
stating what the fix enforces. Each now has passing tests that assert its
statement. Are they accepted?

## Decision Drivers

- An entry is accepted only with a passing test that asserts its
  statement.
- Every part an entry's statement names has a cover: SEC-033's `or`
  condition and SEC-036's writes and replace rule were covered before
  this record.

## Considered Options

- Accept the five entries in one record.
- Accept each entry in its own record.

## Decision Outcome

Chosen option: "Accept the five entries in one record":
CRUD-SEC-032, SEC-033, SEC-034, SEC-035 and SEC-036.

### Consequences

- Paging values are whole numbers of zero or more (CRUD-SEC-032).
- A `$between` in a filter or `or` condition gives exactly two values
  (CRUD-SEC-033).
- A read is always limited to the route's columns, and a route that
  leaves none is refused at startup (CRUD-SEC-034).
- An entity key has one CRUD adapter, or startup is refused
  (CRUD-SEC-035).
- An operation's own params replace the controller's and pin its row
  (CRUD-SEC-036).

### Confirmation

CRUD-SEC-032, SEC-033, SEC-034, SEC-035 and SEC-036, accepted in this
record. Their covering tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-23. CRUD-SEC-033's wording is
superseded by CRUD-DEC-023 (2026-11-28).
