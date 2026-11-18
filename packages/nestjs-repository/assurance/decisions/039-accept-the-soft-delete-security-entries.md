---
id: REPOSITORY-DEC-039
status: accepted
date: 2026-11-18
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-005
  - REPOSITORY-SEC-015
---

# Accept the soft-delete security entries

## Context and Problem Statement

REPOSITORY-DEC-032 and REPOSITORY-DEC-034 left REPOSITORY-SEC-005 and
REPOSITORY-SEC-015 candidates, to be accepted with the change that alters
them: checking, on `update` and `replace`, whether the stored row is soft
deleted.

## Decision Drivers

- `restore()` is the only way back for a soft-deleted row.
- An actor allowed to update a row needs no other action to write a live
  one, whatever delete date its data carries.

## Considered Options

- Option A: `update` and `replace` also check the stored row, as `upsert`
  already did.
- Option B: Option A, and a write setting the delete date to `null` is also
  decided as `restore`.

## Decision Outcome

Chosen option: "Option A". `update`, `replace` and `upsert` refuse a stored
soft-deleted row with `SOFT_DELETED_IMMUTABLE`, a write setting the delete
date to `null` included, so no write un-deletes a row. A write setting the
delete date to a non-null value is still decided as soft delete.

### Consequences

- `update` and `replace` read the stored row by key on an entity with a
  delete date column, atomic with the write only as the caller's transaction
  makes it.
- A write carrying a `null` delete date asks for no action beyond its own.

### Confirmation

REPOSITORY-SEC-005 and REPOSITORY-SEC-015, accepted in this record. Their
covering tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

- Option A closes the way back through a write with one stored read.
- Option B adds nothing once Option A holds, and would ask `restore` of any
  write carrying a `null` delete date, such as replacing a live row or a
  create.

## More Information

Built in commit `43269009`. Decided by Marshall Sorenson on 2026-11-18.
Superseded for REPOSITORY-SEC-015 only by REPOSITORY-DEC-044.
