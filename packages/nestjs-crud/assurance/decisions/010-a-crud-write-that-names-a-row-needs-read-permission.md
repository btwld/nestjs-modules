---
id: CRUD-DEC-010
status: accepted
date: 2026-11-19
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-INV-029
---

# A CRUD write that names a row needs read permission

## Context and Problem Statement

Update, replace, delete, softDelete and restore name one row by the route's
parameters and filters. CRUD reads that row first, as the caller, to hand it
to the repository's write. The repository decides every read as `read`
(REPOSITORY-SEC-015). What does a caller who may do the write but not read
get?

## Decision Drivers

- The repository names a write's row from the row it is given; CRUD finds
  that row by a read.
- REPOSITORY-DEC-004: in the repository, a write needs only its own action.
- CRUD can't mark its own reads as calls no authority decides; that mark is
  the repository's own.

## Considered Options

- The write needs read permission too: without it, the first read is
  refused and nothing is written.
- Write first and refuse only the answer, which needs CRUD to name the row
  without a read decided as `read`.

## Decision Outcome

Chosen option: "The write needs read permission too". Without it, the
request gets the read's refusal and nothing is written, whether or not the
route returns the row.

This differs from REPOSITORY-DEC-004 on purpose: there a write needs only
its own action, but a CRUD write reaches the repository through a read the
caller makes first.

### Consequences

- Good, because a caller who may not read a row can't change it through
  CRUD either, and can't learn from the answer whether it exists.
- Bad, because a write-only actor can't use CRUD's write routes; it calls
  the repository directly.

### Confirmation

CRUD-INV-029, accepted in this record. Its covering tests are listed in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Write first, refuse the answer

- Bad, because CRUD would need to name the row by a read no authority
  decides, which only the repository may make.

## More Information

Accepted by Marshall Sorenson on 2026-11-19.
