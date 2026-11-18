---
id: REPOSITORY-DEC-018
status: accepted
date: 2026-11-14
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-022
  - REPOSITORY-FEAT-031
---

# A `within` read option narrows the default selection

## Context and Problem Statement

A review finding (HIGH): generated CRUD List sent every column as `select`,
so a column-limited actor got a 403 on every list.

## Decision Drivers

Not recorded in the source.

## Considered Options

- Option A: not recorded in the source.
- Option B: a repository read option, `within`.

## Decision Outcome

Chosen option: "Option B". When a read names no `select`, `within` limits
the default selection: the repository selects the columns `within` names
that the actor may read, and drops the rest without refusing. It refuses
only a `within` that can't be narrowed:

- a name that is not a column of the entity (400);
- a `within` that leaves nothing to read: a 403 when none of its columns is
  readable, or a usage error when it names no column at all.

CRUD List passes `?select=` as `select` and its route columns as `within`.

### Consequences

- A generated List passes its route's columns to the repository as
  `within`, not `select`, so a `beforeFind` or `beforeFindAndCount` hook that
  narrowed `select` on a List narrows `within` instead (the `cd2110d2`
  commit's BREAKING CHANGE footer).

### Confirmation

REPOSITORY-SEC-022 and REPOSITORY-FEAT-031, accepted in this record. Their
covering tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/branch-followup-review.md:45-48`; commit `cd2110d2`. Mined as
BFR-01. The source records a security review of the fix with no CRITICAL,
HIGH or MEDIUM findings.
