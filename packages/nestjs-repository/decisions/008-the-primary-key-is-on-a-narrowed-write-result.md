---
id: REPOSITORY-DEC-008
status: proposed
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
---

# The primary key is always on a narrowed write result

## Context and Problem Statement

Write results narrow to readable columns (REPOSITORY-DEC-007). The question
was whether the primary key may be narrowed away.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: the primary key is always returned on a narrowed write
result. Reads follow the authority, because a primary key can be a natural
key.

### Consequences

Not recorded in the source.

### Confirmation

None yet: the repository manifest has no entries.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:267`. Mined as OAM-16.
