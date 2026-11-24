---
id: ACCESS-DEC-008
status: accepted
date: 2026-11-24
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-028
  - ACCESS-SEC-029
  - ACCESS-SEC-030
  - ACCESS-SEC-031
  - ACCESS-SEC-033
  - ACCESS-SEC-034
---

# Accept the response filter security entries

## Context and Problem Statement

Access control's security entries were written as candidates, each stating
only what the code enforces. They are accepted by area. This record covers
what the response filter removes from a checked call's response, and how
it is registered.

## Decision Drivers

- An entry is accepted only with a passing test that asserts its
  statement.
- An entry whose statement a planned change will alter stays a candidate,
  and is accepted with that change.

## Considered Options

- Accept the area's entries in one record.
- Accept each entry in its own record.

## Decision Outcome

Chosen option: "Accept the area's entries in one record":
ACCESS-SEC-028, SEC-029, SEC-030, SEC-031, SEC-033 and SEC-034.

### Consequences

- A checked call's response keeps only the fields the actor may `read`,
  named as the response is when it reaches the filter (ACCESS-SEC-028).
- Plain values, values with no fields and class instances are projected as
  stated (ACCESS-SEC-029, ACCESS-SEC-030, ACCESS-SEC-031).
- A call with no recorded decision passes through unfiltered, and the
  module registers the filter application-wide unless `appFilter` says
  otherwise (ACCESS-SEC-033, ACCESS-SEC-034).
- ACCESS-SEC-032 (pages), SEC-035 (serializer order) and SEC-036 (the
  paths of a value) stay candidates until the changes that decide them.

### Confirmation

ACCESS-SEC-028, SEC-029, SEC-030, SEC-031, SEC-033 and SEC-034, accepted
in this record. Their covering tests are listed in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-24.
