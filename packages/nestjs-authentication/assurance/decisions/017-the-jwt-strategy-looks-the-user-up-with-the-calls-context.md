---
id: AUTHN-DEC-017
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-019
---

# The JWT strategy looks the user up with the call's context

## Context and Problem Statement

AUTHN-SEC-019 states that the JWT strategy looks the token's subject up
through the user port with the call's context, and refuses unless the user
is found and active. Its lookup and refusal were covered with AUTHN-DEC-013's
entries, but not that the lookup carries the call's own context, which an
app's user port may rely on to scope the lookup.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: accept AUTHN-SEC-019 as written, once a real cover shows the
user port's subject lookup receives the very context the call's handler
receives.

### Confirmation

AUTHN-SEC-019, with its covering tests in `assurance/manifest.lock.md`.

## More Information

Approved by Marshall Sorenson on 2026-11-25 with the extracted statements;
accepted on 2026-11-28, when the context cover landed.
