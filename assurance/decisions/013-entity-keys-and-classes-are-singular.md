---
id: SHARED-DEC-013
status: proposed
date: 2026-11-14
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
---

# Entity keys and classes are singular

## Context and Problem Statement

A naming convention for entity keys and classes.

## Decision Drivers

- Marshall Sorenson's preference.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: entity keys and classes are singular. Examples and docs use
`invoice` and `order`, not `invoices` and `orders`.

### Consequences

- **Unresolved exception:** two names were left plural pending Marshall
  Sorenson's call, and the question is still open: `'user-rules'` (the per-user-grants
  resource, which isn't an entity) and `'user-credentials'` (in the
  nestjs-user README, matching the `UserCredentials` aggregate).

### Confirmation

None yet: no manifest has entries.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/branch-followup-review.md:100-101, 110-112`; commit
`78063a55`. The open question is also recorded in
`.claude/backup/branch-followup-handoff.md`.
