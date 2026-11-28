---
id: AUTHN-DEC-018
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-044
  - AUTHN-SEC-056
  - AUTHN-SEC-057
  - AUTHN-SEC-058
  - AUTHN-SEC-059
  - AUTHN-SEC-060
  - AUTHN-SEC-061
  - AUTHN-SEC-062
---

# The router needs a provider, and the route audit needs a guard on every route

## Context and Problem Statement

The provider router picks a provider guard from the request, and the
`requireAuth` route audit checks at startup that an authentication guard
runs on every route that isn't public. What does the router need from a
request, and when does the audit stop an application from starting?

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: the router reads only string query values and refuses a
call whose provider is missing or blank, in the query or, with a code, in
the state, with a 400 and `AUTH_ROUTER_PROVIDER_MISSING_ERROR`. The audit
passes every route behind an application-wide authentication guard or a
guard of the `appGuard`'s class, without counting every plain-object guard
because the `appGuard` is one; otherwise it flags each non-public route no
authentication guard runs on, reports once when guards are turned off or
when no route is authenticated, and exempts a route marked public. An
application with a violation does not start.

### Consequences

- An application whose routes are open by mistake fails at startup, not
  when a caller finds them.

### Confirmation

The entries listed, with their covering tests in
`assurance/manifest.lock.md`: the router end to end, and the audit through
real applications with the route audit on.

## More Information

Approved by Marshall Sorenson on 2026-11-25 with the extracted statements;
accepted on 2026-11-28, when their real covers landed. AUTHN-SEC-044 held
once the callback path's blank-provider check was fixed.
