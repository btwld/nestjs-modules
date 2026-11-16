---
id: SHARED-DEC-007
status: proposed
date: 2026-11-13
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
---

# Soft delete and restore are their own actions

## Context and Problem Statement

Which action `softDelete` and `restore` ask the authority.

## Decision Drivers

- "They should be separate actions" (the user).

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: core's `ActionEnum` gains `SOFT_DELETE = 'softDelete'` and
`RESTORE = 'restore'`, named after the repository methods; `softDelete` asks
`softDelete`, and `restore` asks `restore`. It is followed through the
cascade's soft delete and restore of children, upsert, the `CaslAuthority`
docs and examples, the repository README's verb table, access control's CRUD
routes for soft delete and restore, and CRUD's `ActionEnum` consumers.

### Consequences

- CRUD's `operationToAction` keeps restore → update and softDelete → delete,
  by choice: it is CRUD's hook-matching category, and CRUD already has
  `Operation.SoftDelete` and `Operation.Restore`.

### Confirmation

None yet: no manifest has entries.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/branch-review-guide.md:182-185, 209-217`. Mined as BRG-03.
