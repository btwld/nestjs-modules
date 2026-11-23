---
id: SHARED-DEC-007
status: accepted
date: 2026-11-13
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-015
  - CRUD-SEC-024
---

# Soft delete and restore are their own actions

## Context and Problem Statement

Which action `softDelete` and `restore` ask the authority.

## Decision Drivers

- "They should be separate actions" (Marshall Sorenson).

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

REPOSITORY-SEC-015 and CRUD-SEC-024, accepted, with their covering tests in each
package's `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/branch-review-guide.md:182-185, 209-217`.

Accepted by Marshall Sorenson on 2026-11-23.
