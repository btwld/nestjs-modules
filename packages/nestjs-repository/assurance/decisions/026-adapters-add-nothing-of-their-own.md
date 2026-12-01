---
id: REPOSITORY-DEC-026
status: accepted
date: 2026-11-16
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-FEAT-001
  - REPOSITORY-FEAT-007
  - REPOSITORY-SEC-077
  - REPOSITORY-SEC-078
  - REPOSITORY-SEC-079
---

# Adapters add nothing of their own

## Context and Problem Statement

What an adapter may do beyond reporting its entity's metadata and running
the query the repository checked.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: an adapter reports metadata and translates the checked query
faithfully. It adds nothing on its own: no eager loading unless the entity
opts in, no implicit joins, no counts behind field names. It refuses what it
cannot translate. Behaviour an implementer declares on an entity through the
underlying library runs outside the repository's guarantees, at the
implementer's risk, and each adapter's README documents it as such.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-FEAT-001, accepted in this record; its covering tests are listed
in `assurance/manifest.lock.md`. REPOSITORY-FEAT-007 and SEC-077 to SEC-079
state the adapter contract and have no covering test (REPOSITORY-DEC-027).

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/CLAUDE.md:89` (rule 3).
REPOSITORY-SEC-078's wording is superseded by REPOSITORY-DEC-046
(2026-12-01).
