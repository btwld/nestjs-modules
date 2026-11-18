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
  - REPOSITORY-SEC-004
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
REPOSITORY-SEC-001 to SEC-004.

### Consequences

- Own columns are named by strings: a symbol-keyed property of a payload
  or of a named row never reaches the adapter (REPOSITORY-SEC-001,
  REPOSITORY-SEC-002; added 2026-11-18).
- Every write naming a stored row keeps to the row it names, and names it
  by its primary key (REPOSITORY-SEC-003).
- A create's check that its key is free is atomic with the write only as
  the caller's transaction makes it (REPOSITORY-SEC-004,
  REPOSITORY-DEC-025).
- A createMany whose values name one primary key more than once is refused
  as a create naming a stored row is, before the adapter: what an adapter
  does with a repeated key is its own choice, and correctness doesn't rely
  on it (REPOSITORY-SEC-004; added 2026-11-18).
- REPOSITORY-SEC-005 stays a candidate for now.

### Confirmation

REPOSITORY-SEC-001 to SEC-004, accepted in this record. Their covering tests
are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-17.
