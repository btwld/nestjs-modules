---
id: REPOSITORY-DEC-005
status: accepted
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-029
  - REPOSITORY-SEC-030
  - REPOSITORY-SEC-031
  - REPOSITORY-SEC-033
---

# The repository's own calls skip authority

## Context and Problem Statement

The repository makes calls of its own, such as activity record writes and
row scope's pre-check read. The question was how those calls are decided.

## Decision Drivers

- "If the call originates from the system, bypass" (Marshall Sorenson).

## Considered Options

- Calls the system itself makes skip authority.
- A declared system actor for those calls.

## Decision Outcome

Chosen option: "Calls the system itself makes skip authority".

- Activity record writes and row scope's pre-check `findOne` skip authority.
- Cascade child writes, hooks and `system:` actors are checked.
- The adapter's pre-reads (`findByKey`, `assertNotExisting`,
  `assertAllStored`) aren't repository calls, so there is nothing to check.
- The marker is private to nestjs-repository and holds the options objects
  the abstraction builds for its own calls.
- CLAUDE.md's rule 5 records this as a sanctioned, abstraction-internal
  exception.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-029, SEC-030 and SEC-031, accepted in this record; SEC-033,
accepted in REPOSITORY-DEC-016. Their covering tests are listed in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### A declared system actor for those calls

- Bad, because an immutable `ActorCtx` can't be redefined on a child ctx.
- Bad, because a fresh ctx loses the caller's `TrxCtx` and row-scope keys.

## More Information

Source (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:248-259, 292-293`. The
boundary was confirmed by Marshall Sorenson on 2026-11-10.

The source predates the adapter rename and says "driver". It describes the
marker as a `WeakSet`; the marks were later tied to the one repository they
were made for (REPOSITORY-DEC-016).
