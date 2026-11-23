---
id: SHARED-DEC-009
status: accepted
date: 2026-11-13
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-036
---

# One rule syntax for both layers; possession dropped

## Context and Problem Statement

What syntax the repository's and access control's rules use, given two
separate layers (SHARED-DEC-008).

## Decision Drivers

- "Separate layers, but the syntax is the same" (Marshall Sorenson).

## Considered Options

- Keep possession (own/any).
- Drop possession; ownership is row scope.

## Decision Outcome

Chosen option: one rule type and one validator in nestjs-core
(`AuthorityRuleInterface`, `authorityRuleProblems`; plain JSON, no CASL
import), with a bare-verb `action`, `subject`, `fields?`, `inverted?` and
`reason?`. `CaslAuthority` validates what `rulesFor` returns, and access
control's rules are the same type. Only the meaning of `fields` differs: an
exact column in the repository, an API path covering children in access
control.

- The `manage` and `all` wildcards are refused in both layers.
- Possession is dropped: there is no own or any. Ownership is row scope (the
  implementer's resolver, for example clerks scoped to
  `{ ownerId: actor.userId }`). Removed: `PossessionEnum`, the `:any` and
  `:own` actions, `own-unchecked`, `@AccessControlOwnInHandler`, the query
  service's own path, "any before own" ordering, and own-based response
  filtering.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-036, accepted, with its covering tests in
`packages/nestjs-repository/assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/backup/branch-review-guide.md:244-262`.

The source also has a deny's `reason` mean the decision still pending (the
gate) in both layers; that was later replaced by `pending` (SHARED-DEC-014),
and `reason` now explains a final deny.

Accepted by Marshall Sorenson on 2026-11-23.
