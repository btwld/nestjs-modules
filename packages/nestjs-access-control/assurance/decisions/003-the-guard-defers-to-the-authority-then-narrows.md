---
id: ACCESS-DEC-003
status: proposed
date: 2026-11-23
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-006
  - ACCESS-SEC-007
  - ACCESS-FEAT-006
---

# The guard defers to the authority, then narrows

## Context and Problem Statement

With an authority configured, the repository decides data by it. The
route guard also has the actor's own access rules. Which of the two
decides a route, and how they combine, so that the route and the data
layer don't disagree?

## Decision Drivers

- One authority should decide both layers.
- An implementer's access rules may still narrow what a caller may do.

## Considered Options

- The authority decides the route's action on its resource; the actor's
  rules for that resource narrow it.
- The actor's rules decide routes; the authority decides data only.

## Decision Outcome

Chosen option: "The authority decides the route's action on its resource;
the actor's rules for that resource narrow it". Each grant is first
decided by the authority, with the resource as its subject and the action
as its verb. Under its allow, the actor's own allows are dropped and every
deny is kept. Resources the authority doesn't govern are named in
`except` (ACCESS-DEC-004).

### Consequences

- Good, because a route can't allow what the authority refuses.
- Good, because a deny in the actor's rules still narrows the authority's
  allow.

### Confirmation

ACCESS-SEC-006 and ACCESS-SEC-007, with their covering tests in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### The actor's rules decide routes

- Bad, because a route and the data it reads could be decided by
  different rules.

## More Information

Decided by Marshall Sorenson on 2026-11-11. The resources the authority
doesn't decide were later named by `except` (ACCESS-DEC-004), in place of
a separate rule set for them. Proposed here for acceptance with the
module's first entries.
