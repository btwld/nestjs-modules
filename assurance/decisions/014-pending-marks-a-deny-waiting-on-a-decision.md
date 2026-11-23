---
id: SHARED-DEC-014
status: accepted
date: 2026-11-15
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-028
  - REPOSITORY-SEC-035
---

# `pending: '<gate>'` marks a deny waiting on a decision

## Context and Problem Statement

How a rule marks a deny that is waiting on a decision, as distinct from a
final deny.

## Decision Drivers

- Audit-friendliness.

## Considered Options

- A deny's `reason` as the gate (the previous behaviour).
- A distinct field on the rule, `pending: '<gate>'`.

## Decision Outcome

Chosen option: "A distinct field on the rule, `pending: '<gate>'`", chosen
as the most audit-friendly.

- A pending deny (`inverted: true`) always refuses. Its gate is reported on
  whole-entity and column refusals alike, and pending rules can be listed.
- `reason` now explains a final deny.
- `pending` on a non-deny is refused by `authorityRuleProblems`.
- A gate is reported only when every refusing deny is pending and an allow
  covers what was refused.
- `AuthorityAllowInterface` gains `gates` by column;
  `AuthorityRefusedException`'s context gains `gates`.

### Consequences

- Breaking: stored rules that used `reason` as a gate silently become final.
  Decisions are unchanged.

### Confirmation

REPOSITORY-SEC-028 and REPOSITORY-SEC-035, accepted, with their covering tests
in `packages/nestjs-repository/assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/plans/branch-followup-handoff.md:189-194, 233-236`; commit
`b951edec`.

Accepted by Marshall Sorenson on 2026-11-23.
