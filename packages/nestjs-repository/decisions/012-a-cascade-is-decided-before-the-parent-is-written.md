---
id: REPOSITORY-DEC-012
status: proposed
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
---

# A cascade is decided before the parent is written

## Context and Problem Statement

How a write that cascades to related rows is decided.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: the cascade is decided before the parent is written
(`CascadeWriter.authorize`), with conservative verbs.

- create → create; merge → update and create (plus delete for a to-one set
  to `null`); replace → update and create, plus delete for a to-many, or
  for a to-one set to `null`.
- Removals are decided at each operation's entry, on every cascade relation
  (REPOSITORY-DEC-020). `remove` then finds every child (internal reads)
  before it writes; `deleteMany` finds every parent's children before
  writing any.
- The cascade's child-locating finds are internal calls.
- `authorizeCascade` checks each child's own columns, and its own cascades,
  before the parent write.
- The cascade's linking FK is exempt from the child's write column check;
  its value is always the parent's key.

### Consequences

- Accepted gap: a column a hook adds to a child is refused at the child's
  own write, after the parent, because hooks haven't run on the values yet.

### Confirmation

None yet: the repository manifest has no entries.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:319-327, 337-340`. Mined as
OAM-20. The related rows' columns are also covered by REPOSITORY-DEC-017,
and cascade removals by REPOSITORY-DEC-020.
