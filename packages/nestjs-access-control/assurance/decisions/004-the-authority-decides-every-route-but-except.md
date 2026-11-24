---
id: ACCESS-DEC-004
status: accepted
date: 2026-11-24
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-010
  - ACCESS-OVR-001
---

# The authority decides every route but `except`

## Context and Problem Statement

Some resources exist only in the API. How does an implementer say which
resources the authority leaves to the actor's grants?

## Decision Drivers

Not recorded in the source.

## Considered Options

- `authority: { authority, except? }`: the authority decides every route
  except those on resources in `except`.
- A `subjects` list naming what the authority decides.

## Decision Outcome

Chosen option: "`authority: { authority, except? }`". The authority
decides every route except API-only resources in `except`, which grants
decide alone. The list is copied at construction.

### Consequences

- Good, because a misnamed or forgotten route is decided by the authority,
  which fails closed, never left to grants.
- `except` relaxes ACCESS-SEC-006 for the resources it names
  (ACCESS-OVR-001), bounded by ACCESS-SEC-008 and ACCESS-SEC-009.
- The list is copied when the service is constructed (ACCESS-SEC-010).

### Confirmation

ACCESS-SEC-010 and ACCESS-OVR-001, accepted in this record. Their covering
tests, and ACCESS-SEC-006's, are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### A `subjects` list

- Bad, because a misnamed or forgotten route would be left to grants.

## More Information

Source (local, untracked): `.claude/backup/branch-review-guide.md:265-269`.

Decided by Marshall Sorenson on 2026-11-13. The option was first named
`decider`. Accepted on 2026-11-24 with the authority entries, classifying
`except` as an override.
