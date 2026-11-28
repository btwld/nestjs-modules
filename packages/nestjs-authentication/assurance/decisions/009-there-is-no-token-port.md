---
id: AUTHN-DEC-009
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-FEAT-015
---

# There is no token port

## Context and Problem Statement

`ports.token` configured a token port that the module registered, but
nothing injected or exported it, so an app's override changed nothing and
nothing reported it. The README said it changed how tokens are issued and
verified. Verification already has its override point, `ports.jwt`. What
becomes of `ports.token`?

## Decision Drivers

Not recorded in the source.

## Considered Options

- Make the issue and verify paths go through the token port.
- Remove `ports.token` and the token port.
- Document `ports.token` as unused.

## Decision Outcome

Chosen option: "Remove `ports.token` and the token port". `TokenPort`, its
settings and the three message contracts it sent are removed, and
AUTHN-FEAT-015 is rejected. The token commands and queries and their
handlers stay: an app sends them on its own command and query bus.

### Consequences

- An app that passed `ports.token` no longer compiles; the option did
  nothing, so removing it changes no behaviour.
- To change how tokens are signed or verified, an app overrides `ports.jwt`.

### Confirmation

AUTHN-INV-023, with its covering test in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Route issuing and verifying through the token port

- Bad, because it adds a second override point beside `ports.jwt` for the
  same work.

### Document it as unused

- Bad, because an option that does nothing would stay public, and an app
  that sets it would still be told nothing.

## More Information

Decided by Marshall Sorenson on 2026-11-25; the record on 2026-11-28.
