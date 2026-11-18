---
id: REPOSITORY-DEC-001
status: accepted
date: 2026-11-09
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-014
  - REPOSITORY-SEC-016
  - REPOSITORY-SEC-028
  - REPOSITORY-SEC-034
---

# An unresolved authority decision refuses; no `yield` setting

## Context and Problem Statement

The source states the constraint that matters most for the authority: a
missing or unresolved decision must refuse, never default to allow.

## Decision Drivers

- Fail closed: no default may turn a missing decision into an allow.

## Considered Options

- Always refuse an unresolved decision.
- A `yield` setting.

## Decision Outcome

Chosen option: "Always refuse an unresolved decision". There is no `yield`
setting. An action with no decision, or with an unresolved one, is refused
with an exception whose message names the action and entity; the actor and
gate are in its context (SHARED-DEC-011). No default
rule set ships, and an empty one refuses everything it is asked about.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-014, SEC-016, SEC-028 and SEC-034, accepted in this record.
Their covering tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Sources (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:34-35` and
`.claude/backup/object-authority-matrix-handoff.md:37-38, 71-73`. Mined as
OAM-05 and OAMH-02.

The source speaks of the rows of an authority matrix; the home-built matrix
was replaced by `CaslAuthority` (REPOSITORY-DEC-003). The later form of an
unresolved deny is `pending` (SHARED-DEC-014).
