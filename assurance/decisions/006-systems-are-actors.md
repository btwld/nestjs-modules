---
id: SHARED-DEC-006
status: accepted
date: 2026-11-09
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-016
  - REPOSITORY-SEC-017
  - REPOSITORY-SEC-037
---

# Systems are actors

## Context and Problem Statement

How a call made by an integration acting for an external system is decided.

## Decision Drivers

Not recorded in the source.

## Considered Options

- Decide the call as the roles its service account holds.
- Decide the call as the external system.

## Decision Outcome

Chosen option: "Decide the call as the external system". An integration
consumer acting for an external system is decided as that system, not as
whatever role its service account holds; the actor comes from the context.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-016, REPOSITORY-SEC-017 and REPOSITORY-SEC-037, accepted, with
their covering tests in `packages/nestjs-repository/assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/backup/object-authority-matrix-handoff.md:75-76`.
The handoff is undated; the date is its file's last
modification. It is built as nestjs-core's `Actor`
(`{ kind: 'system', name }`).

Accepted by Marshall Sorenson on 2026-11-23.
