---
id: ACCESS-DEC-002
status: proposed
date: 2026-11-23
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-022
  - ACCESS-INV-001
  - ACCESS-FEAT-003
---

# Grants are keyed by actor

## Context and Problem Statement

A call is made by a person, through their roles, or by a system acting as
itself. Grants need a key that says which kind of actor a set of rules is
for, so a system can be given rules the way a role is, and never picks up
a role's by sharing its name.

## Decision Drivers

- Systems need grants of their own.
- A system and a role with the same name are different actors.

## Considered Options

- Keys `role:<name>` and `system:<name>`.
- Keys by role name only, with systems mapped to roles.

## Decision Outcome

Chosen option: "Keys `role:<name>` and `system:<name>`". A role actor gets
the rules of each of its `role:` keys; a system gets those of its
`system:` key only. Static grants with any other key fail startup.

### Consequences

- Good, because a system is granted as itself.
- Good, because a mistyped key fails startup instead of granting nothing.

### Confirmation

ACCESS-SEC-022 and ACCESS-INV-001, with their covering tests in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Keys by role name only

- Bad, because a system would need a role of its own, sharing a namespace
  with people's roles.

## More Information

Recorded on 2026-11-09; the source doesn't name who decided. Proposed here
for acceptance with the module's first entries.
