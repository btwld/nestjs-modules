---
id: CRUD-DEC-022
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-013
---

# The cache query parameter is removed

## Context and Problem Statement

CRUD parsed and validated a `cache` query parameter, documented it in
OpenAPI, and took a `cache` route option through `@CrudCache` and
`CrudQueryOptionsInterface`. Nothing in the package applied any of them, so
each was a setting with no effect (CRUD-FND-015). CRUD-SEC-013 named
`cache` among the numeric parameters a request must give as a number.
Should the parameter stay, documented as having no effect, or go?

## Decision Drivers

- A public option does what it says, or isn't offered.
- A parameter the module doesn't act on is treated like any other
  parameter it doesn't know.

## Considered Options

- Remove the `cache` parameter, `@CrudCache` and the `cache` route option.
- Keep them, documented as having no effect.
- Make them work, by passing the value to the repository's reads.

## Decision Outcome

Chosen option: the first. The parser no longer reads `cache`, so
`?cache=` is ignored like any parameter the module doesn't know: a
non-numeric value, once a 400, is no longer refused. CRUD-SEC-013 names
the four numeric parameters that remain: limit, offset, page and
includeDeleted.

### Consequences

- Good, because no CRUD option claims a caching it doesn't do.
- Bad, because a client sending `?cache=` with a non-numeric value now gets
  its read rather than a 400; the parameter is wire-visible.
- Neutral, because query caching that works is a separate piece of work.

### Confirmation

CRUD-SEC-013, restated in this record. Its covering tests, a request with
a malformed limit, offset, page or includeDeleted through a real
application, are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Keep them, documented as having no effect

- Bad, because a setting that is accepted and validated but does nothing
  invites reliance on it.

### Make them work

- Bad, because it needs caching support from the repository, which offers
  none today.

## More Information

Supersedes CRUD-DEC-004 for CRUD-SEC-013 only, dropping `cache` from its
statement; the rest of that record stands. Accepted by Marshall Sorenson on
2026-11-28.
