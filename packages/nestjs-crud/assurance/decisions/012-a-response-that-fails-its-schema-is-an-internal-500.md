---
id: CRUD-DEC-012
status: accepted
date: 2026-11-20
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - CRUD-SEC-020
---

# A response that fails its schema is an internal 500

## Context and Problem Statement

A response that doesn't match its declared schema is a server fault, and the
schema's issues can name a column the caller may not see. What does the
caller get, and where do the issues go?

## Decision Drivers

- A response is sent only in the shape its schema declares.
- An app filter may send an exception's message or safe message.

## Considered Options

- Refuse with a 500 whose message and safe message are generic, keeping the
  issues on the original error.
- Refuse with a 500 whose message holds the issues.

## Decision Outcome

Chosen option: "Refuse with a 500 whose message and safe message are
generic, keeping the issues on the original error". The response is not
sent; the exception is a `CRUD_ERROR` of fault `internal`, and the issues
are kept for logs only.

### Consequences

- Good, because no filter that sends a message can send the issues.
- Bad, because the issues are found in logs, not in the response.

### Confirmation

CRUD-SEC-020, accepted in this record. Its covering tests are listed in
`assurance/manifest.lock.md`.

## More Information

Accepted by Marshall Sorenson on 2026-11-20.
