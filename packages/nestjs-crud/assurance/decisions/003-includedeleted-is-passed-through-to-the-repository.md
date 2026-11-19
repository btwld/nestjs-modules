---
id: CRUD-DEC-003
status: accepted
date: 2026-11-19
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-FEAT-017
---

# includeDeleted is passed through to the repository

## Context and Problem Statement

`includeDeleted=1` on a list or read asks for soft-deleted rows. Whether
CRUD should decide who may ask, or pass the request to the repository and
leave the decision there.

## Decision Drivers

- The repository decides what a caller reaches, not each module above it.
- REPOSITORY-DEC-030 makes reading soft-deleted rows an action of its own,
  decided by the authority (not yet built).
- REPOSITORY-DEC-002, "soft-deleted rows are the implementer's concern",
  is rejected.

## Considered Options

- CRUD gates `includeDeleted` itself.
- CRUD passes it to the repository as `withDeleted`, with no gate of its
  own.

## Decision Outcome

Chosen option: "CRUD passes it to the repository as `withDeleted`, with no
gate of its own". On an entity with a delete date column, `includeDeleted=1`
sets `withDeleted` on the list or read; the repository decides it.

Until REPOSITORY-DEC-030 is built, a read that sets `withDeleted` is decided
for `read` only.

### Consequences

- Good, because one place decides it, for CRUD routes and direct
  repository calls alike.
- Bad, because until REPOSITORY-DEC-030 is built, reading soft-deleted
  rows is decided as `read`.

### Confirmation

CRUD-FEAT-017, accepted in this record. Its covering test is listed in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### CRUD gates it itself

- Bad, because it would decide in CRUD what the repository decides for
  every other caller.

## More Information

An earlier decision of 2026-11-10 left `includeDeleted` ungated as the
implementer's concern; REPOSITORY-DEC-030 replaced that reasoning.
Accepted by Marshall Sorenson on 2026-11-19. `query.includeDeleted` stays
an unclassified option until REPOSITORY-DEC-030 is built.
