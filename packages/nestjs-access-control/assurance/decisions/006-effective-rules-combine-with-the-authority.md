---
id: ACCESS-DEC-006
status: accepted
date: 2026-11-24
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-INV-002
  - ACCESS-FEAT-018
---

# Effective rules combine with the authority

## Context and Problem Statement

`effectiveRules` shows a caller what they may do. Which rules does it
return under an authority?

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: an authority may expose `rulesFor`. Outside `except`,
`effectiveRules` returns the authority's allows plus every deny; inside
`except`, the actor's own rules. Each rule is a copy holding only
`action`, `subject`, `fields` and `inverted`. A custom authority without
`rulesFor` keeps the actor's own rules, documented.

### Consequences

Not recorded in the source.

### Confirmation

ACCESS-INV-002 and its covering tests in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/plans/branch-followup-handoff.md:203-207, 242-244`.

Decided by Marshall Sorenson on 2026-11-15. Accepted on 2026-11-24.
