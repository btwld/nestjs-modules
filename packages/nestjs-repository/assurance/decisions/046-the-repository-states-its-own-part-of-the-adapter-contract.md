---
id: REPOSITORY-DEC-046
status: accepted
date: 2026-12-01
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - REPOSITORY-FEAT-002
  - REPOSITORY-INV-032
  - REPOSITORY-SEC-078
  - REPOSITORY-FEAT-007
---

# The repository states its own part of the adapter contract

## Context and Problem Statement

Four entries stated, at least in part, what an adapter does. REPOSITORY-DEC-027
kept the contract-only entries `candidate`: the shipped conformance cases carry
no manifest covers, so nothing in the repository's own tests can cover what an
adapter runs. Under rule 6 of the repository's ground rules, the adapter
contract is the conformance suite's. Three of the four have a part that is the
repository's own, and the fourth is a promise the repository enforces whatever
the adapter does:

- REPOSITORY-FEAT-002 said a call joins the caller's transaction through
  `getOrStart`; the adapters call `getOrStart`, the repository never does.
- REPOSITORY-INV-032 said what an adapter's `register` returns; what the
  repository does with it is bind it.
- REPOSITORY-SEC-078 said an adapter runs the query it is handed exactly; what
  the repository does is hand it over.
- REPOSITORY-FEAT-007 says an adapter adds nothing of its own; the result
  check refuses anything it adds.

What should each state, and how is it decided?

## Decision Drivers

- Rule 6: the adapter contract is tested once, in the conformance suite, by
  each adapter's run; the repository tests only its own part.
- An entry is covered only by tests of what it states.

## Considered Options

- State the repository's own part of each, covered by the repository's specs;
  leave the adapter's part to future adapter manifests, covered by their
  conformance runs.
- Keep them `candidate` with no cover, as DEC-027 decided.

## Decision Outcome

Chosen option: the first.

- REPOSITORY-FEAT-002, a `wont`, reads: "The repository never opens a
  transaction scope or starts a transaction of its own; a call runs in the
  transaction the caller's scope holds, if any, and atomicity is the
  implementer's." Accepted.
- REPOSITORY-INV-032 reads: "RepositoryModule.forRoot() binds, under each
  entity's repository token, the repository its adapter's register provides,
  and registers the transaction factories the adapter returns." Observed.
- REPOSITORY-SEC-078 reads: "A read or count hands its adapter the checked
  select, where, order, join, skip, take and withDeleted unchanged, adding and
  dropping none." Accepted once its covers are approved.
- REPOSITORY-FEAT-007, a `wont`, keeps its wording and is accepted: whatever
  an adapter adds, a property that is not a selected own column or a joined
  relation is refused by the result check, REPOSITORY-SEC-009, which is
  accepted and covered.

The adapters' parts, `getOrStart`, what `register` returns, and running the
query exactly or refusing it, are future TYPEORM and DRIZZLE manifest entries
covered by their conformance runs.

### Consequences

- Good, because each entry states what the repository's own tests can show.
- Bad, because until the adapters have manifests, their parts are tracked only
  by their conformance runs and the backlog.

### Confirmation

Covers listed in `assurance/manifest.lock.md`:

- FEAT-002: `src/transaction/__tests__/no-own-transaction.spec.ts`, a write
  outside a transaction opens no scope and starts none, and one inside the
  caller's opens none of its own.
- INV-032: `src/__tests__/adapter-registration.spec.ts`, each entity's
  repository bound under its token, and the adapter's transaction factory used
  by the caller's scope.
- SEC-078: `src/repository/__tests__/read-options.spec.ts`, "the query a read
  hands the adapter", each option handed on unchanged by every read, and the
  ones a count takes by count.
- FEAT-007: REPOSITORY-SEC-009's covers.

## More Information

Supersedes REPOSITORY-DEC-025 for FEAT-002's wording, REPOSITORY-DEC-027 for
INV-032, SEC-078 and FEAT-007, and REPOSITORY-DEC-026 for SEC-078's wording;
the rest of each stands. Decided by Marshall Sorenson on 2026-12-01.
REPOSITORY-SEC-078 was accepted on 2026-12-01 after its covers' review, with
its wording made explicit: the checked query is the one its hooks and row
scope leave, and a call that gives no option reaches the adapter with none
added.
