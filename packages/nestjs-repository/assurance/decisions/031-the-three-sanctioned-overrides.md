---
id: REPOSITORY-DEC-031
status: accepted
date: 2026-11-17
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-OVR-001
  - REPOSITORY-OVR-002
  - REPOSITORY-OVR-003
---

# The three sanctioned overrides

## Context and Problem Statement

Three options relax a security entry when an app switches them on. Each
needs to be recorded as an override, with what still bounds it.

## Decision Drivers

- A relaxation is named in one place, with the entry it relaxes and the
  option that switches it on.

## Considered Options

- Accept each option as an override, with its bounds.
- Remove the option.

## Decision Outcome

Chosen option: "Accept each option as an override, with its bounds".

- REPOSITORY-OVR-001: `allowEagerRelations` relaxes REPOSITORY-SEC-009. A
  result may also hold unjoined declared relations, each with only that
  relation's own columns. REPOSITORY-SEC-010 refuses it at startup for a
  relation into governed or row-scoped rows.
- REPOSITORY-OVR-002: `joinable` relaxes REPOSITORY-SEC-047, within the
  conditions REPOSITORY-SEC-048 states.
- REPOSITORY-OVR-003: `relax` relaxes REPOSITORY-SEC-043 on reads only.
  Writes still use every scope column (REPOSITORY-SEC-046).

### Consequences

- Governing eager relations, so they can reach governed or row-scoped rows,
  is a separate decision.

### Confirmation

REPOSITORY-OVR-001, OVR-002 and OVR-003, accepted in this record. Their
covering tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-17.
