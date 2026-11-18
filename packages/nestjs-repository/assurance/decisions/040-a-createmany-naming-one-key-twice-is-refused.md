---
id: REPOSITORY-DEC-040
status: accepted
date: 2026-11-18
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-004
---

# A createMany naming one primary key twice is refused

## Context and Problem Statement

The create guard checked each value of a `createMany` against stored rows
only. Two values naming the same new key both passed, and what happened to
the second was left to the adapter's write: an insert error, an overwrite
of the first, or a silent merge, depending on the adapter.

## Decision Drivers

- A create never writes over a row (REPOSITORY-SEC-004).
- Correctness never relies on driver behaviour.

## Considered Options

- Refuse repeated keys inside one `createMany` before the adapter.
- Leave it to the database's unique constraint, and state that in
  REPOSITORY-SEC-004.

## Decision Outcome

Chosen option: "Refuse repeated keys inside one `createMany` before the
adapter". A `createMany` whose values name one primary key more than once
is refused with `ENTITY_ALREADY_EXISTS` (409), as a create naming a stored
row is, and nothing is written. A value with no primary key names none.

### Consequences

- What an adapter does with a repeated key no longer matters.
- The adapter conformance case that drove a repeated key to the store to
  check error reporting now drives a repeated unique column instead.

### Confirmation

REPOSITORY-SEC-004, accepted in this record. Its covering tests, in
`create-guard.spec.ts`, are listed in `assurance/manifest.lock.md`.

## More Information

Supersedes REPOSITORY-DEC-032 for REPOSITORY-SEC-004 only. Raised as a
reopen request in a review of the module; decided by Marshall Sorenson on
2026-11-18.
