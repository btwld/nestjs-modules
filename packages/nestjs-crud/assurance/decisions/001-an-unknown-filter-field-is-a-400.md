---
id: CRUD-DEC-001
status: proposed
date: 2026-11-18
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-004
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

### Confirmation

CRUD-SEC-004 and its covering tests in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-10 and confirmed again in review
on 2026-11-13. Proposed here for acceptance with CRUD's first `SEC`
entries.
