---
id: AUTHN-DEC-016
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-031
  - AUTHN-SEC-032
  - AUTHN-SEC-033
  - AUTHN-SEC-036
  - AUTHN-SEC-037
  - AUTHN-SEC-038
  - AUTHN-SEC-039
  - AUTHN-SEC-040
  - AUTHN-SEC-041
  - AUTHN-SEC-042
  - AUTHN-SEC-043
---

# A guard opens only what the app marks, and a call signs in one user

## Context and Problem Statement

The module's guards decide who a call is: they authenticate it, open it
where the app marks a route public, and record the signed-in user for the
rest of the call. When is a guard open, what happens off HTTP, and what
does a call with two guards sign in?

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: a guard built without `canDisable` always authenticates. A
guard built with it lets a route marked `@AuthPublic()`, on the route or its
controller, through as nobody; a route's own mark wins over its
controller's, and an optional route signs in a caller whose credentials
check out, lets a 401 through as nobody and fails on any other error. Off
HTTP a guard refuses before reading anything, unless its `getRequest`
returns that transport's request, and the router refuses before asking any
provider guard. The first guard to authenticate a call records its user
immutably, a second guard that signs in someone else or a user with no id
refuses the call, and `@AuthUser()` returns the recorded user, never
`request.user`.

### Consequences

- A route is open only where the app marks it, and only to guards that can
  be turned off.
- A handler sees one user for the whole call.

### Confirmation

The entries listed, with their covering tests in
`assurance/manifest.lock.md`: the guards end to end through the real module,
the real JWT strategy and real Passport.

## More Information

Approved by Marshall Sorenson on 2026-11-25 with the extracted statements;
accepted on 2026-11-28, when their real covers landed.
