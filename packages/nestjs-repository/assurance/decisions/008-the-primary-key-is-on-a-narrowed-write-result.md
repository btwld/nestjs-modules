---
id: REPOSITORY-DEC-008
status: accepted
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-026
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

REPOSITORY-SEC-026, accepted in this record. Its covering tests are listed
in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:267`. Mined as OAM-16.
