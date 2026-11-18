---
id: REPOSITORY-DEC-035
status: accepted
date: 2026-11-17
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-038
  - REPOSITORY-SEC-039
  - REPOSITORY-SEC-040
  - REPOSITORY-SEC-041
  - REPOSITORY-SEC-043
  - REPOSITORY-SEC-044
  - REPOSITORY-SEC-045
  - REPOSITORY-SEC-046
  - REPOSITORY-SEC-047
  - REPOSITORY-SEC-048
  - REPOSITORY-SEC-049
---

# Accept the row-scope security entries

## Context and Problem Statement

The repository's security entries were written as candidates, each stating
only what the code enforces. They are accepted by area. This record covers
row scope.

## Decision Drivers

- An entry decided by a more specific record is accepted there.
- An entry whose statement a planned change will alter stays a candidate,
  and is accepted with that change.

## Considered Options

- Accept the area's entries in one record.
- Accept each entry in its own record.

## Decision Outcome

Chosen option: "Accept the area's entries in one record":
REPOSITORY-SEC-038 to SEC-041, and SEC-043 to SEC-049.

### Consequences

- REPOSITORY-SEC-042 is retired (REPOSITORY-DEC-028).
- The refusal of a join that fails the joinable conditions names no scope
  column to the client (REPOSITORY-SEC-048).

### Confirmation

The eleven entries above, accepted in this record. Their covering tests are
listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-17. Superseded for
REPOSITORY-SEC-039 only by REPOSITORY-DEC-042.
