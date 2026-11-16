---
id: SHARED-DEC-011
status: proposed
date: 2026-11-14
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
---

# Refusal messages name the action and the entity key, nothing more

## Context and Problem Statement

What a refusal tells the caller.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: both layers' messages name the action and the entity key. The
refusal category and the gate stay in the exception's context, never on the
wire. Two exception types and codes remain.

### Consequences

- A refusal's body is `statusCode`, `message`, `errorCode` and `error` only
  (security review of the refusal paths).

### Confirmation

None yet: no manifest has entries.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/branch-followup-review.md:92-93, 113-117`. Mined as BFR-04.
