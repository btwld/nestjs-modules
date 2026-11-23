---
id: CRUD-DEC-020
status: accepted
date: 2026-11-23
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-031
  - CRUD-OVR-001
---

# Only forRoot takes CRUD settings

## Context and Problem Statement

Every `forRoot()` and `register()` module added its own CRUD context
overlay, and the first one to run on a request decided the route's
`maxLimit` from its own module's settings. With `forRoot` and `register()`
together, a route's cap depended on import order, so CRUD-SEC-031 and
CRUD-OVR-001 were stated only for an app that registers CRUD through
`forRoot` and `forFeature`. `register({ settings })` was never scoped to
its own module. Where do a route's settings come from?

## Decision Drivers

- A route's settings never depend on the order CRUD modules are imported
  in.
- Settings fall back to the root the way the request policy does.
- No startup map is needed for a setting to behave as documented.

## Considered Options

- Only `forRoot` takes settings; every other CRUD module reads them, else
  the defaults.
- Each route uses the settings of the module that declares it, found
  through a controller-to-module map at startup.
- Keep `register({ settings })`, and refuse at startup settings that differ
  between CRUD modules.

## Decision Outcome

Chosen option: the first. `register()` and `registerAsync()` take no
settings, and no module but `forRoot`'s reads its own options' settings.
Every CRUD module uses `forRoot`'s settings, else the defaults, so every
overlay holds the same settings. A per-route cap is given with
`@CrudMaxLimit`. CRUD-SEC-031 and CRUD-OVR-001 hold in any app.

### Consequences

- Good, because a route's cap is the same whichever module is imported
  first.
- Bad, because a `register()` module can no longer set a cap of its own;
  its routes take `@CrudMaxLimit`.

### Confirmation

CRUD-SEC-031 and CRUD-OVR-001, restated in this record. Their covering
tests, including both import orders of `forRoot` and `register()`, are
listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### A controller-to-module settings map

- Good, because a `register()` module could keep its own settings.
- Bad, because it leans on Nest's module structure at startup, more than
  any other check.

### Refuse differing settings at startup

- Bad, because `register()` would accept settings only when they match
  `forRoot`'s.

## More Information

Supersedes CRUD-DEC-017 for CRUD-SEC-031 and CRUD-DEC-018 for CRUD-OVR-001
only, dropping their narrowing to apps without `register()`; the decisions
those records record stand. Accepted by Marshall Sorenson on 2026-11-23.
