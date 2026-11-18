---
id: REPOSITORY-DEC-042
status: accepted
date: 2026-11-18
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-039
  - REPOSITORY-SEC-058
---

# A restore of a row that is not deleted writes nothing

## Context and Problem Statement

`restore` always wrote: a row that was not deleted was restored anyway,
recorded as a restore in the activity store, and its cascade restored every
soft-deleted related row, including rows deleted on their own. An activity
record of a write that altered nothing contradicts REPOSITORY-SEC-058 ("one
record per stored row the write altered"). A `softDelete` of a row already
deleted was a no-op already.

## Decision Drivers

- An activity record describes a stored row a write altered
  (REPOSITORY-SEC-058).
- A no-op is never a way around a refusal: the caller is authorized and
  scoped as for a restore before the no-op answer is given.
- The answer can't rest on the caller's copy of the row: a copy read before
  the row was deleted still shows it live.

## Considered Options

- Make a restore of a row that is not deleted a no-op, decided from the
  stored row.
- The same no-op, decided from the caller's copy, as `softDelete` decides.
- Keep restoring, and state in REPOSITORY-SEC-058 that a restore is recorded
  whatever it changed.

## Decision Outcome

Chosen option: "Make a restore of a row that is not deleted a no-op, decided
from the stored row". After the authority's decision, the column check, the
cascade's decision at entry and the version guard, the repository reads the
row by key with soft-deleted rows included, as its own call. When that row is
not deleted, the row-scope resolver is consulted and nothing is written,
recorded or cascaded; a restore stating a version the stored row has moved
past then conflicts with `OPTIMISTIC_LOCK_CONFLICT`, as the write would
have, instead of succeeding. Otherwise the restore runs as before, and the
resolver is consulted once, after hooks.

### Consequences

- A refused actor, or a row the resolver refuses, is refused whether or not
  the row is deleted.
- A restore costs one read by key more.
- A restore of a parent that is not deleted restores no related row
  (REPOSITORY-FEAT-025).
- `softDelete` still decides "already deleted" from the caller's copy.

### Confirmation

REPOSITORY-SEC-058, accepted in this record, holds as stated; its covers
include "records nothing for a restore of a row that was never deleted" in
`activity.spec.ts`. REPOSITORY-SEC-039, accepted in this record, now names
the restore no-op beside the soft-delete one; its covers include "restore of
a row that is not deleted" in `row-scope-ordering.spec.ts`, and a cover in
`row-scope-binding.spec.ts` that a caller out of scope gets the same refusal
whether the row is deleted or not. The cascade half
is covered under REPOSITORY-FEAT-025. All are listed in
`assurance/manifest.lock.md`.

## More Information

Supersedes REPOSITORY-DEC-029 for REPOSITORY-SEC-058 only, and
REPOSITORY-DEC-035 for REPOSITORY-SEC-039 only. Raised as a
reopen request in a review of the module; decided by Marshall Sorenson on
2026-11-18. Superseded for REPOSITORY-SEC-039 only by REPOSITORY-DEC-043,
which decides `softDelete`'s no-op from the stored row too.
