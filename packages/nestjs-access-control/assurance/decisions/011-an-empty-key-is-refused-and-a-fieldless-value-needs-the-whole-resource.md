---
id: ACCESS-DEC-011
status: accepted
date: 2026-11-24
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-036
  - ACCESS-SEC-048
---

# An empty key is refused, and a value with no fields needs the whole resource

## Context and Problem Statement

The rule engine reads an empty field path as no field at all, and no rule
can name an empty key. A response's empty key, or a value with no fields
such as a string, was decided by that empty path, and a top-level empty
key in a write body was left out of the fields `accessFieldPaths` lists.
What should an empty key, and the empty path, mean?

## Decision Drivers

- No rule can name an empty key.
- ACCESS-SEC-030 says a value with no fields is sent only to a caller who
  may read the resource as a whole.

## Considered Options

- The empty path is the resource as a whole, for empty keys too.
- As above, but a write naming an empty key is also refused whenever any
  field deny applies.
- Refuse an empty key outright, and read the empty path as the resource as
  a whole only for a value with no fields.

## Decision Outcome

Chosen option: "Refuse an empty key outright, and read the empty path as
the resource as a whole only for a value with no fields".

- `accessFieldPaths` lists an empty key, at any depth, as an empty segment
  of its path (`''`, `profile.`).
- A check of a field with an empty segment is refused, whatever the rules,
  so a write body holding one is refused.
- A response drops every empty key.
- A value with no fields is sent only when an allow naming no fields reads
  the resource.

### Consequences

- Good, because nothing reaches the wire, or the store, under a key no rule
  can name.
- Bad, because a caller allowed only some fields no longer receives a
  response with no fields, and a body or response with an empty key, as a
  JSON map might hold, is refused or loses that key.
- ACCESS-SEC-036 lists empty keys and is accepted here, with
  ACCESS-SEC-048. ACCESS-SEC-030 (ACCESS-DEC-008) was not true of the code
  from its acceptance until this change; its statement is unchanged, and it
  gains a cover with the real rules.

### Confirmation

ACCESS-SEC-036 and SEC-048, accepted in this record, and ACCESS-SEC-030.
Their covering tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### The empty path is the resource as a whole, for empty keys too

- Bad, because an empty key would be written or sent to every reader of
  the whole resource, though no rule can deny it.

### Also refused whenever a field deny applies

- Bad, because it still lets an empty key through for a caller with no
  field deny.

## More Information

Decided by Marshall Sorenson on 2026-11-24.
