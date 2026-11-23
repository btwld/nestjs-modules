---
id: ACCESS-DEC-007
status: proposed
date: 2026-11-23
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-035
  - ACCESS-FEAT-008
---

# Rules name fields as the filter sees them

## Context and Problem Statement

The response filter removes the fields the actor may not `read`, by the
names the response carries when it reaches the filter. A serializer can
rename fields or turn class instances into plain values. Whether it runs
before or after the filter decides which names the rules must use, and
where an application should register a class serializer.

## Decision Drivers

- A route- or controller-level serializer, CRUD's included, runs before the
  filter on the way out.
- An application-wide serializer runs after the filter when it is
  registered in the root's providers or in a module imported before
  `AccessControlModule`, and before it when imported after.

## Considered Options

- Register a class serializer in the root's providers, and write rules on
  the paths the filter sees.
- Detect the order at startup and refuse a serializer that runs before the
  filter.

## Decision Outcome

Proposed option: "Register a class serializer in the root's providers, and
write rules on the paths the filter sees". On CRUD routes those are the
serialized names, since CRUD's serializer runs before the filter.

### Consequences

- Good, because the filter keeps the class instance a root serializer
  recognises.
- Bad, because nothing checks where an application registers its
  serializer.

### Confirmation

ACCESS-SEC-035, with its covering tests in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Detect the order at startup

- Good, because a serializer in the wrong place would be reported.
- Bad, because it needs an interceptor-order check the framework doesn't
  offer.

## More Information

Replaces an earlier decision, made by Marshall Sorenson on 2026-11-14, to
register the serializer application-wide; CRUD now applies its serializer
per controller. Proposed here for the decision session.
