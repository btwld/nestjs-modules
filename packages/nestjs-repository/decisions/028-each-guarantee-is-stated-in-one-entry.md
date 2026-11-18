---
id: REPOSITORY-DEC-028
status: accepted
date: 2026-11-17
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-009
  - REPOSITORY-SEC-013
  - REPOSITORY-SEC-042
  - REPOSITORY-OVR-003
  - REPOSITORY-FEAT-001
---

# Each guarantee is stated in one entry

## Context and Problem Statement

Four places in the repository manifest stated one guarantee in two
entries. A guarantee stated twice can drift apart, and its covers split
between the two.

## Decision Drivers

- Each guarantee has one statement and one set of covers.
- A feature and the security entry that enforces it are not duplicates.

## Considered Options

- Keep every entry as written.
- State each guarantee in one entry, and drop it from the other.

## Decision Outcome

Chosen option: "State each guarantee in one entry".

- REPOSITORY-SEC-042 (what a row scope resolver returns is checked) is
  retired. REPOSITORY-SEC-001, SEC-003, SEC-006, SEC-007 and SEC-008 each
  already state their check as applying after the row-scope resolver, and
  SEC-042's two covers already name SEC-003 and SEC-006.
- REPOSITORY-SEC-013 no longer states that a governed entity with no
  authority attached fails when the module initializes; REPOSITORY-SEC-073
  owns the init-time checks.
- REPOSITORY-OVR-003 no longer states that writes are not relaxed;
  REPOSITORY-SEC-046 states it.
- REPOSITORY-SEC-009 and REPOSITORY-FEAT-001 both stay. FEAT-001 is the
  promise not to load relations nobody joined, and SEC-009 is the refusal
  that enforces it, already in FEAT-001's `boundedBy`.

### Consequences

- The id REPOSITORY-SEC-042 stays listed under `retired` and is never
  reused.

### Confirmation

`pnpm test:manifest`: REPOSITORY-SEC-042 is retired in this record, and no
test covers it.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-17.
