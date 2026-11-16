---
id: REPOSITORY-DEC-016
status: proposed
date: 2026-11-13
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
---

# Internal-call marks are tied to one repository

## Context and Problem Statement

A review finding (MEDIUM) on the internal-call and linked marks.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: the internal-call and linked marks map each options object to
the one repository it was made for (a `WeakMap` from options to adapter). A
hook that forwards the options object it was handed to another repository is
decided there.

### Consequences

Not recorded in the source.

### Confirmation

None yet: the repository manifest has no entries. The source names the test
file `authority-internal-calls.spec.ts`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/backup/branch-review-guide.md:218-221`.
Mined as BRG-04. Refines REPOSITORY-DEC-005.
