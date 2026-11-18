---
id: REPOSITORY-DEC-003
status: accepted
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-FEAT-028
---

# `CaslAuthority` behind `optional/casl`, no home-built matrix engine

## Context and Problem Statement

The plan was to ship a home-built `MatrixAuthority`: a catalogue of actions,
actors and objects, rows that allow, deny or are unresolved, a
`validateMatrix` that lists every problem at once, governed revisions loaded
through an `AuthorityMatrixSource` port, one snapshot per request, and
`listUnresolved()` and `describe()`.

## Decision Drivers

- Don't reinvent the wheel.

## Considered Options

- A home-built `MatrixAuthority`, with `validateMatrix` and governed
  revisions.
- A thin `CaslAuthority` adapter over CASL.

## Decision Outcome

Chosen option: "A thin `CaslAuthority` adapter over CASL", because a
home-built engine reinvents the wheel.

- It ships behind an optional entry point,
  `@concepta/nestjs-repository/optional/casl`, with `@casl/ability` as an
  optional peer, lint-restricted to `src/casl/**`.
- Actor keys become CASL rules. Columns come from `permittedFieldsOf` over
  `request.columns`; all of them is `{ allow }`.
- The ability is cached per ctx and actor: one snapshot per call.
- Denies are sorted last, so deny wins. The field matcher is exact, with no
  wildcards.
- A rule with conditions is refused by `CaslAuthority`'s rule check
  (REPOSITORY-DEC-023): which rows a caller reaches is row scope's.
- There is no bespoke engine, `validateMatrix` or revision system:
  governance and storage (revisions, approvals) are the app's.
- The README shows how to write another adapter (Casbin or a hosted engine).

### Consequences

- Good, because access control's guard can share the same CASL rules.

### Confirmation

REPOSITORY-FEAT-028, accepted in this record. Its covering tests are listed
in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Built in commit `b96290eb` (`src/casl/casl-authority.ts`). Sources (local,
untracked): `.claude/backup/object-authority-matrix-plan.md:142-155,
343-365`, and a local note, `access-control-overhaul.md:55`, for "don't
reinvent the wheel".

The source also has a deny's `reason` become the gate; that was later
replaced by `pending` (SHARED-DEC-014). `CaslAuthority` later gained rule
validation (REPOSITORY-DEC-023).
