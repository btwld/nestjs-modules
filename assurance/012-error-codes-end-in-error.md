---
id: SHARED-DEC-012
status: proposed
date: 2026-11-14
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
---

# errorCodes end in `_ERROR`

## Context and Problem Statement

A naming convention for every `errorCode`.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: every `errorCode` ends in `_ERROR`. The codes added on the
access-control branch were renamed at the time; the rest wait for a rename.

### Consequences

- **The convention doesn't hold yet.** 51 errorCodes don't end in `_ERROR`,
  counted by the 14 `exception-fault` specs. Renaming them is a TODOs.md
  item ("errorCodes without the `_ERROR` suffix"), marked wire-visible.

### Confirmation

None yet: no manifest has entries.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Sources (local, untracked):
`.claude/backup/branch-followup-review.md:97, 108-109` and
`.claude/backup/plans/branch-followup-handoff.md:145`; commit `14626ff8`.
Mined as BFR-06. The review estimated the remaining codes at about 50 and
about 55; the specs counted 51.
