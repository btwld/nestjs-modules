---
id: REPOSITORY-DEC-021
status: accepted
date: 2026-11-14
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-025
---

# A write whose row lacks a column it reads, which the actor can't read, is a 403

## Context and Problem Statement

`update`, `replace` and `softDelete` (and `delete` and `restore` with
`expectedVersion`) read the version or delete date from the row they are
given. A row lacking it, from an actor who may not read that column, was a
500.

## Decision Drivers

Not recorded in the source.

## Considered Options

- Refuse a write whose row lacks whatever the row would hold.
- Refuse a write whose row lacks the version or delete date it reads, when
  the actor may not read that column.

## Decision Outcome

Chosen option: "Refuse a write whose row lacks the version or delete date it
reads, when the actor may not read that column": a 403 at entry
(`assertReadsHeld`).

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-025, accepted in this record. Its covering tests are listed
in `assurance/manifest.lock.md`. The source names the tests in
`authority-columns.spec.ts`, "the columns a write reads from the row it is
given", and an e2e PATCH by a role hiding `deletedAt` → 403.

## Pros and Cons of the Options

### Refuse a write whose row lacks whatever the row would hold

- Bad, because it broke write-only updates and cascades (14 tests).

## More Information

Source (local, untracked):
`.claude/backup/plans/branch-followup-handoff.md:117-122, 182-183`; commit
`9cfa65db`. Mined as BFH-02. The user chose a 403 on 2026-11-14.
