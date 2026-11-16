---
id: REPOSITORY-DEC-013
status: proposed
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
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

None yet: the repository manifest has no entries.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:334-335`. Mined as OAM-21.
The source predates the adapter rename and says "driver".
