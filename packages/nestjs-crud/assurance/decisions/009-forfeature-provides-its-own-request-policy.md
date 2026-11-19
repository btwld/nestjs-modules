---
id: CRUD-DEC-009
status: accepted
date: 2026-11-19
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-003
---

# forFeature provides its own request policy

## Context and Problem Statement

`CrudModule.forFeature()` takes a `requestPolicy`, like `forRoot()` and
`register()`. Its controllers sit in a module of their own, so a
`register()` imported beside it can't reach them. Where do a
`forFeature()` module's requests get their policy?

## Decision Drivers

- CRUD-SEC-003: a module's own policy replaces the root's, never combined.
- A `forFeature()` module and a `register()` imported beside it can't see
  each other's providers.

## Considered Options

- `forFeature()` provides the policy it was given, else the root's.
- `register()` builds the feature controllers inside itself, so its policy
  reaches them.
- Refuse at startup a module importing both without a `forFeature()`
  policy.

## Decision Outcome

Chosen option: "`forFeature()` provides the policy it was given, else the
root's". `forFeature()` provides its own `CRUD_REQUEST_POLICY_TOKEN` and the
default resolver, so every route of its controllers asks that policy. A
`register()` policy covers the controllers declared in the module importing
it, not those of a `forFeature()` imported beside it.

### Consequences

- Good, because a feature's policy is given where its controllers are
  built.
- Bad, because a module importing both `register()` and `forFeature()`
  gives the policy twice to cover both.

### Confirmation

CRUD-SEC-003, accepted in this record. Its covering tests are listed in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### register() builds the feature controllers

- Good, because one policy would cover a module's controllers and features.
- Bad, because it is a new API, kept as a possible later feature.

### Refuse at startup

- Bad, because the startup check would need to see a module's sibling
  imports, which the framework doesn't expose.

## More Information

Supersedes CRUD-DEC-002 for CRUD-SEC-003 only; CRUD-DEC-002 stays accepted
for its other entries. Accepted by Marshall Sorenson on 2026-11-19.
