---
id: REPOSITORY-DEC-044
status: accepted
date: 2026-11-18
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-015
  - REPOSITORY-SEC-080
---

# Only softDelete sets the delete date

## Context and Problem Statement

A write other than `softDelete` could set the delete date to a value. It
was decided as soft delete too (REPOSITORY-DEC-039), but then ran as the
write it was: an `update` setting it merged the cascade as an update, ran
the row-scope resolver as an update and was recorded as an update, so the
row ended soft-deleted with its related rows live. Which columns the soft
delete decision allowed was not applied to the write either.

## Decision Drivers

- Soft delete and restore are their own actions, with their own cascade,
  row-scope operation and activity record.
- `restore` is already the only way back for a soft-deleted row
  (REPOSITORY-SEC-005); `softDelete` should be the only way in.

## Considered Options

- Refuse a delete date with a value in the data of every write other than
  `softDelete`.
- Route such a write through the soft-delete path.
- Keep deciding it as soft delete, and state the difference.

## Decision Outcome

Chosen option: "Refuse a delete date with a value in the data of every
write other than `softDelete`". The data of `create`, `createMany`,
`update`, `replace` and `upsert`, after hooks, and the row-scope resolver's
value, are refused with `DELETE_DATE_WRITE_REFUSED_ERROR` (400) when they
set the delete date to anything but `null`, before the adapter; a cascade's
related rows are refused the same way before the parent is written. `null`
stays allowed, and `restore` still sets it.

### Consequences

- No write is decided as soft delete but `softDelete`, so REPOSITORY-SEC-015
  no longer names a second action for a write.
- Which columns a soft delete decision allows no longer bears on another
  write: the case is refused before it arises.
- Breaking: a write that set the delete date, such as a seed or import
  creating a soft-deleted row, now fails; create the row, then soft delete
  it.

### Confirmation

REPOSITORY-SEC-080, accepted in this record; its covers are in
`delete-date-write.spec.ts`. REPOSITORY-SEC-015, accepted in this record,
restated. Both are listed in `assurance/manifest.lock.md`.

## More Information

Supersedes REPOSITORY-DEC-039 for REPOSITORY-SEC-015 only. Raised as a
reopen request in a review of the module, with a second one on the columns
a soft delete decision allows, which it closes; decided by Marshall Sorenson
on 2026-11-18.
