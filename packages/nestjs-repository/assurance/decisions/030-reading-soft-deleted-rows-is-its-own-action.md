---
id: REPOSITORY-DEC-030
status: accepted
date: 2026-11-17
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-FEAT-032
---

# Reading soft-deleted rows is its own action

## Context and Problem Statement

Whether reading soft-deleted rows (`withDeleted`) follows from being allowed
to read an entity, or is a permission of its own.

## Decision Drivers

- Soft delete and restore are already actions of their own
  (SHARED-DEC-007).
- The repository decides what a caller reaches, rather than each app.

## Considered Options

- Anyone who may read an entity may read its soft-deleted rows
  (REPOSITORY-DEC-002).
- The authority decides reading soft-deleted rows as its own action.

## Decision Outcome

Chosen option: "The authority decides reading soft-deleted rows as its own
action". A read that sets `withDeleted` is decided for that action as well
as for `read`, on the entity and on each relation it joins. A refusal is a
403. An entity no authority governs is not decided, as for every other
action.

Not yet built (session 6): until it is, a read that sets `withDeleted` is
decided for `read` only.

### Consequences

- A new action joins the shared vocabulary (SHARED-DEC-010). `CaslAuthority`
  knows it, and CRUD routes pass it through. This is an API change.
- A new SEC entry states the decision, with its own tests, and
  REPOSITORY-FEAT-032 gains it in `boundedBy`.
- Whether eager relations are decided the same way is a separate decision.

### Confirmation

REPOSITORY-FEAT-032 stays a candidate until the new entry and its tests are
in.

## Pros and Cons of the Options

### Anyone who may read an entity may read its soft-deleted rows

- Good: nothing to build, and one fewer action for every rule set.
- Bad: an app that hides soft-deleted rows from some readers has to gate the
  option itself.

### The authority decides reading soft-deleted rows as its own action

- Good: the soft-delete lifecycle is decided at every step.
- Bad: one more decision for each read that sets the option, and one more
  action every rule set must account for.

## More Information

Decided by Marshall Sorenson on 2026-11-17. Supersedes the proposal in
REPOSITORY-DEC-002, which is rejected.
