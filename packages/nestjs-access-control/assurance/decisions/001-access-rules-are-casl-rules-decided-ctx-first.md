---
id: ACCESS-DEC-001
status: accepted
date: 2026-11-24
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-001
  - ACCESS-SEC-002
  - ACCESS-SEC-003
  - ACCESS-SEC-004
  - ACCESS-SEC-005
  - ACCESS-SEC-012
  - ACCESS-SEC-013
  - ACCESS-SEC-015
  - ACCESS-SEC-016
---

# Access rules are CASL rules, decided ctx-first

## Context and Problem Statement

Access control was rebuilt. What rule format and engine does it decide
calls by, and how do its ports receive the call?

## Decision Drivers

Not recorded in the source.

## Considered Options

- CASL rules as JSON, on CASL's plain `Ability`.
- The previous `accesscontrol` library.
- A policy engine with its own policy language.

## Decision Outcome

Chosen option: "CASL rules as JSON, on CASL's plain `Ability`", with no
conditions matcher: a rule with conditions is refused. Denies are sorted
after every allow, so a deny always wins. Access control is ctx-first: the
actor resolver, the grants provider and the decision source each take the
call's ctx first.

### Consequences

- The route guard decides on these rules. A route with no grant passes
  unchecked; a checked call with nobody acting is refused; the actor is an
  `ActorCtx` already on the call, else the resolver's (ACCESS-SEC-001,
  ACCESS-SEC-002, ACCESS-SEC-003).
- Nothing is allowed without an allow rule, and a deny wins whatever its
  role, source or position (ACCESS-SEC-004, ACCESS-SEC-005).
- A route's grants replace its controller's; the guard defines the actor
  once, frozen, and runs before every interceptor; every grant decorator
  applies it (ACCESS-SEC-012, ACCESS-SEC-013, ACCESS-SEC-015,
  ACCESS-SEC-016).

### Confirmation

ACCESS-SEC-001 to SEC-005, SEC-012, SEC-013, SEC-015 and SEC-016, accepted
in this record. Their covering tests are listed in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### The previous `accesscontrol` library

- Bad, because it covers CRUD routes only, with possession built in.

### A policy engine with its own policy language

- Bad, because its engine is a 4.4 MB WebAssembly module.
- Bad, because its policy text doesn't match the shape of the grants.

## More Information

Source (local, untracked): `.claude/backup/object-authority-matrix-plan.md:31-32`.

Decided by Marshall Sorenson on 2026-11-09. Accepted on 2026-11-24 with the
route guard entries. ACCESS-SEC-011 and ACCESS-SEC-014 wait on how access
query services are handed the query.
