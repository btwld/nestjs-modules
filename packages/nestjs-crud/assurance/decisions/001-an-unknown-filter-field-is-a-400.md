---
id: CRUD-DEC-001
status: accepted
date: 2026-11-19
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-004
  - CRUD-SEC-005
  - CRUD-SEC-006
  - CRUD-SEC-010
---

# An unknown filter field is a 400

## Context and Problem Statement

`CrudAdapter` checks every filter field a request names against the
entity's reported columns before the repository is called. Whether a field
the entity does not have should be a `400`, or the same `403` a hidden
column gets, so that a caller cannot tell the two apart.

## Decision Drivers

- Field names are public: the OpenAPI document lists them.
- A caller who names a field that does not exist made a request error, not
  an access error.
- Columns the caller may not read are the repository's to refuse, with a
  `403`.

## Considered Options

- An unknown field is a `400`; a hidden one is a `403`.
- Both are a `403`, so unknown and hidden look the same.

## Decision Outcome

Chosen option: "An unknown field is a `400`; a hidden one is a `403`",
because the field names are already public and the two errors mean
different things to the caller.

### Consequences

- Good, because a client sees a request error it can fix.
- Neutral, because a hidden column stays a `403` from the repository, so
  a caller learns nothing beyond what the OpenAPI document shows.
- Sort and select fields are checked in CRUD the same way, before the
  repository is called (CRUD-SEC-005, CRUD-SEC-006), and a dotted filter
  field must name one relation and one field (CRUD-SEC-010).
- The primary and persist columns CRUD adds to a select stay subject to
  the repository's column checks (CRUD-SEC-006 depends on
  REPOSITORY-SEC-020 and REPOSITORY-SEC-022).

### Confirmation

CRUD-SEC-004, SEC-005, SEC-006 and SEC-010, accepted in this record. Their
covering tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-10 and confirmed again in review
on 2026-11-13; checking sort fields in CRUD was decided on 2026-11-14.
Accepted on 2026-11-19 with the entries on what a query may name.
