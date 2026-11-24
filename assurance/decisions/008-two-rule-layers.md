---
id: SHARED-DEC-008
status: accepted
date: 2026-11-13
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-036
  - ACCESS-SEC-028
  - ACCESS-SEC-040
  - ACCESS-SEC-041
  - ACCESS-SEC-042
---

# Two rule layers: storage names and API names

## Context and Problem Statement

A review finding (MEDIUM): the repository and access control had two rule
dialects.

## Decision Drivers

- "Two layers, documented" (Marshall Sorenson).

## Considered Options

- Access control adopts column names.
- Two layers, each naming what it governs.

## Decision Outcome

Chosen option: "Two layers, each naming what it governs".

- Repository rules name storage: the entity and its columns.
- Access-control field rules name the API: the resource and the request and
  response body paths, which a mapper may rename or nest.
- With an authority, data rules are written once, in the authority.
  Access-control field rules are for API-only concerns (computed fields,
  non-entity DTOs, nested shapes) and can only narrow.
- No engine change: the split is made explicit in both READMEs ("Sharing
  Rules with the Repository" in access control, "Object Authority" in the
  repository) and in `examples/shared-rules`.

### Consequences

- CRUD query params (filter, sort, search) are column names checked against
  access-control API paths, a real collision under renames, to be examined
  with access control's slice.

### Confirmation

REPOSITORY-SEC-036, accepted, with its covering tests in
`packages/nestjs-repository/assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Access control adopts column names

- Bad, because API paths may be renamed or nested by a mapper.

## More Information

Source (local, untracked): `.claude/backup/branch-review-guide.md:233-243`.

Accepted by Marshall Sorenson on 2026-11-23. The consequence was not examined
with CRUD; it moved to access control's slice.

`affects` gained ACCESS-SEC-028, SEC-040, SEC-041 and SEC-042 on
2026-11-24, when access control was extracted. How the consequence was
examined there is recorded in access control's own record for it.
