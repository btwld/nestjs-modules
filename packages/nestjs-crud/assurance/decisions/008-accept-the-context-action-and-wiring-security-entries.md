---
id: CRUD-DEC-008
status: accepted
date: 2026-11-19
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-023
  - CRUD-SEC-024
  - CRUD-SEC-025
---

# Accept the context, action and wiring security entries

## Context and Problem Statement

CRUD's security entries were written as candidates, each stating only what
the code enforces. They are accepted by area. This record covers the
context every repository call carries, the action category a CRUD context
holds, and the repository a feature module's adapter is built over.

Soft delete and restore are actions of their own for an authority. CRUD's
context also carries an action, used to choose which hooks and
specifications match. Whether that action should be the authority's action
or a category is decided here.

## Decision Drivers

- An entry is accepted only with a passing test that asserts its
  statement.
- The repository decides soft delete and restore as their own actions,
  whatever CRUD's context holds.
- CRUD already tells soft delete and restore apart by operation.

## Considered Options

- The context's action is a category: restore counts as `UPDATE` and soft
  delete as `DELETE`.
- The context's action is the authority's action, including `softDelete`
  and `restore`.

## Decision Outcome

Chosen option: "The context's action is a category", because it chooses
which hooks match, and a hook written for deletes or updates should run for
soft deletes and restores too. The repository still asks the authority for
`softDelete` and `restore`. Accepted with it: CRUD-SEC-023, SEC-024 and
SEC-025.

### Consequences

- Every repository call the CRUD adapter makes carries the request's CRUD
  context (CRUD-SEC-023).
- Each operation maps to one of four categories, and the context's action
  is set from it (CRUD-SEC-024).
- A feature module's adapter is built over the repository registered under
  its entity key, and an unregistered key fails startup (CRUD-SEC-025).
- Bad, because a policy that needs to tell soft delete from delete must
  read the operation, not the action.

### Confirmation

CRUD-SEC-023, SEC-024 and SEC-025, accepted in this record. Their covering
tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### The authority's action

- Good, because a policy would see the same action the authority decides.
- Bad, because hooks matching `UPDATE` or `DELETE` would stop running for
  restores and soft deletes.

## More Information

Decided by Marshall Sorenson on 2026-11-13, when soft delete and restore
became their own authority actions and the category was left as it was;
accepted on 2026-11-19.
