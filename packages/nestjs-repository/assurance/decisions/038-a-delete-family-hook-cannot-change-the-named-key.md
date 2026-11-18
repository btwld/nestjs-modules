---
id: REPOSITORY-DEC-038
status: accepted
date: 2026-11-18
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-003
---

# A delete-family hook cannot change the key the caller named

## Context and Problem Statement

A delete-family hook's output is merged into the row the caller named, the
caller winning on conflict, so a hook returning another key does not move
the write. A hook receives the caller's row itself, though, and can change
its key in place, or supply a key the named row lacks. The key was checked
against the hooks' output, so neither was refused, and the delete, soft
delete or restore landed on another row.

## Decision Drivers

- A write keeps to the row its caller named (REPOSITORY-SEC-003).
- The check must not rely on how hooks return their changes.

## Considered Options

- Option A: take the named row's key before hooks run (for `deleteMany`,
  row by row) and refuse a row whose key differs from it after hooks and
  the row-scope resolver.
- Option B: hand delete-family hooks a copy of the caller's row.

## Decision Outcome

Chosen option: "Option A". The key is copied before hooks run and checked
after the resolver, so a change by a hook, in place or in its output, is
refused with `PRIMARY_KEY_IMMUTABLE` and nothing is written.

### Consequences

- A delete-family hook that changes the key of the row it is handed is
  refused rather than ignored.
- A `deleteMany` whose hooks change how many rows it names stays refused as
  a usage error.

### Confirmation

REPOSITORY-SEC-003, accepted in this record. Its covering tests are listed
in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

- Option A refuses the change where it is made, whichever way a hook makes
  it, and leaves what hooks receive as it is.
- Option B would quietly drop a hook's change made in place, for every
  delete-family hook, not only those changing a key.

## More Information

Supersedes REPOSITORY-DEC-032 for REPOSITORY-SEC-003 only. Decided by
Marshall Sorenson on 2026-11-18.
