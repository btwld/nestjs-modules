---
id: REPOSITORY-DEC-043
status: accepted
date: 2026-11-18
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-039
---

# A soft delete's no-op is decided from the stored row

## Context and Problem Statement

`softDelete` of a row already soft-deleted writes nothing. Whether the row
was deleted was read from the caller's copy, so a copy read while the row
was deleted, of a row restored since, made the call a quiet success and
left the row live. `restore`'s no-op is decided from the stored row
(REPOSITORY-DEC-042).

## Decision Drivers

- A no-op answer reflects the stored row, not the caller's copy.
- A no-op is never a way around a refusal.
- `softDelete` and `restore` decide their no-ops the same way.

## Considered Options

- Decide the no-op from the stored row, read by key with soft-deleted rows
  included, as `restore` does.
- Keep deciding from the caller's copy, and state it.

## Decision Outcome

Chosen option: "Decide the no-op from the stored row". After the authority's
decision, the column check, the cascade's decision at entry and the version
guard, the repository reads the row by key with soft-deleted rows included,
as its own call. When that row is soft-deleted, the row-scope resolver is
consulted and nothing is written; a soft delete stating a version the
stored row has moved past then conflicts with `OPTIMISTIC_LOCK_CONFLICT`.
Otherwise the soft delete runs, whatever the caller's copy says.

### Consequences

- A copy read while the row was deleted soft deletes it again after a
  restore; a copy read while it was live no-ops once it is deleted.
- A soft delete costs one read by key more.
- A row passed without its delete date is still refused as a usage error.
- An actor, or a row the resolver, refuses is refused the same whether the
  stored row is deleted or not.

### Confirmation

REPOSITORY-SEC-039, accepted in this record. Its covers include the
stored-row cases in `repository-adapter-soft-delete.spec.ts` and the
same-refusal covers in `row-scope-binding.spec.ts`; the actor's refusal is
covered under REPOSITORY-SEC-015 in `authority-binding.spec.ts`. All are
listed in `assurance/manifest.lock.md`.

## More Information

Supersedes REPOSITORY-DEC-042 for REPOSITORY-SEC-039 only. Found while
deciding the restore no-op; decided by Marshall Sorenson on 2026-11-18.
