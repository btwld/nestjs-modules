---
id: REPOSITORY-DEC-045
status: accepted
date: 2026-11-18
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-081
  - REPOSITORY-INV-017
---

# No write runs inside a read-only scope

## Context and Problem Statement

A read-only scope (`runReadOnly()`, `@Transactional({ readOnly: true })`)
promised that its writes would not persist, and kept that promise by rolling
back the transactions it held. A write in it still ran, and when no
transaction factory is registered there was no transaction to roll back, so
the write was stored.

## Decision Drivers

- A read-only scope keeps its promise without relying on a transaction.
- The repository opens no transaction of its own.

## Considered Options

- Refuse a repository write inside a read-only scope, whether or not a
  transaction exists.
- Refuse a read-only run when no transaction factory is registered.
- Keep the behaviour, and state the condition in REPOSITORY-INV-017 and in
  the warning logged when no factory is registered.

## Decision Outcome

Chosen option: "Refuse a repository write inside a read-only scope, whether
or not a transaction exists". Every repository write (`create`,
`createMany`, `update`, `replace`, `upsert`, `delete`, `deleteMany`,
`softDelete`, `restore`) called with a ctx in a read-only scope is refused
with `READ_ONLY_SCOPE_WRITE_ERROR` at its entry, before any decision or
read, the same way whether or not a transaction factory is registered.
Reads run as before. The scope still rolls back the transactions it holds.

### Consequences

- A read-only scope keeps writes out with no transaction factory registered.
- A cascade, an activity record or a hook writing through another
  repository with the caller's ctx is refused the same way.
- Breaking: code that wrote inside a read-only scope, relying on the
  rollback, now fails at the write.

### Confirmation

REPOSITORY-SEC-081, accepted in this record; its covers are in
`read-only-writes.spec.ts`. REPOSITORY-INV-017, observed, restated to name
the refusal. Both are listed in `assurance/manifest.lock.md`.

## More Information

Decided by Marshall Sorenson on 2026-11-18.
