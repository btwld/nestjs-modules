---
id: SHARED-DEC-012
status: accepted
date: 2026-11-14
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-FEAT-037
---

# errorCodes end in `_ERROR`

## Context and Problem Statement

A naming convention for every `errorCode`.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: every `errorCode` ends in `_ERROR`. It binds every new code now,
and the existing codes at their rename. The codes added on the access-control
branch were renamed at the time.

### Consequences

- The existing codes without the suffix are renamed in one sweep, as
  REPOSITORY-FEAT-037 (stable errorCodes) is built. The rename is
  wire-visible.
- The sweep restates every accepted manifest entry that names an old code,
  through the reopen path in `assurance/README.md`.

### Confirmation

REPOSITORY-FEAT-037, a candidate until the rename.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Sources (local, untracked):
`.claude/backup/branch-followup-review.md:97, 108-109` and
`.claude/backup/plans/branch-followup-handoff.md:145`; commit `14626ff8`.
The review estimated the remaining codes at about 50 and
about 55; the specs counted 51.

Accepted by Marshall Sorenson on 2026-11-23. The source's count of codes still
to rename is left out: it changes as codes are added and renamed.
