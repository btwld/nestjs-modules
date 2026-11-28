---
id: AUTHN-DEC-013
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-001
  - AUTHN-SEC-002
  - AUTHN-SEC-006
  - AUTHN-SEC-007
  - AUTHN-SEC-009
  - AUTHN-SEC-010
  - AUTHN-SEC-011
  - AUTHN-SEC-012
  - AUTHN-SEC-013
  - AUTHN-SEC-014
  - AUTHN-SEC-015
  - AUTHN-SEC-018
  - AUTHN-SEC-020
  - AUTHN-SEC-021
  - AUTHN-SEC-022
  - AUTHN-SEC-023
---

# A sign-in and a token check sign in only a found, active user, and refuse alike

## Context and Problem Statement

A local sign-in, a bearer token and a refresh token each sign a caller in,
and the token commands and queries issue and check tokens for an app. What
does each check before it signs anyone in, and what does a refusal tell the
caller?

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: a local sign-in checks its body before any user is looked
up and signs in exactly the user the user port returned, and a failure that
isn't a credentials refusal is a generic 500. A token is issued with its
subject, a fresh id, its issue time and its expiry, signed with its own
type's key, and is refused once expired. The token queries need a user port
before they verify anything, verify each type with its own key, and refuse a
user that is not found or not active. The JWT and refresh guards look the
user up on every call and send one refusal for every cause.

### Consequences

- Turning a user off, or removing them, stops their tokens on the next call.
- A caller can't tell one refusal's cause from another's.

### Confirmation

The entries listed, with their covering tests in
`assurance/manifest.lock.md`: the sign-ins and guards end to end, and the
token commands and queries through the real module.

## More Information

Approved by Marshall Sorenson on 2026-11-25 with the extracted statements;
accepted on 2026-11-28, when their real covers landed. AUTHN-SEC-008 and
AUTHN-SEC-019 stay candidates: their real covers did not land here.
