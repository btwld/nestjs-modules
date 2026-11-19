---
id: CRUD-DEC-011
status: accepted
date: 2026-11-19
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-015
  - CRUD-SEC-016
---

# Every configured path param pins the row

## Context and Problem Statement

A path param could be configured with `disabled: true`. Such a param was
not parsed, so it was neither ANDed into the where nor written over the
body, and it needed no field or type. CRUD-SEC-015 and CRUD-SEC-016 were
accepted with that exception. Should a param in the route path be able to
opt out of pinning the row?

## Decision Drivers

- A param in the route path names the row a request reaches.
- No escape hatch around a check: a hatch that needs its own guards means
  the design is wrong.

## Considered Options

- Remove `disabled`: every configured path param pins the row.
- Keep `disabled`, refusing at startup a disabled param in the route path
  unless registered as an override.

## Decision Outcome

Chosen option: "Remove `disabled`". Every configured path param is parsed,
ANDed into the where of reads and pre-reads, and written over the body. A
param still marked disabled is treated like any other, or refused with a
400 when it has no field or type. A param that should not pin a row must
not be in the route path.

### Consequences

- Good, because no configured path param leaves the row unpinned.
- Bad, because options that used `disabled` must be changed (a breaking
  change).

### Confirmation

CRUD-SEC-015 and CRUD-SEC-016, accepted in this record. Their covering
tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Keep disabled behind an override

- Bad, because the override would need its own startup guard on the route
  path, which is the escape hatch the decision drivers rule out.

## More Information

Supersedes CRUD-DEC-006 for CRUD-SEC-015 and CRUD-SEC-016 only;
CRUD-DEC-006 stays accepted for CRUD-SEC-026. Accepted by Marshall Sorenson
on 2026-11-19.
