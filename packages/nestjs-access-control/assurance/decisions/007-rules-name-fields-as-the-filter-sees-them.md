---
id: ACCESS-DEC-007
status: accepted
date: 2026-11-25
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
  `AccessControlModule`, and before it when imported after, registered
  with `useGlobalInterceptors`, or request-scoped.
- At startup, the framework lists the application-wide interceptors in the
  order they run.

## Considered Options

- Register a class serializer in the root's providers, and write rules on
  the paths the filter sees.
- As above, and refuse startup when Nest's class serializer would run
  before the filter.

## Decision Outcome

Chosen option: "As above, and refuse startup when Nest's class serializer
would run before the filter".

- Rules name fields as the response is when it reaches the filter. On CRUD
  routes those are the serialized names, since CRUD's serializer runs
  before the filter.
- Startup is refused when `ClassSerializerInterceptor`, or a class
  extending it, registered application-wide, would run before the filter:
  imported after the module, request-scoped, or added with
  `useGlobalInterceptors` in `main.ts` before the application starts. The
  error says to register it in the root's providers.
- The check runs wherever the module registers its filter application-wide,
  and not when `appFilter` is `false`.
- It does not see interceptors added after `init()`, nor serializers of
  other classes; the README names both.

### Consequences

- Good, because the filter keeps the class instance a root serializer
  recognises, and the common misplacement is reported at startup.
- Bad, because an application registering its class serializer in
  `main.ts` must move it to the root's providers.
- Bad, because a serializer of another class, imported after the module,
  is still not reported.
- ACCESS-SEC-035 widens to claim the refusal, and is accepted here.

### Confirmation

ACCESS-SEC-035, with its covering tests in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Register it in the root's providers, without a check

- Bad, because nothing reports a class serializer registered where it runs
  first.

## More Information

Replaces an earlier decision, made by Marshall Sorenson on 2026-11-14, to
register the serializer application-wide; CRUD now applies its serializer
per controller. Proposed on 2026-11-23; decided by Marshall Sorenson on
2026-11-24, after a check that startup can see the order.
