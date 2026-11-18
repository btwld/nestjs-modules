---
id: REPOSITORY-DEC-024
status: accepted
date: 2026-11-15
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-019
  - REPOSITORY-FEAT-034
---

# Domain verbs narrow writes

## Context and Problem Statement

How a domain operation is decided, as distinct from the write it makes.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: the aggregate checks state, and the authority checks the
actor for the domain verb. The module's repository method per domain
operation passes `action` (for example `'void'`) in its write options
(`RepositoryWriteOptions`). The write is decided as its own action AND that
verb, columns included, so the verb can only narrow it.

### Consequences

Not recorded in the source.

### Confirmation

REPOSITORY-SEC-019 and REPOSITORY-FEAT-034, accepted in this record. Their
covering tests are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked):
`.claude/backup/plans/branch-followup-handoff.md:220-223, 237-241`. Mined as
BFH-06.

For a domain verb with no write (`approve`, `export`), nestjs-core provides
`assertAuthority`, which throws `AuthorityActionRefusedException`
(`AUTHORITY_ACTION_REFUSED_ERROR`, a 403). The DDD reference shows the
repository-method pattern.
