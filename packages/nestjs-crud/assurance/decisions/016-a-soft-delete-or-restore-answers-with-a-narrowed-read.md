---
id: CRUD-DEC-016
status: accepted
date: 2026-11-20
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-030
---

# A soft delete or restore answers with a narrowed read

## Context and Problem Statement

With `returnDeleted` or `returnRestored`, softDelete and restore return the
row. Which row: the one read before the write, or one read after it?

## Decision Drivers

- The row read before a write is not narrowed (CRUD-SEC-027), so it may
  hold columns the route would not return.
- A row a route returns is narrowed as a read route's is.

## Considered Options

- Read the row again after the write, narrowed by the route.
- Return the row read before the write.

## Decision Outcome

Chosen option: "Read the row again after the write, narrowed by the route".
Without `returnDeleted` or `returnRestored`, nothing more is read.

### Consequences

- Good, because the answer holds only what a read of the route would.
- Bad, because a route that returns the row makes one more read.

### Confirmation

CRUD-SEC-030, accepted in this record. Its covering tests are listed in
`assurance/manifest.lock.md`. Read permission for these routes is
CRUD-INV-029.

## More Information

Accepted by Marshall Sorenson on 2026-11-20.
