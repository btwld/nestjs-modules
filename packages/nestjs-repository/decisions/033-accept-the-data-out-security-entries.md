---
id: REPOSITORY-DEC-033
status: accepted
date: 2026-11-17
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-006
  - REPOSITORY-SEC-007
  - REPOSITORY-SEC-008
---

# Accept the data-out security entries

## Context and Problem Statement

The repository's security entries were written as candidates, each stating
only what the code enforces. They are accepted by area. This record covers
what a read may name and what a result may hold.

## Decision Drivers

- An entry decided by a more specific record is accepted there.
- An entry whose statement a planned change will alter stays a candidate,
  and is accepted with that change.

## Considered Options

- Accept the area's entries in one record.
- Accept each entry in its own record.

## Decision Outcome

Chosen option: "Accept the area's entries in one record":
REPOSITORY-SEC-006, SEC-007 and SEC-008.

### Consequences

- REPOSITORY-SEC-010 is accepted in REPOSITORY-DEC-011.
- REPOSITORY-SEC-009 stays a candidate for now.

### Confirmation

REPOSITORY-SEC-006, SEC-007 and SEC-008, accepted in this record. Their
covering tests are listed in `review/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by the user on 2026-11-17.
