---
id: REPOSITORY-DEC-025
status: accepted
date: 2026-11-16
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-FEAT-002
  - REPOSITORY-FEAT-026
---

# The repository opens no transaction of its own

## Context and Problem Statement

Who owns atomicity when a repository call writes more than one row, or a
cascade or activity record writes through another repository.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: the repository never opens or requires a transaction, and
never creates a transaction context. A call joins the transaction the
caller's scope holds; atomicity is the implementer's.

### Consequences

Not recorded in the source.

### Confirmation

None yet: REPOSITORY-FEAT-002 states it and has no covering test, and
REPOSITORY-FEAT-026 is a candidate until a call joining a transaction is
covered.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/CLAUDE.md:87` (rule 1, last sentence).
REPOSITORY-FEAT-002's wording is superseded by REPOSITORY-DEC-046
(2026-12-01).
