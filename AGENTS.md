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
  `assurance/drafts/`) handed to Marshall, who reviews and accepts it.
- Drafts are committed, so write them as public text. Don't edit, delete
  or `append` a draft someone else made unless asked to.
- Never run `assurance-ledger accept` or `reject`, never pass
  `--principal`, and never write `acceptedBy` or `approvedBy`. Only
  Marshall accepts a decision, sponsors a proposal or rejects one.
- Draft proposals and findings as `agent` (`--by agent`), never as
  `marshall`: `by` names who made the statement. An agent may `append` a
  finding; it hands a proposal's draft to Marshall, who appends it.
- Never edit, remove, reorder or insert before an existing file in
  `assurance/ledger/`: the ledger only grows at its end, and
  `pnpm assurance:check` fails on anything else.

## No role logic in shipped code

Packages ship the mechanism, and the app supplies the rules. Never hard-code
a role name, decide by role, or ship authority rows or role presets. A
generic lookup of the actor's identifiers in the app's own data is fine, as
long as the code never interprets them. Role checks belong only in README
examples and `examples/`.

## Tests

- A test that shows a claim holds declares it:
  `it('…', covers('REPOSITORY-SEC-001', async () => { … }))`, with `covers`
  from `@tsyche/assurance-ledger/covers`. Use `test.for`, not `it.each`, for
  a covered parametrized test.
- Cover only settled claims, or an open proposal by its own id
  (`covers('<CLAIM-ID>.proposal', …)`). A cover of a withdrawn claim, an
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
