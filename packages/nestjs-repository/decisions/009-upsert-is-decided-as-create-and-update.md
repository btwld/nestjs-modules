---
id: REPOSITORY-DEC-009
status: proposed
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
---

# Upsert is decided as create and update

## Context and Problem Statement

Upsert's verb, create or update, is only known from `findByKey`, which is
skipped unless the entity is scoped or soft-deletable.

## Decision Drivers

- Don't leak whether the row exists.

## Considered Options

- Force the `findByKey` lookup on a governed entity, to learn the verb.
- Decide upsert as both create and update.

## Decision Outcome

Chosen option: "Decide upsert as both create and update", because deciding
both avoids leaking whether the row exists, so no forced `findByKey` is
needed. This changed while building; the plan had been to force the lookup.

### Consequences

Not recorded in the source.

### Confirmation

None yet: the repository manifest has no entries.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:187-189, 241, 290-291`.
Mined as OAM-17.
