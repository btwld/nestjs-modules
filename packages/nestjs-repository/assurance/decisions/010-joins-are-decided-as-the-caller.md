---
id: REPOSITORY-DEC-010
status: accepted
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-027
---

# Joins are decided as the caller

## Context and Problem Statement

How a read that joins into governed rows is decided.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: joins are decided with the caller's ctx, even on an
ungoverned root, and on count too.

- The binding gains `relationsIntoGoverned` (target and junction, by URN).
  The public `authorizeReach(actions, ctx)` decides a reach through another
  entity.
- The junction is decided.
- An unreadable joined column in a filter or sort is a 403
  (`relation.field`).
- Joined rows are trimmed to readable columns after the adapter
  (`toReadableJoins`), since a join can't name columns.
- Federated relations are skipped: their own repository decides.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-027, accepted in this record. Its covering tests are listed
in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:309-317`. Mined as OAM-18.
The source predates the adapter rename and says "driver".
