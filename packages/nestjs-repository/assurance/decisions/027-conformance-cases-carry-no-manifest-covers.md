---
id: REPOSITORY-DEC-027
status: accepted
date: 2026-11-16
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-INV-032
  - REPOSITORY-INV-033
  - REPOSITORY-SEC-077
  - REPOSITORY-SEC-078
  - REPOSITORY-SEC-079
  - REPOSITORY-FEAT-007
---

# Conformance cases carry no manifest covers

## Context and Problem Statement

Whether the cases of the shipped adapter conformance suite
(`./conformance/adapter`) record which manifest entries they cover.

## Decision Drivers

- The suite is handed the test runner's `it`. Under vitest, `covers()`
  records; under jest it does nothing. Under node:test, the context it is
  passed has no `annotate`, so `covers()` throws and every case of that
  adapter's conformance run would fail.
- Recording covers would make `./conformance/adapter` load the manifest and
  its schema library.

## Considered Options

1. `covers()` in the shipped conformance sections.
2. No `covers()` in shipped code. Adapter-contract entries are covered by the
   repository's own specs where those assert the rule; contract-only rules
   stay `candidate`, each with a finding.

## Decision Outcome

Chosen option: 2.

### Consequences

The contract-only entries (REPOSITORY-INV-032, INV-033, SEC-077, SEC-078,
SEC-079 and FEAT-007) stay `candidate` with no covering test.

### Confirmation

`pnpm test:manifest` lists the six entries as untested candidates.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/backup/session-4-extraction-plan.md` §6
(the conformance-sections item) and §12; decided 2026-11-16.
Superseded for REPOSITORY-INV-032, SEC-078 and FEAT-007 by
REPOSITORY-DEC-046 (2026-12-01), which states their repository part.
