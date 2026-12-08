---
id: REPOSITORY-DEC-037
status: accepted
date: 2026-11-17
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-067
  - REPOSITORY-SEC-068
  - REPOSITORY-SEC-069
  - REPOSITORY-SEC-071
  - REPOSITORY-SEC-072
  - REPOSITORY-SEC-074
  - REPOSITORY-SEC-075
  - REPOSITORY-SEC-076
---

# Accept the boot security entries

## Context and Problem Statement

The repository's security entries were written as candidates, each stating
only what the code enforces. They are accepted by area. This record covers
registration, binding and startup.

## Decision Drivers

- An entry decided by a more specific record is accepted there.
- An entry whose statement a planned change will alter stays a candidate,
  and is accepted with that change.

## Considered Options

- Accept the area's entries in one record.
- Accept each entry in its own record.

## Decision Outcome

Chosen option: "Accept the area's entries in one record":
REPOSITORY-SEC-067 to SEC-069, SEC-071, SEC-072, and SEC-074 to SEC-076.

### Consequences

- REPOSITORY-SEC-070 is accepted in REPOSITORY-DEC-015.
- What each entity is checked and bound with is copied before any adapter
  sees it (REPOSITORY-SEC-074).
- A driver error's response carries a generic message of the repository's
  own (REPOSITORY-SEC-076).
- REPOSITORY-SEC-073 stays a candidate for now.
- The adapter-contract entries, REPOSITORY-SEC-077 to SEC-079, stay
  candidates (REPOSITORY-DEC-027).

### Confirmation

The eight entries above, accepted in this record. Their covering tests are
listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-17.

2026-12-01: REPOSITORY-SEC-073 is accepted in REPOSITORY-DEC-047.
