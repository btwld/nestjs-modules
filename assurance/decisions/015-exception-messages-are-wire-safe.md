---
id: SHARED-DEC-015
status: accepted
date: 2026-11-20
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-SEC-028
  - REPOSITORY-SEC-076
  - CRUD-SEC-017
  - CRUD-SEC-018
  - CRUD-SEC-020
  - ACCESS-SEC-018
  - ACCESS-SEC-023
  - AUTHN-SEC-063
  - AUTHN-SEC-045
  - AUTHN-SEC-046
---

# An exception's message is wire-safe; its context is for logs

## Context and Problem Statement

What an exception may hold in its message, its safe message and its context, given
that an exception filter may send either message.

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: an exception's `message` and `safeMessage` are both wire-safe: either
may be sent, so neither holds internal detail (class or table names, driver messages,
schema issues). Its `context`, including `originalError` and `databaseMessage`, is
for logs only and is never sent by a filter.

It covers the exceptions a call can raise, outside federation. Startup refusals,
thrown before any request, and the federated read path are not covered.

### Consequences

- First applied in CRUD: `CrudQueryException` names the entity key, carries a
  generic `safeMessage`, and keeps the wrapped error on `originalError` (`bf1ed495`).
- The repository and its adapters name the entity key the repository was registered
  under in every such message, and keep the entity's class in the context
  (`entityName`): `28e59175`, `70d11470`, `080d6d7d`, `90591c88`, `c40f291c`,
  `cbe29bc1`. A database's own text, the properties a result held that nothing asked
  for, and the scope columns a join leaves out are in the context only.

### Confirmation

REPOSITORY-SEC-028, REPOSITORY-SEC-076, CRUD-SEC-017, CRUD-SEC-018 and CRUD-SEC-020,
accepted, with their covering tests in each package's `assurance/manifest.lock.md`.
Each message is checked as an exception filter that sends `message` would send it:

- `packages/nestjs-repository/src/__tests__/entity-key-message.spec.ts`, every
  refusal the repository raises on a call, on entities whose class differs from
  their key;
- the result checks in `src/repository/__tests__/result-check.spec.ts` ("sends no
  name of a hidden column the driver returned"), the adapter errors in
  `src/repository/__tests__/repository-adapter.spec.ts` ("sends, through find, no
  database name or text in a database error's message"), and the refused commit in
  `src/transaction/__tests__/transaction-manager.spec.ts`;
- the adapters' refusals, through the conformance suite's `assertRefusedNamingKey`
  (`src/conformance/sections/writes.section.ts`, `transactions.section.ts`), run by
  every adapter on every database.

## Pros and Cons of the Options

Not recorded in the source.

## More Information

Source (local, untracked): `.claude/plans/v8-decisions-and-invariants-plan.md:386-387`;
commit `bf1ed495`.

Accepted by Marshall Sorenson on 2026-11-23, once the repository and its adapters
followed it.

`affects` gained ACCESS-SEC-018 and ACCESS-SEC-023 on 2026-11-24, when access control
was extracted.

`affects` gained AUTHN-SEC-063 on 2026-11-25, when authentication was extracted.

`affects` gained AUTHN-SEC-045 and AUTHN-SEC-046 on 2026-11-28, when the
authentication router stopped echoing the provider and the provider guard's
error.
