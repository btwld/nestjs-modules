---
id: ACCESS-DEC-004
status: proposed
date: 2026-11-23
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-008
  - ACCESS-SEC-010
  - ACCESS-FEAT-007
---

# The authority decides every route but `except`

## Context and Problem Statement

Some resources exist only in the API, with no entity the authority
governs. Their routes need deciding too. How does an implementer say which
resources the authority leaves to the actor's grants?

## Decision Drivers

- A route the implementer forgot to list should be decided by the
  authority, not left to grants.

## Considered Options

- `authority: { authority, except? }`: the authority decides every route
  except the resources in `except`.
- A `subjects` list naming what the authority decides.

## Decision Outcome

Chosen option: "`authority: { authority, except? }`". The authority
decides every route except those on resources in `except`, which the
actor's grants decide alone. The list is copied when the service is
constructed.

### Consequences

- Good, because a misnamed or forgotten resource is decided by the
  authority.
- Neutral, because an API-only resource must be named in `except` to be
  decided by grants.

### Confirmation

ACCESS-SEC-008, with its covering tests in `assurance/manifest.lock.md`.
ACCESS-SEC-010 has no test yet.

## Pros and Cons of the Options

### A `subjects` list

- Bad, because a resource left off the list would be decided by grants
  alone.

## More Information

Decided by Marshall Sorenson on 2026-11-13. The option was first named
`decider`. Proposed here for acceptance with the module's first entries.
