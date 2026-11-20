---
id: CRUD-DEC-015
status: accepted
date: 2026-11-20
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-029
---

# The builder applies every option it is given

## Context and Problem Statement

`ConfigurableCrudBuilder` builds a controller on three paths: generated,
hybrid and pre-decorated. Some options given to it, including ones that
guard a route such as `requireVersion` and `extraDecorators`, were applied
on some paths only. What does each path apply?

## Decision Drivers

- An option that is given is applied, or refused; never silently skipped.
- A method the class declares keeps its own setting for each option the
  entry doesn't give.

## Considered Options

- Apply every given option on every path, and refuse options for an
  inherited method.
- Apply options on the generated path only, as before.

## Decision Outcome

Chosen option: the first. The controller's `extraDecorators` apply on every
path, after `setExtras`. A hybrid entry for a method the class already has
applies each route option it gives and keeps the method's own setting for
the rest. Options are not applied implicitly to an inherited method: they
are refused at startup with `CRUD_DECORATOR_ERROR`, and the method must be
declared on the class.

### Consequences

- Good, because what an entry gives is what its route gets.
- Bad, because an entry giving options for an inherited method must declare
  that method on the class.

### Confirmation

CRUD-SEC-029, accepted in this record. Its covering tests are listed in
`assurance/manifest.lock.md`.

## More Information

Accepted by Marshall Sorenson on 2026-11-20.
