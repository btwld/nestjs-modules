---
id: REPOSITORY-DEC-004
status: proposed
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
---

# Verbs are independent

## Context and Problem Statement

Whether a write needs the read verb as well as its own.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: a write needs only its own verb. Row scope stays a separate
feature.

### Consequences

- Row scope's pre-read is a public `findOne`, so on a scoped entity a
  write-only actor fails there, which is expected.

### Confirmation

None yet: the repository manifest has no entries.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:245-247`. Mined as OAM-12.
