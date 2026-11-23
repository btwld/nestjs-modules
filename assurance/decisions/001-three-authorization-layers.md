---
id: SHARED-DEC-001
status: accepted
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-011
  - REPOSITORY-SEC-038
  - CRUD-SEC-001
---

# Three authorization layers

## Context and Problem Statement

Which package answers which authorization question, for every caller.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: three layers.

| Layer | Question | Owner |
| --- | --- | --- |
| 1. Route guard | May this caller run this operation on this resource? | access control |
| 2. Data policies | Which rows and columns may this read or write touch? | the repository |
| 3. Response filter | Which fields of the result may the caller see? | access control |

- The framework guarantees the layers are applied; what they contain is the
  implementer's. No babysitting: the framework can't stop silly mistakes,
  only guarantee guards and policies run.
- Object authority is owned by the repository (SHARED-DEC-003).
- Access control only narrows. It can never grant beyond the ceiling; the
  effective permission is the ceiling and access control, deny always
  winning (SHARED-DEC-002).
- One source of rules in the common case; access control reads it through a
  core port, so its own rules are optional narrowing. Implementers add
  access-control rules only for per-user grids, endpoint-specific narrowing,
  and routes that aren't about an object.
- Optional features stay optional. Nothing requires row scope, the authority
  or nestjs-crud; each layer works alone, and packages meet only through core
  contracts on ctx.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-011, REPOSITORY-SEC-038 and CRUD-SEC-001, accepted, with their
covering tests in each package's `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/backup/object-authority-matrix-plan.md:8-27`.
The source calls the single rule source "the matrix"; the
home-built matrix was replaced by `CaslAuthority` (REPOSITORY-DEC-003).

Accepted by Marshall Sorenson on 2026-11-23.
