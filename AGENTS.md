# Agent instructions

For coding agents working in this repository. The rest of the house rules
(build, test, code style) are in `.claude/CLAUDE.md` when it is present.

## Before you start

- Read [assurance/README.md](assurance/README.md): the Assurance Ledger,
  covers and the evidence check.
- Before editing a package, get the brief for each file you will touch and
  for its package:

  ```sh
  pnpm exec assurance-ledger brief --ledger assurance \
    --locator ts:packages/<pkg>/src/<file>.ts --locator ts:packages/<pkg>
  ```

  `--changed` takes the locators from the files you have changed instead.

## Settled claims

The brief lists the claims settled in the ledger. Their text is binding, and
the ledger is its only copy (`assurance/REPORT.md` renders it).

- Never contradict, narrow or widen a settled claim. Propose a change
  instead: a finding that cites it, or a draft decision
  (`pnpm exec assurance-ledger new decision ...`, written to
  `assurance/drafts/`, which git ignores) handed to Marshall, who
  reviews and accepts it.
- Never run `assurance-ledger accept` and never write `acceptedBy`. Only
  Marshall accepts a decision.
- File proposals and findings as `agent` (`--by agent`), never as
  `marshall`: `by` names who made the statement. A human accepts what an
  agent drafts.
- Never edit, remove, reorder or insert before an existing file in
  `assurance/ledger/`: the ledger only grows at its end, and
  `pnpm assurance:check` fails on anything else.

## Tests

- A test that shows a claim holds declares it:
  `it('…', covers('REPOSITORY-SEC-001', async () => { … }))`, with `covers`
  from `@tsyche/assurance-ledger/covers`. Use `test.for`, not `it.each`, for
  a covered parametrized test.
- Cover only settled claims, or an open proposal by its own id
  (`covers('CRUD-INV-025.proposal', …)`). A cover of a withdrawn claim, an
  answered proposal or an unknown id fails the evidence check.
- A security claim is settled only with a cover that exercises it through
  the real component, not only a stub (a review rule, in
  [assurance/README.md](assurance/README.md#covers)).

## Before you finish

Run `pnpm assurance:check`, and `pnpm assurance:evidence` (it runs the unit
and e2e tests with the covers reporter and checks the covers). If the report
changed, run `pnpm assurance:evidence --update` and include the
`assurance/REPORT.md` diff. Read `assurance:check`'s output: it lists every
decision your change adds and the base it was checked against.

Run `pnpm review:check` too. It runs every gate, `pnpm assurance:check` and
`pnpm assurance:evidence` included, and stops at the first that fails.
