---
id: REPOSITORY-DEC-041
status: accepted
date: 2026-11-18
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-066
---

# A correction cycle throws

## Context and Problem Statement

`resolveCorrectionChain` ended a cycle of corrections at the last record
before it repeated. Every record on a cycle is corrected by another, so the
record returned was one something else supersedes, presented as the one in
effect. A chain past `maxDepth` already throws for the same reason.

## Decision Drivers

- A superseded record is never returned as the one in effect
  (REPOSITORY-SEC-066).
- Cycles are reachable whenever ids are caller-supplied.

## Considered Options

- Throw on a cycle, with its own exception.
- Throw on a cycle with `CorrectionChainDepthException`.
- Keep returning the last record, and state that in REPOSITORY-SEC-066.

## Decision Outcome

Chosen option: "Throw on a cycle, with its own exception":
`CorrectionChainCycleException` (`CORRECTION_CHAIN_CYCLE_ERROR`, 500). The
depth exception's advice, raising `maxDepth`, doesn't fit a cycle.

### Consequences

- A caller that got a record back from a cycle now gets an error.
- The package exports one more exception.

### Confirmation

REPOSITORY-SEC-066, accepted in this record. Its covering tests, in
`resolve-correction-chain.spec.ts`, are listed in
`assurance/manifest.lock.md`.

## More Information

Supersedes REPOSITORY-DEC-036 for REPOSITORY-SEC-066 only. Raised as a
reopen request in a review of the module; decided by Marshall Sorenson on
2026-11-18.
