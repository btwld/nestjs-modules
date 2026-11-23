---
id: SHARED-DEC-003
status: accepted
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-011
  - REPOSITORY-SEC-014
  - REPOSITORY-SEC-017
  - REPOSITORY-SEC-018
  - CRUD-SEC-023
---

# Object authority is owned by the repository

## Context and Problem Statement

Where object authority (who may do what to which object) lives.

## Decision Drivers

Not recorded in the source.

## Considered Options

- An in-module authority inside access control.
- Object authority owned by the repository.

## Decision Outcome

Chosen option: "Object authority owned by the repository", as the ceiling for
data, for every caller (HTTP, queues, jobs, other modules). Access control's
planned in-module version is dropped. Access control's guard consults the
authority through a core authority port; when an authority exists, grants
and grids only narrow. Without one, grants decide.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-011, REPOSITORY-SEC-014, REPOSITORY-SEC-017, REPOSITORY-SEC-018
and CRUD-SEC-023, accepted, with their covering tests in each package's
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:19-25, 38-42`. The source
speaks of "the matrix"; the home-built matrix was replaced by
`CaslAuthority` (REPOSITORY-DEC-003).

Accepted by Marshall Sorenson on 2026-11-23.
