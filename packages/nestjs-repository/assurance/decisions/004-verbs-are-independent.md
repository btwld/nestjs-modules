---
id: REPOSITORY-DEC-004
status: accepted
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-015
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

- Row scope's pre-read is a call the repository makes itself, which no
  authority decides (REPOSITORY-DEC-005), so on a scoped entity a write-only
  actor can still write its own rows.

### Confirmation

REPOSITORY-SEC-015, still a candidate.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:245-247`. Mined as OAM-12.
