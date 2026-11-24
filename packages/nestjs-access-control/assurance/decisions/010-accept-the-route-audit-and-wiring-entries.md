---
id: ACCESS-DEC-010
status: accepted
date: 2026-11-24
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-046
  - ACCESS-SEC-047
  - ACCESS-OVR-002
  - ACCESS-OVR-003
---

# Accept the route audit and wiring entries

## Context and Problem Statement

Access control's security entries were written as candidates, each stating
only what the code enforces. They are accepted by area. This record covers
the module's route audit rules, the routes the audit's `allow` lists
exempt from them, and what the module grants when it is given no grants.

## Decision Drivers

- An entry is accepted only with a passing test that asserts its
  statement.
- An option that relaxes an accepted entry is an override, with tests of
  its own.

## Considered Options

- Accept the area's entries, and the `allow` lists as overrides, in one
  record.
- Leave the `allow` lists unclassified.

## Decision Outcome

Chosen option: "Accept the area's entries, and the `allow` lists as
overrides, in one record": ACCESS-SEC-046, SEC-047, OVR-002 and OVR-003.

### Consequences

- With the route audit on, a non-public route with no grant, or a write
  route granted only read, fails startup (ACCESS-SEC-046).
- A route listed under `requireAcl` or `requireWriteGrants` in the audit's
  `allow` is exempt from that rule; an entry that exempts nothing, or names
  several routes, is itself a violation (ACCESS-OVR-002, ACCESS-OVR-003).
- With neither `settings.grants` nor a `grantsProvider`, every checked
  route is refused (ACCESS-SEC-047).

### Confirmation

ACCESS-SEC-046, SEC-047, OVR-002 and OVR-003, accepted in this record.
Their covering tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Leave the `allow` lists unclassified

- Bad, because an option that exempts a route from an accepted guarantee
  would have no entry saying so.

## More Information

Decided by Marshall Sorenson on 2026-11-24.
