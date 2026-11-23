---
id: SHARED-DEC-004
status: accepted
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
---

# Ship a pattern, not an opinion

## Context and Problem Statement

What "no role logic in shipped code" forbids.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: "no role logic in shipped code" forbids code that enforces
specific role logic, not a generic mechanism over implementer data. A
shipped lookup of the actor's identifiers in an implementer's table, never
interpreting them, fits; hard-coded role names or role-based decisions
don't.

### Consequences

Not recorded in the source.

### Confirmation

No manifest entry: the decision limits what may be built, not what a module
guarantees.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/backup/object-authority-matrix-plan.md:53-56`.
The source's example of a fitting mechanism is the
home-built `MatrixAuthority`, which was not built (REPOSITORY-DEC-003).

Accepted by Marshall Sorenson on 2026-11-23.
