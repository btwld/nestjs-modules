---
id: REPOSITORY-DEC-047
status: accepted
date: 2026-12-01
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-073
---

# Only forRoot binds and attaches a repository

## Context and Problem Statement

REPOSITORY-SEC-073, the startup checks on what a repository was bound and
attached with, stayed a candidate when REPOSITORY-DEC-037 accepted the rest
of the boot security entries. Its statement said what the checks refused,
but not who may bind a repository or attach its resolver and authority:
binding and attaching were public methods of the repository. Should the
entry be accepted, and on what statement?

## Decision Drivers

- The repository owns every check; a declaration an entity was registered
  with holds only if nothing but forRoot can bind and attach it.
- A startup check cannot compare an attachment with the declared instance
  when that instance is request-scoped and never built at startup.
- Each guarantee is stated in one entry (REPOSITORY-DEC-028): the startup
  refusal for an unregistered transaction factory is REPOSITORY-INV-034's.

## Considered Options

- Make binding and attaching package-private, have forRoot's attachments
  record the declaration they were made from, and accept SEC-073 stating
  both.
- Accept SEC-073 as written, with binding and attaching left public.

## Decision Outcome

Chosen option: the first. REPOSITORY-SEC-073 reads: "When the module
initializes, startup fails if the repositories were never bound, or if a
scoped entity's resolver or a governed entity's authority was not attached
by forRoot from its declaration, as when it depends on something
request-scoped. Only forRoot binds a repository or attaches its resolver and
authority." Accepted.

### Consequences

- Good, because the checks hold whether the declared resolver or authority
  is a singleton or request-scoped.
- Bad, because an adapter's tests can no longer bind a repository by hand;
  they boot it through forRoot.

### Confirmation

Built in commit `03d6be68`. Covers listed in `assurance/manifest.lock.md`:

- `src/__tests__/repository-attachment.spec.ts`: the binding and attaching
  methods are absent from the repository's type and instance, and no entry
  point exports a way to bind or attach; a resolver or an authority not
  attached by forRoot fails startup, where the declared one is
  request-scoped and where it is a singleton; forRoot's own attachments
  start.
- `src/row-scope/__tests__/row-scope-binding.spec.ts`: repositories never
  bound at startup, and a resolver request-scoped through a dependency,
  fail startup.
- `src/authority/__tests__/authority-binding.spec.ts`: an authority
  request-scoped through a dependency fails startup.

## More Information

Supersedes REPOSITORY-DEC-037's consequence that REPOSITORY-SEC-073 stays a
candidate; the rest of that record stands. Decided by Marshall Sorenson on
2026-12-01.
