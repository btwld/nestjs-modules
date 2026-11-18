---
id: REPOSITORY-DEC-034
status: accepted
date: 2026-11-17
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-011
  - REPOSITORY-SEC-017
  - REPOSITORY-SEC-035
  - REPOSITORY-SEC-037
---

# Accept the authority security entries

## Context and Problem Statement

The repository's security entries were written as candidates, each stating
only what the code enforces. They are accepted by area. This record covers
object authority and `CaslAuthority`.

## Decision Drivers

- An entry decided by a more specific record is accepted there.
- An entry whose statement a planned change will alter stays a candidate,
  and is accepted with that change.

## Considered Options

- Accept the area's entries in one record.
- Accept each entry in its own record.

## Decision Outcome

Chosen option: "Accept the area's entries in one record":
REPOSITORY-SEC-011, SEC-017, SEC-035 and SEC-037.

### Consequences

- The area's other entries are accepted in the records that decide them:
  REPOSITORY-DEC-001 (SEC-014, 016, 028, 034), DEC-005 (SEC-029, 030, 031),
  DEC-006 (SEC-023), DEC-007 (SEC-020, 021), DEC-008 (SEC-026), DEC-009
  (SEC-024), DEC-010 (SEC-027), DEC-012 (SEC-032), DEC-014 (SEC-018),
  DEC-015 (SEC-013), DEC-018 (SEC-022), DEC-021 (SEC-025), DEC-022
  (SEC-012), DEC-023 (SEC-036) and DEC-024 (SEC-019).
- REPOSITORY-SEC-033 is accepted in REPOSITORY-DEC-016.
- REPOSITORY-SEC-015 stays a candidate for now.

### Confirmation

REPOSITORY-SEC-011, SEC-017, SEC-035 and SEC-037, accepted in this record.
Their covering tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-17.
