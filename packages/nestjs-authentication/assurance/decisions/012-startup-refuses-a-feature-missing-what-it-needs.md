---
id: AUTHN-DEC-012
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-047
  - AUTHN-SEC-048
  - AUTHN-SEC-049
  - AUTHN-SEC-050
  - AUTHN-SEC-051
  - AUTHN-SEC-052
  - AUTHN-SEC-053
  - AUTHN-SEC-054
  - AUTHN-SEC-055
---

# Startup refuses a feature missing what it needs, and guards are on by default

## Context and Problem Statement

A sign-in strategy or passcode feature that starts without the settings or
ports it needs fails on a caller's request instead of at startup, and a
module whose guards were off unless turned on would leave routes open by
default. What does the module do at startup?

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: each strategy and feature refuses to start, with
`AuthenticationFeatureConfigException`, without the settings and ports it
needs; with the JWT strategy and no `appGuard`, `JwtGuard` guards every
route that is not opened; and without `settings.guards`, guards are on and
no disable callback opens one.

### Consequences

- A misconfigured feature is reported once, at startup, never to a caller.
- A route is open only when the app opens it.

### Confirmation

AUTHN-SEC-047 to SEC-055, with their covering tests in
`assurance/manifest.lock.md`: each refusal through the real module, the
application-wide guard through a real boot, and the guards default through
the policy the module builds.

## More Information

Approved by Marshall Sorenson on 2026-11-25 with the extracted statements;
accepted on 2026-11-28, when their real covers landed.
