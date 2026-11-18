---
id: REPOSITORY-DEC-006
status: accepted
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-023
---

# Column checks see the caller's columns

## Context and Problem Statement

A column check can decide "what the caller asked" (after hooks, before row
scope) or "what runs", which includes the columns row scope stamps, such as
`tenantId`.

## Decision Drivers

Not recorded in the source.

## Considered Options

- Check what the caller asked: after hooks, before row scope stamps.
- Check what runs, including row-scope-stamped columns.

## Decision Outcome

Chosen option: "Check what the caller asked". Column checks run after hooks
and before row scope stamps its own columns.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-023, accepted in this record. Its covering tests are listed
in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Check what runs, including row-scope-stamped columns

- Bad, because the actor would then need rights on the stamped columns.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:175-179, 260`. Mined as
OAM-14.
