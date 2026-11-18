---
id: REPOSITORY-DEC-019
status: accepted
date: 2026-11-14
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-FEAT-021
---

# Row scope `{ access: 'public' }` becomes `'open'`

## Context and Problem Statement

Part of a round of vocabulary decisions across access control and the
repository.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: row scope's `{ access: 'public' }` becomes `'open'`, like
authority's. `@PublicRoute()` keeps its name.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-FEAT-021, accepted in this record. Its covering tests are listed
in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/backup/branch-followup-review.md:99`;
built in commit `267a0b95`. Mined as BFR-05. The source records that the
step carried no BREAKING CHANGE footers, by the user's decision.
