---
id: REPOSITORY-DEC-002
status: proposed
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
---

# Soft-deleted rows are the implementer's concern

## Context and Problem Statement

Whether the authority should gate the `includeDeleted` read option.

## Decision Drivers

- No babysitting of implementer choices.

## Considered Options

- Gate `includeDeleted`.
- Leave `includeDeleted` ungated.

## Decision Outcome

Chosen option: "Leave `includeDeleted` ungated", because gating it would be
babysitting.

### Consequences

Not recorded in the source.

### Confirmation

None yet: the repository manifest has no entries.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:45-46`. Mined as OAM-09.
