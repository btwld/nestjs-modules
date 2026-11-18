---
id: SHARED-DEC-010
status: proposed
date: 2026-11-14
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
---

# One vocabulary across access control and the repository

## Context and Problem Statement

Part of a round of vocabulary decisions across access control and the
repository.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option:

- The inner key is `authority` in both: the repository's
  `{ access: 'governed', authority }` (unchanged), and access control's
  `authority: { authority, except }` (was `decider`).
- `subject` is used only inside rules; the authority request's `object`
  becomes `subject`.
- Access control says `resource` everywhere, refusal details included (was
  `subject`). Repository exceptions carry `entityKey`.
- The refusal category `reason` becomes `refusal`; `reason` stays human
  text.

### Consequences

Not recorded in the source.

### Confirmation

None yet: no manifest has entries.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/backup/branch-followup-review.md:86-91`;
commit `267a0b95`. Mined as BFR-03.
