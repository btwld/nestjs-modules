---
id: REPOSITORY-DEC-014
status: accepted
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-018
---

# The authority request carries the entity's columns

## Context and Problem Statement

What the authority request tells an authority about the entity.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: `AuthorityRequestInterface.columns` holds the entity's own
column names, so an answer can allow every column but some. The decision
stays a single allow list.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-018, accepted in this record. Its covering tests are listed
in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:330-332`. Mined as OAM-22.
`AuthorityRequestInterface` is declared in nestjs-core; the repository fills
it.
