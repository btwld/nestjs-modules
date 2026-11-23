---
id: SHARED-DEC-013
status: accepted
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

- `'user-rules'` stays plural: it is the per-user-grants resource in access
  control, not an entity key.
- `'user-credentials'`, the nestjs-user entity key, becomes
  `'user-credential'`, though its aggregate is `UserCredentials`.

### Confirmation

No manifest entry: a naming convention.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/branch-followup-review.md:100-101, 110-112`; commit
`78063a55`. The open question is also recorded in
`.claude/backup/branch-followup-handoff.md`.

Accepted by Marshall Sorenson on 2026-11-23, deciding the two names the source
left open.
