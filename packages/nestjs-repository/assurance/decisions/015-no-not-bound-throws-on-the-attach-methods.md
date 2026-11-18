---
id: REPOSITORY-DEC-015
status: accepted
date: 2026-11-13
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-013
  - REPOSITORY-SEC-070
---

# No "not bound" throws on the attach methods

## Context and Problem Statement

`setAuthority` and `setRowScopeResolver` threw when the entry wasn't bound
as governed or scoped. Only the package calls them, and only for governed or
scoped entries.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: drop the "not bound as governed/scoped" throw from both
methods, and keep the write-once "already attached" throw.
`setRowScopeResolver` used that check to narrow `binding.rowScope` for the
resolver's name in its column failures, so the narrowing gets a type-safe
replacement rather than keeping the throw for it.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-013 and SEC-070, accepted in this record. Their covering tests
are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/backup/branch-review-guide.md:203-208`.
Mined as BRG-02.
