---
id: SHARED-DEC-003
status: proposed
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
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

None yet: no manifest has entries.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:19-25, 38-42`. Mined as
OAM-07. The source speaks of "the matrix"; the home-built matrix was
replaced by `CaslAuthority` (REPOSITORY-DEC-003).
