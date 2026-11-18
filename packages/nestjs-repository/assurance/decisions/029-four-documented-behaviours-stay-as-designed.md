---
id: REPOSITORY-DEC-029
status: accepted
date: 2026-11-17
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-058
  - REPOSITORY-SEC-064
---

# Four documented behaviours stay as designed

## Context and Problem Statement

Four behaviours of the repository were questioned during review: whether
each should change, or stay and be documented.

## Decision Drivers

- The abstraction decides tables, rows and relations, not column values.
- Each behaviour is already documented, or is documented by this decision.

## Considered Options

- Change each behaviour.
- Keep each one, documented.

## Decision Outcome

Chosen option: "Keep each one, documented".

- A primary key the caller supplies on `create` or `upsert` is not checked
  against the columns the actor may write. An app that must not let a caller
  choose a key lets the database generate it.
- With `activity.values`, the activity record copies the written values into
  the store. Who may read them is the store's to decide, through its own
  authority and `omit`.
- A cascade into a to-one relation that holds more than one stored row is
  refused with a 409 that says how many rows it found.
- An append-only entity refuses a change before any authority decision, so
  the refusal is the same whatever the caller may do.

### Consequences

- The README documents each of the four.

### Confirmation

REPOSITORY-SEC-058 and SEC-064, accepted in this record. Their covering tests
are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Decided by Marshall Sorenson on 2026-11-17. Superseded for
REPOSITORY-SEC-058 only by REPOSITORY-DEC-042.
