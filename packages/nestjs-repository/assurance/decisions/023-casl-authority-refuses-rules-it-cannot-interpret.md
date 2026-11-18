---
id: REPOSITORY-DEC-023
status: accepted
date: 2026-11-15
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-036
---

# `CaslAuthority` refuses rules it can't interpret

## Context and Problem Statement

What `CaslAuthority` does with a rule naming something it doesn't know.

## Decision Drivers

Not recorded in the source.

## Considered Options

- Ignore a column the subject lacks (the previous behaviour).
- Refuse at call time.

## Decision Outcome

Chosen option: "Refuse at call time". `CaslAuthority` refuses
(`CaslAuthorityRulesInvalidException`, 500, usage, on every call on the ctx)
a rule naming:

- a subject it neither governs nor declares;
- a verb outside the six and its declared `actions`;
- a field that isn't a column of every governed entity the rule names, so a
  rule over entities with different columns must be split.

Custom verbs and non-entity subjects are declared:
`new CaslAuthority(rules, { subjects, actions })`. `AuthorityInterface` gains
an optional `govern(subject, columns)`, and `authorityRuleProblems` an
optional `names` argument. One `CaslAuthority` is provided per app, as a
singleton.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-036, accepted in this record. Its covering tests are listed
in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/plans/branch-followup-handoff.md:195-202, 229-232`. Mined as
BFH-05.
