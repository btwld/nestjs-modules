---
id: ACCESS-DEC-003
status: accepted
date: 2026-11-24
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-006
  - ACCESS-SEC-007
  - ACCESS-SEC-008
---

# The guard defers to the authority, then narrows

## Context and Problem Statement

With an authority configured, how does the route guard combine the
authority with the actor's own access rules?

## Decision Drivers

Not recorded in the source.

## Considered Options

- The authority decides the route's verb on the resource; the actor's
  access rules for that resource, if any, narrow it.
- An `uncatalogued` list (not described further in the source).

## Decision Outcome

Chosen option: "The authority decides the route's verb on the resource",
the resource being the object key. The actor's access-control rules for
that resource, if they have any, narrow it further; without any, the
authority's answer stands.

### Consequences

- Each grant is first decided by the authority, and any answer but allow
  refuses (ACCESS-SEC-006).
- Under the authority's allow, the actor's own allows are dropped and every
  deny is kept (ACCESS-SEC-007).
- A resource is left to the actor's rules only when `except` names it and
  the authority doesn't govern it, checked on every call (ACCESS-SEC-008;
  ACCESS-DEC-004).

### Confirmation

ACCESS-SEC-006, SEC-007 and SEC-008, accepted in this record. Their
covering tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/backup/object-authority-matrix-plan.md:393, 495-497`.

Decided by Marshall Sorenson on 2026-11-11. The source also gave non-entity
routes rules in the same set; `except` (ACCESS-DEC-004) took that place.
Accepted on 2026-11-24 with the authority entries.
