---
id: ACCESS-DEC-005
status: accepted
date: 2026-11-24
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-009
---

# A governed subject can't be excepted

## Context and Problem Statement

`authority.except` leaves resources to the actor's grants. What happens
when it names a subject the authority governs?

## Decision Drivers

Not recorded in the source.

## Considered Options

- Fail startup when `except` names a subject the authority governs.
- Check `except` against the authority's subjects beyond that.

## Decision Outcome

Chosen option: "Fail startup when `except` names a subject the authority
governs", with `AccessRulesInvalidException`. The authority decides such a
subject on every call regardless. `govern` and `governs` keep their names.
An authority with `govern` but no `governs` is not refused, since the
repository still decides the data.

### Consequences

- A governed subject in `except` fails startup (ACCESS-SEC-009).

### Confirmation

ACCESS-SEC-009, accepted in this record. Its covering tests are listed in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### A further check

- Bad, because it guards against configurations beyond what the module
  can judge.

## More Information

Source (local, untracked):
`.claude/backup/plans/branch-followup-handoff.md:21-22, 211-214`; commit
`1f750d03`.

Decided by Marshall Sorenson on 2026-11-15. Accepted on 2026-11-24 with the
authority entries.
