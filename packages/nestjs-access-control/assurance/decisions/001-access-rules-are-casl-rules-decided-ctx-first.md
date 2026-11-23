---
id: ACCESS-DEC-001
status: proposed
date: 2026-11-23
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-005
  - ACCESS-SEC-017
---

# Access rules are CASL rules, decided ctx-first

## Context and Problem Statement

Access control needs a rule format and an engine to decide a call by: who
is acting, the action and the resource, and the fields a call touches. The
format has to be storable, so an implementer can keep rules in their own
store, and the engine has to answer the guard, the response filter and the
CRUD policy alike.

## Decision Drivers

- Rules must be plain data an implementer can store and validate.
- A deny must win over any allow, whatever its source or position.
- Which rows a caller reaches is row scope's to decide, not a rule's.
- Every port the module calls takes the call's ctx first.

## Considered Options

- CASL rules as plain JSON, on CASL's plain `Ability`.
- The previous `accesscontrol` library.
- A policy engine with its own policy language.

## Decision Outcome

Chosen option: "CASL rules as plain JSON, on CASL's plain `Ability`".
Rules hold an action, a subject, optional fields and `inverted` for a deny;
a rule with conditions is refused, since rows are row scope's. Every deny
is placed after every allow before the ability is built, so a deny always
wins. The actor resolver, the grants provider and the decision source each
take the ctx first.

### Consequences

- Good, because grants are plain data, validated when the module starts
  and on every resolution from a grants provider.
- Good, because the repository's authority speaks the same rule format.
- Neutral, because row-level checks belong to row scope and access query
  services, not to rules.

### Confirmation

ACCESS-SEC-005 and ACCESS-SEC-017, with their covering tests in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### The previous `accesscontrol` library

- Bad, because it was built for CRUD routes only and has possession built
  in.

### A policy engine with its own policy language

- Bad, because the engine is a large runtime dependency.
- Bad, because its policy text doesn't match the shape of stored grants.

## More Information

Decided by Marshall Sorenson on 2026-11-09. Proposed here for acceptance
with the module's first entries.
