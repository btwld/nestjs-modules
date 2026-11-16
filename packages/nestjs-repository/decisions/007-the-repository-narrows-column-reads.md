---
id: REPOSITORY-DEC-007
status: proposed
date: 2026-11-10
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects: []
---

# The repository narrows column reads; it never strips results

## Context and Problem Statement

How the repository applies the columns the authority allows a caller to
read.

## Decision Drivers

- "Extras throw" must still hold for results.

## Considered Options

- Narrow the query before the adapter.
- A refusal that doesn't distinguish an unknown column from an unreadable
  one (discussed 2026-11-13).

## Decision Outcome

Chosen option: "Narrow the query before the adapter".

- The default selection narrows to readable columns before the adapter. This
  is query narrowing, not result stripping, so "extras throw" still holds.
- An explicit `select` of an unreadable column is a 403.
- `where`, `order` and joins on unreadable columns refuse, since filtering
  would reveal their values.
- Write results narrow to readable columns the same way.
- Access control's response filter stays silent.
- An unknown column gets the same 403 as an unreadable one, for restricted
  actors (2026-11-13).

### Consequences

- Naming an unreadable column in `select`, `where` or `order` is a 403,
  which tells the caller the column exists, while selecting nothing narrows
  silently.

### Confirmation

None yet: the repository manifest has no entries.

## Pros and Cons of the Options

### A refusal that doesn't distinguish unknown from unreadable

Closed on 2026-11-13 with no code change. The standards cited were RFC 9110
(400, 403, and 404 to hide), Google AIP-211 (permission before existence)
and OWASP API3:2023.

## More Information

Sources (local, untracked):
`.claude/backup/object-authority-matrix-plan.md:261-266` and
`.claude/backup/branch-review-guide.md:270-277`. Mined as OAM-15. Decided by
the user on 2026-11-10 and re-confirmed on 2026-11-13.
