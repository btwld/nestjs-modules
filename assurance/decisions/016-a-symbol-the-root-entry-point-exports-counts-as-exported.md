---
id: SHARED-DEC-016
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
---

# A symbol the root entry point exports counts as exported on every entry point

## Context and Problem Statement

API Extractor reports each entry point of a package on its own. When a
subpath's signature (`./optional/*`, `./testing`, `./conformance/adapter`)
reaches a type, it warns `ae-forgotten-export` unless that subpath exports the
type too, even when the package's `.` entry point exports it. Re-exporting the
type from the subpath doesn't end the warnings: the subpath's report then
covers everything that type reaches, so the subpath grows to mirror most of
`.` (re-exporting one class from the repository's `./optional/outbox` added 27
new warnings). Is a type `.` exports a forgotten export of a subpath?

## Decision Drivers

Not recorded in the source.

## Considered Options

- A symbol exported from `.` counts as exported for every entry point of its
  package, and a subpath's README names `.` for the types it uses.
- Re-export transitively: each subpath re-exports everything its signatures
  reach.
- Leave such warnings open as findings.

## Decision Outcome

Chosen option: "A symbol exported from `.` counts as exported for every entry
point of its package, and a subpath's README names `.` for the types it uses".
A consumer imports the type from `.`, which every package has. An
`ae-forgotten-export` warning on a subpath for a symbol `.` exports is not a
finding; one for a symbol no entry point exports still is.

### Consequences

- The kind of finding this decides is settled by this record wherever it was
  logged.
- A subpath's README says that the types its exports use come from `.`.
- Review and extraction prompts say such a warning is not a finding.

### Confirmation

The settled findings cite this record as their resolution.

## Pros and Cons of the Options

### Re-export transitively

- Bad, because every subpath would mirror most of `.`, and a type added to a
  signature would ripple through every subpath that reaches it.

### Leave them open

- Bad, because the warnings would be re-filed by every review as findings
  that no change can close.

## More Information

Decided by Marshall Sorenson on 2026-11-28, after the repository's export fix
(`df1bec8e`) showed the transitive cost. Backlog: `scripts/api-report.mjs` to
mark such warnings as "exported from `.`" in the reports.
