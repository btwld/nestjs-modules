---
id: ACCESS-DEC-006
status: proposed
date: 2026-11-23
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-INV-002
  - ACCESS-FEAT-018
---

# Effective rules combine with the authority

## Context and Problem Statement

`effectiveRules` lets a UI show a caller what they may do. With an
authority, the actor's own rules are not what decides them. Which rules
should it return?

## Decision Drivers

- A UI should show the rules a caller is decided by.
- Why a rule exists, or what it waits on, stays in the logs.

## Considered Options

- Combine them as they decide: the authority's rules on the subjects it
  decides, the actor's allows on the subjects in `except`, and every deny
  the actor holds.
- The actor's own rules only.

## Decision Outcome

Chosen option: "Combine them as they decide", when the authority exposes
`rulesFor`. Allows come first, and each rule is a copy holding only
`action`, `subject`, `fields` and `inverted`. An authority without
`rulesFor` decides per call, so the actor's own rules are returned.

### Consequences

- Good, because a UI shows what the checks will decide.
- Bad, because under an authority without `rulesFor` a UI may offer what a
  check then refuses.

### Confirmation

ACCESS-INV-002, with its covering tests in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### The actor's own rules only

- Bad, because under an authority they aren't what decides a call.

## More Information

Decided by Marshall Sorenson on 2026-11-15. Proposed here for acceptance
with the module's first entries.
