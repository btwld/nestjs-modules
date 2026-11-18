---
id: REPOSITORY-DEC-011
status: accepted
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-010
---

# Eager relations into a governed entity are refused at boot

## Context and Problem Statement

Eager results: no query names them.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: an eager opt-in into a governed entity is refused at boot with
`AuthorityBootException`, as `relationsIntoScoped` is for row scope.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-010, accepted in this record. Its covering tests are listed
in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:198-199, 318`. Mined as
OAM-19.
