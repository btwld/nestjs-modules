---
id: AUTHN-DEC-007
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-OVR-001
  - AUTHN-OVR-002
  - AUTHN-OVR-003
  - AUTHN-SEC-066
  - AUTHN-SEC-034
  - AUTHN-SEC-035
---

# Switches that open routes are overrides

## Context and Problem Statement

`settings.guards.enable: false` and `settings.guards.disable` let calls
through guards built with `canDisable`, and `appGuard` replaces the
application-wide JWT guard or, with `false`, registers none. Each opens what
AUTHN-SEC-054 (the JWT guard guards every route by default) or AUTHN-SEC-055
(guards are on by default) closes, yet none was registered as doing so. And
without `settings.strategies.jwt`, a guard given as `appGuard` was dropped
without a word, so an app could believe every route was guarded when none
was. How are these switches recorded, and what happens to a guard the module
cannot register?

## Decision Drivers

Not recorded in the source.

## Considered Options

- Register the three switches as overrides of AUTHN-SEC-054 and
  AUTHN-SEC-055, keep leaving out `settings.strategies.jwt` as a feature
  switch whose absence the route audit reports, and refuse at startup a
  guard given as `appGuard` without the JWT strategy.
- Classify all four as feature switches.

## Decision Outcome

Chosen option: "Register the three switches as overrides of AUTHN-SEC-054 and
AUTHN-SEC-055, keep leaving out `settings.strategies.jwt` as a feature
switch whose absence the route audit reports, and refuse at startup a guard
given as `appGuard` without the JWT strategy". AUTHN-OVR-001 and OVR-002
relax SEC-055; AUTHN-OVR-003 relaxes SEC-054; AUTHN-SEC-066 is the refusal.

AUTHN-SEC-034 and SEC-035 are rejected as security invariants: what they
state opens a guard rather than keeping one closed. Their content is
registered as AUTHN-OVR-001 and AUTHN-OVR-002.

### Consequences

- An app that gives a guard as `appGuard` without `settings.strategies.jwt`
  no longer starts; it sets the JWT strategy, or registers the guard as
  `APP_GUARD` itself.
- `appGuard: false`, or none, still registers no application-wide guard.

### Confirmation

AUTHN-OVR-001–003 and AUTHN-SEC-066, with their covering tests in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### All feature switches

- Bad, because a switch that opens routes would read as a plain feature,
  with nothing tying it to the guarantee it relaxes.

## More Information

Decided by Marshall Sorenson on 2026-11-25; the record on 2026-11-28.
