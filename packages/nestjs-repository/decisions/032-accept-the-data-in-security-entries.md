---
id: REPOSITORY-DEC-032
status: accepted
date: 2026-11-17
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-001
  - REPOSITORY-SEC-002
  - REPOSITORY-SEC-003
---

# Accept the data-in security entries

## Context and Problem Statement

The repository's security entries were written as candidates, each stating
only what the code enforces. They are accepted by area. This record covers
what a write may hand the adapter.

## Decision Drivers

- An entry decided by a more specific record is accepted there.
- An entry whose statement a planned change will alter stays a candidate,
  and is accepted with that change.

## Considered Options

- Accept the area's entries in one record.
- Accept each entry in its own record.

## Decision Outcome

Chosen option: "Accept the area's entries in one record":
REPOSITORY-SEC-001, SEC-002 and SEC-003.

### Consequences

- Every write naming a stored row keeps to the row it names, and names it
  by its primary key (REPOSITORY-SEC-003).
- REPOSITORY-SEC-004 and SEC-005 stay candidates for now.

### Confirmation

REPOSITORY-SEC-001, SEC-002 and SEC-003, accepted in this record. Their
covering tests are listed in `review/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by the user on 2026-11-17.
