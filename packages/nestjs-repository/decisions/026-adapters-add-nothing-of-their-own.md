---
id: REPOSITORY-DEC-026
status: proposed
date: 2026-11-16
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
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

None yet: REPOSITORY-FEAT-007 states it and has no covering test.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/CLAUDE.md:89` (rule 3).
