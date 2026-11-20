---
id: CRUD-DEC-013
status: accepted
date: 2026-11-20
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-027
---

# A write's pre-read is not narrowed

## Context and Problem Statement

Update, replace, delete, softDelete and restore read their row first, to
hand it to the repository's write. Should that read be narrowed by the
route's select, within or join, as a read route's is?

## Decision Drivers

- The repository names a write's row from the row it is given
  (REPOSITORY-SEC-002); a narrowed or joined row is not that row.
- The row read first is never the write's answer (CRUD-SEC-030).

## Considered Options

- Read the row with no select, within or join.
- Read it narrowed by the route.

## Decision Outcome

Chosen option: "Read the row with no select, within or join". The pre-read
only names the row; what the caller sees is decided by the answer, not by
this read.

### Consequences

- Good, because the write is handed the whole row the repository expects.
- Bad, because the pre-read reads columns the route would not return.

### Confirmation

CRUD-SEC-027, accepted in this record. Its covering tests are listed in
`assurance/manifest.lock.md`.

## More Information

Accepted by Marshall Sorenson on 2026-11-20.
