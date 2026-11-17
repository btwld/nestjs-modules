---
id: REPOSITORY-DEC-002
status: rejected
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-FEAT-032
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

Rejected on 2026-11-17: the authority decides reading soft-deleted rows as
its own action (REPOSITORY-DEC-030). The option this record calls
`includeDeleted` is `withDeleted`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:45-46`. Mined as OAM-09.
