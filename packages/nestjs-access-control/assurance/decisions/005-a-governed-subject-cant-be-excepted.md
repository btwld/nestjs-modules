---
id: ACCESS-DEC-005
status: proposed
date: 2026-11-23
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-009
---

# A governed subject can't be excepted

## Context and Problem Statement

`authority.except` leaves resources to the actor's grants. A resource the
authority governs is decided by it in the repository whatever `except`
says. What should happen when `except` names one?

## Decision Drivers

- A route and the data it reads should be decided by the same authority.
- The module refuses what it can see is wrong; it doesn't guess at intent.

## Considered Options

- Fail startup when `except` names a subject the authority governs.
- Accept it, and let the authority decide on every call anyway.
- Check `except` against everything the authority governs, both ways.

## Decision Outcome

Chosen option: "Fail startup when `except` names a subject the authority
governs", with `AccessRulesInvalidException`. The authority also decides
such a subject on every call. An authority that can't say what it governs
is not refused, since the repository still decides the data.

### Consequences

- Good, because the mistake is reported when the application starts.
- Neutral, because an authority without `governs` is taken at its word.

### Confirmation

ACCESS-SEC-009, with its covering tests in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Accept it

- Bad, because the configuration would say one thing and the module do
  another.

### Check both ways

- Bad, because it guards against configurations the module can't judge.

## More Information

Decided by Marshall Sorenson on 2026-11-15. Proposed here for acceptance
with the module's first entries.
