---
id: CRUD-DEC-019
status: accepted
date: 2026-11-20
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-029
---

# The builder binds only what a method leaves unbound

## Context and Problem Statement

For a method the class already has, `ConfigurableCrudBuilder` bound the
CRUD context and body parameters again on every build, over the method's
own. A method's own `@CrudBody` schema was then replaced by the entry's,
or by none. CRUD-SEC-029 was accepted without a rule for parameters. Which
parameters does the builder bind on a method the class has?

## Decision Drivers

- A method the class declares keeps what it declares, as it does for
  route options.
- A method written with no parameter decorators still gets its CRUD
  context and body.
- Nothing is applied implicitly to an inherited method.

## Considered Options

- Bind only the parameters a method doesn't bind itself, and refuse an
  inherited method that would need any binding or a given handler.
- Bind no parameters on a method the class has.

## Decision Outcome

Chosen option: the first. The CRUD context is bound at the first parameter
only when nothing binds it, and on a body operation the body is bound at
the second parameter only when the method has no `@CrudBody` of its own. A
given query or command handler is applied as a given option. An inherited
method that would need any binding or a given handler is refused at
startup with `CRUD_DECORATOR_ERROR`.

### Consequences

- Good, because a method's own body validation is what its route runs.
- Bad, because an inherited method that relied on implicit binding must be
  declared on the class, or bind its parameters itself.

### Confirmation

CRUD-SEC-029, accepted in this record. Its covering tests are listed in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Bind no parameters on a method the class has

- Bad, because a method written with no parameter decorators would get no
  CRUD context or body.

## More Information

Supersedes CRUD-DEC-015 for CRUD-SEC-029 only; the decision CRUD-DEC-015
records stands, and this record adds the rule for parameters. Accepted by
Marshall Sorenson on 2026-11-20.
