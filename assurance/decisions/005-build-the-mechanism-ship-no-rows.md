---
id: SHARED-DEC-005
status: accepted
date: 2026-11-09
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-FEAT-028
---

# Build the mechanism, ship no rows

## Context and Problem Statement

The authority rows themselves (who may create, update, approve, correct,
reconcile, void or delete each object) were not yet decided, while the
object catalogue and authority mechanism were considered safe to build.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: build the mechanism; ship no rows. The modules ship the
enforcement mechanism and no rows, presets or defaults. The rows are out of
scope.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-FEAT-028, accepted, with its covering tests in
`packages/nestjs-repository/assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-handoff.md:8-13, 106-110`. The
handoff is undated; the date is its file's last modification.

Accepted by Marshall Sorenson on 2026-11-23.
