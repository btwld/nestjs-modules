---
id: REPOSITORY-DEC-020
status: accepted
date: 2026-11-14
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-054
  - REPOSITORY-SEC-056
---

# Cascade removals are decided at each operation's entry

## Context and Problem Statement

Part of a round of consistency decisions: always decide cascade removals.

## Decision Drivers

- No 404-vs-403 oracle.

## Considered Options

- Decide the cascade after the row-scope pre-check and `assertAllStored`.
- Decide the cascade at each operation's entry.

## Decision Outcome

Chosen option: "Decide the cascade at each operation's entry"
(`authorizeCascadeRemoval`), recursively (`authorizeRemovalReach`, with a
`Set<object>` of the entities already decided). Cascade cycles are refused
at startup. The first version held one level deep only and was then made
recursive.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-054 and SEC-056, accepted in this record. Their covering
tests, including a batch with a never-stored row and a three-level refusal
with nothing stored between, are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Decide the cascade after the row-scope pre-check and `assertAllStored`

- Bad, because it is a 404-vs-403 oracle (security review, MEDIUM).

## More Information

Source (local, untracked):
`.claude/backup/branch-followup-review.md:201-212`. Mined as part of BFR-10;
the round's other decisions belong to crud and authentication.
