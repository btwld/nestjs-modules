---
id: REPOSITORY-DEC-017
status: accepted
date: 2026-11-13
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-053
---

# Related rows' columns are decided before the parent write

## Context and Problem Statement

A review finding (MEDIUM) on how the columns of related rows in a cascading
write are decided.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: `RepositoryAdapter.authorizeCascade` checks each related
row's columns, and its own related rows, before the parent is written.

- A new to-many row (no primary key) is held to create alone; any other row
  to create and update.
- On replace or upsert, every column is checked against update.
- Only own columns are checked up front; anything else is left to the write,
  after its hooks.

### Consequences

Accepted LOW findings:

- merge checks a possibly-stored child against create and update;
- own columns are checked before hooks (each write re-checks).

### Confirmation

REPOSITORY-SEC-053, accepted in this record, states both halves: own
columns are checked before the parent is written, and a column a related
row's hook adds is checked at that row's own write, after the parent is
written. Its covering tests, in `authority-relations.spec.ts` ("the columns
of related rows"), assert each half, including that the parent is stored
when the related write refuses; they are listed in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/backup/branch-review-guide.md:222-232`.
Extends REPOSITORY-DEC-012.
