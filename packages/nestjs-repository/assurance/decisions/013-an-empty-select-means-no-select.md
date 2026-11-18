---
id: REPOSITORY-DEC-013
status: accepted
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-021
  - REPOSITORY-FEAT-031
---

# An empty `select` means no `select`

## Context and Problem Statement

A review found (HIGH) that an empty `select` defeated narrowing, because
every adapter reads `[]` as all columns.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: `[]` is treated as no `select`, and narrowing to zero readable
columns refuses.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-021, accepted in REPOSITORY-DEC-007, and REPOSITORY-FEAT-031,
accepted in REPOSITORY-DEC-018. Their covering tests are listed in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:334-335`. Mined as OAM-21.
The source predates the adapter rename and says "driver".
