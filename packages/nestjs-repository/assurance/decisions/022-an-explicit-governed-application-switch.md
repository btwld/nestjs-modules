---
id: REPOSITORY-DEC-022
status: accepted
date: 2026-11-15
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-012
  - REPOSITORY-FEAT-036
---

# An explicit "governed application" switch

## Context and Problem Statement

Whether an application is governed should be declared, not inferred.

## Decision Drivers

Not recorded in the source.

## Considered Options

- Infer it from one governed entity.
- An explicit app-level switch.
- Flip the switch's default to on.
- Force it on when an authority is registered.

## Decision Outcome

Chosen option: "An explicit app-level switch":
`RepositoryModule.forRoot({ authority: { required: true } })`
(`RepositoryAuthorityOptionsInterface`), replacing
`requireAuthorityDeclaration`. When it is on, every entity declares
`governed`, or `open` with a reason, or startup fails. It stays off by
default "for now"; its docs tell a governed app to turn it on, and the
governed examples and the attack app do.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-012 and REPOSITORY-FEAT-036, accepted in this record. Their
covering tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source. Flipping the default and forcing the switch on
are recorded as not to be re-proposed.

## More Information

Built in commit `79774d97`; the default is off in
`src/interfaces/repository-authority-options.interface.ts:6-12`. Sources
(local, untracked): `.claude/backup/plans/branch-followup-handoff.md:208-210,
226-228`, and a local note, `access-control-overhaul.md:105`, for "for now".
