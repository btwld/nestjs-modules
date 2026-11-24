---
id: SHARED-DEC-011
status: accepted
date: 2026-11-14
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-028
  - ACCESS-SEC-023
---

# Refusal messages name the action and the entity key, nothing more

## Context and Problem Statement

What a refusal tells the caller.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: each layer's message names the action and what it governs: the
entity key in the repository, the resource in access control. The refusal
category and the gate stay in the exception's context, never on the wire. Two
exception types and codes remain.

### Consequences

- A refusal's body is `statusCode`, `message`, `errorCode` and `error` only
  (security review of the refusal paths).

### Confirmation

REPOSITORY-SEC-028, accepted, with its covering tests in
`packages/nestjs-repository/assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/branch-followup-review.md:92-93, 113-117`.

Accepted by Marshall Sorenson on 2026-11-23, once the repository's other
refusals named the entity key too (`90591c88`, `c40f291c`, `cbe29bc1`). The
source said "both layers' messages name the action and the entity key";
access control's names the resource it governs.

`affects` gained ACCESS-SEC-023 on 2026-11-24, when access control was
extracted.
