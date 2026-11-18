---
id: REPOSITORY-DEC-036
status: accepted
date: 2026-11-17
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-050
  - REPOSITORY-SEC-051
  - REPOSITORY-SEC-055
  - REPOSITORY-SEC-057
  - REPOSITORY-SEC-059
  - REPOSITORY-SEC-060
  - REPOSITORY-SEC-061
  - REPOSITORY-SEC-062
  - REPOSITORY-SEC-063
  - REPOSITORY-SEC-065
  - REPOSITORY-SEC-066
---

# Accept the cascade, activity, hook and write-policy security entries

## Context and Problem Statement

The repository's security entries were written as candidates, each stating
only what the code enforces. They are accepted by area. This record covers
cascades, activity records, hooks and write policy.

## Decision Drivers

- An entry decided by a more specific record is accepted there.

## Considered Options

- Accept the area's entries in one record.
- Accept each entry in its own record.

## Decision Outcome

Chosen option: "Accept the area's entries in one record":
REPOSITORY-SEC-050, SEC-051, SEC-055, SEC-057, SEC-059 to SEC-063, SEC-065
and SEC-066.

### Consequences

- The area's other entries are accepted in the records that decide them:
  REPOSITORY-DEC-012 (SEC-052), DEC-017 (SEC-053), DEC-020 (SEC-054,
  SEC-056) and DEC-029 (SEC-058, SEC-064).

### Confirmation

The eleven entries above, accepted in this record. Their covering tests are
listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-17. Superseded for
REPOSITORY-SEC-066 only by REPOSITORY-DEC-041.
