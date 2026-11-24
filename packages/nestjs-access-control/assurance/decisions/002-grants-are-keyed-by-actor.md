---
id: ACCESS-DEC-002
status: accepted
date: 2026-11-24
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-017
  - ACCESS-SEC-018
  - ACCESS-SEC-019
  - ACCESS-SEC-020
  - ACCESS-SEC-021
  - ACCESS-SEC-022
  - ACCESS-SEC-023
  - ACCESS-SEC-024
  - ACCESS-SEC-025
  - ACCESS-SEC-026
  - ACCESS-SEC-027
---

# Grants are keyed by actor

## Context and Problem Statement

A call is made by a person through their roles, or by a system acting as
itself. How are grants keyed?

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: keys `role:<name>` and `system:<name>`, so systems get
grants the way roles do.

### Consequences

- A role actor gets the rules of each of its `role:` keys; a system gets
  those of its `system:` key only (ACCESS-SEC-022).
- Rules are validated before any decision, and a call refused for invalid
  rules says only that they are invalid (ACCESS-SEC-017, ACCESS-SEC-018).
- A rule field covers itself and every path beneath it; a call naming a
  field above a denied one is refused; paths are checked without array
  positions (ACCESS-SEC-019, ACCESS-SEC-020, ACCESS-SEC-021).
- A refusal is a 403 naming the action and resource, with the refusal, the
  actor by identity and any pending gate in its context only
  (ACCESS-SEC-023, ACCESS-SEC-024, ACCESS-SEC-025).
- `assertFields` decides under the route's recorded grant; an access query
  service's actor is a copy (ACCESS-SEC-026, ACCESS-SEC-027).

### Confirmation

ACCESS-SEC-017 to SEC-027, accepted in this record. Their covering tests
are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/backup/object-authority-matrix-plan.md:33`.

Recorded on 2026-11-09; the source doesn't name who decided. Accepted by
Marshall Sorenson on 2026-11-24 with the rule and refusal entries.
