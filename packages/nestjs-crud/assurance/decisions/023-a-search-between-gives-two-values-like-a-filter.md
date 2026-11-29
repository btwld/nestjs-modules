---
id: CRUD-DEC-023
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-033
---

# A search $between gives two values, as a filter's does

## Context and Problem Statement

CRUD-SEC-033 states that a `filter` or `or` condition with `$between` must
give exactly two values, or it is refused with 400 CRUD_QUERY_PARSER_ERROR.
A `$between` in the `s` search parameter is checked for two values too, but
its refusal is a plain 400 with no errorCode (CRUD-FND-067). Should a
search `$between` be refused as a filter's is, and SEC-033 say so?

## Decision Drivers

- A client tells one malformed query parameter from another by its
  errorCode, whichever parameter it came in.
- SEC-033 states what CRUD refuses, not only part of it.

## Considered Options

- Refuse a search `$between` that does not give two values with 400
  CRUD_QUERY_PARSER_ERROR, and state `s` in SEC-033.
- Keep the plain 400, and state SEC-033 for `filter` and `or` only, as now.

## Decision Outcome

Chosen option: the first. SEC-033 reads: "A filter or or condition, or an
s search, with $between must give exactly two values, or it is refused
with 400 CRUD_QUERY_PARSER_ERROR."

### Consequences

- Good, because the three ways a query states a condition refuse the same
  mistake the same way.
- Neutral, because the response's status stays 400; only its errorCode is
  added.

### Confirmation

CRUD-SEC-033, restated in this record, with a cover through a real
application of a search `$between` given one value and three, listed in
`assurance/manifest.lock.md`.

## More Information

Supersedes CRUD-DEC-021 for CRUD-SEC-033 only; the rest of that record
stands. Proposed on 2026-11-28 (CRUD-FND-067); the refusal was built in
`09605b82`, alongside CRUD-INV-032 for every malformed search. Accepted by
Marshall Sorenson on 2026-11-28.
