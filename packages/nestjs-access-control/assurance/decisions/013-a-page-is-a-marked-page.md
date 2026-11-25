---
id: ACCESS-DEC-013
status: accepted
date: 2026-11-25
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-032
---

# A page is a marked page

## Context and Problem Statement

The response filter treated any value with an array `data` and numeric
`count`, `total`, `page` and `pageCount` as a page, keeping its counters
whatever the read rules said and checking each item at its own paths. Any
handler could return that shape. How should the filter tell a page?

## Decision Drivers

- A page's counters are kept whatever the read rules say, so only a list's
  own page should get that.
- Rules written for a page's items name the item's own fields, and a rule
  written for a record's `data` names `data.<field>`; neither should stop
  holding.

## Considered Options

- A page only on a CRUD list route, by the route.
- A page only when marked, as CRUD's list route marks its page; a value
  only shaped like one is a record.
- As above, but a field of an unmarked page's item is kept only when
  allowed both at its own path and under `data`.
- Document it.

## Decision Outcome

Chosen option: "As above, but a field of an unmarked page's item is kept
only when allowed both at its own path and under `data`".

- A page is a value `markPage` marked. CRUD's list route marks the page it
  sends (CRUD-INV-030).
- A marked page is filtered as before: items at their own paths, counters
  kept.
- A value only shaped like a page is filtered as a record, its counters
  included, and a field of one of its items is kept only when the read
  rules allow it at both paths.
- A custom list route that builds its own page marks it with `markPage`.

### Consequences

- Good, because only a page the application marked keeps its counters
  whatever the rules say.
- Good, because a deny on an item field holds whether it names the field
  or `data.<field>`, marked or not.
- Bad, because a caller allowed only some fields gets nothing of an
  unmarked page, so a custom list route that built its own page must now
  mark it.
- ACCESS-SEC-032 is rewritten to say so, depends on CRUD-INV-030, and is
  accepted here.

### Confirmation

ACCESS-SEC-032, accepted in this record. Its covering tests are listed in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### A page only on a CRUD list route, by the route

- Bad, because a custom list route could not have a page at all.

### A page only when marked; an unmarked one is a record

- Bad, because an unmarked page's items are then checked only under
  `data`, so a deny written on an item's own field stops holding.

### Document it

- Bad, because any handler returning the shape keeps counters the rules
  deny, and nothing reports it.

## More Information

Decided by Marshall Sorenson on 2026-11-24 and 2026-11-25, in the
access-control decision session and while building the change.
