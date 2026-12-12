# Review protocol

What a reviewer is handed before reviewing a module with claims in the ledger. The reviewer starts
fresh, with no conclusions from the work under review, but with the ids: what the module
guarantees, what was decided and why, and what reviews have already found.

## 1. Load before reading the code

For the module in scope (`packages/<pkg>`):

- the brief, from the Assurance Ledger in `assurance/`, for the package and each file under
  review:

  ```sh
  pnpm exec assurance-ledger brief --ledger assurance \
    --locator ts:packages/<pkg> --locator ts:packages/<pkg>/src/<file>.ts
  ```

  It lists every settled claim that applies, with its binding text and the decision that
  settled it, the declined proposals, and the open ones;
- the ledger decisions the brief names, in `assurance/ledger/`: their `context` holds the
  reasoning and the options that were rejected;
- the module's section of `assurance/REPORT.md`: every `SEC`, `INV`, `FEAT` and `OVR` claim
  and open proposal, its status and the tests that cover it, the app options and adapter
  slots (open proposals labelled `option` and `adapter-slot`), and the findings already
  recorded, open or answered (notes and objections);
- the repository's `AGENTS.md`, and `.claude/CLAUDE.md` where present, whose rules bind every
  module.

How the ledger works and what each status needs is in [the README](README.md#the-ledger).

An `ae-forgotten-export` warning on a subpath's API report for a symbol the package's `.` entry
point exports is not a finding (SHARED-DEC-016).

## 2. Every finding cites an id or is labelled new

Each finding names the claim (or the open proposal's entry id), ledger decision or finding
(`FND`) it is about.
A finding that matches one already in the ledger cites that `FND` instead of restating it. A
finding with nothing to cite is labelled **new**.

## 3. Settled is binding

A claim is settled when a ledger decision settles it. An entry not yet settled is an open
proposal labelled `observed` or `candidate` (`ext.rockets.status`). The finding's action
depends on the status of what it cites:

| Cites | The reviewer may propose |
| --- | --- |
| a settled claim, or a ledger decision | a **reopen request** only, with evidence: a `file:line`, a failing case, or a source. Never a fix. |
| an `observed` proposal | a fix |
| a `candidate` proposal, or nothing (**new**) | a fix, or that the proposed text is wrong |
| an open finding | nothing new: cite it (section 2) |
| an answered finding | a reopen request only, with evidence, against the decision that answered it |

A reopen request cites the claim and the ledger decision that settles it now (the brief shows
it). It says what changed or what was missed, not that the decision was wrong in general. The
maintainer decides whether it reopens, by a new ledger decision.

A finding cites every settled claim or ledger decision its proposal would change, not only
the one it starts from. A proposal that narrows, widens or contradicts a settled claim it
doesn't cite as a reopen request is counted as a re-raise of that claim.

## 4. Misuse is not a finding

An implementer or adapter author using the module wrongly is not a finding when the failure
is closed: the call is refused, startup fails, or nothing is written. Proposing a guard that
only turns one refusal into another earlier refusal re-raises this rule. A misuse that fails
silently, losing data or returning or storing wrong data with no error, may be a finding.

- Not a finding: an entity declared governed whose authority provider was never registered.
  The application fails to start, so the mistake shows before any call.
- May be a finding: an adapter that drops a column it doesn't support from a write, instead
  of refusing it. The write succeeds, and the row is stored without that value.

## 5. Security wins

A `SEC` claim holds unless a registered `OVR` claim relaxes it. A finding never proposes
weakening a `SEC` to make a feature work, and never proposes a fix that relaxes a `SEC` test.
Changing either needs a ledger decision.

## 6. Security findings stay out of the review

A finding that could help someone attack an application built on the module is a security
finding. The reviewer writes each one only to the untracked file named in the prompt, never
into the review output, the Assurance Ledger, a decision or a commit
message. The review output doesn't
describe them. It ends with one line giving how many were written to that file.

## 7. Output format

A walkthrough of the module's code in chunks, each a coherent piece of up to about 600 lines,
in an order where each chunk builds only on those before it. Each chunk lists:

- **Files:** the paths it covers;
- **What:** what the code does, in a few bullets;
- **Claims:** the claim ids it implements;
- **Findings:** the chunk's findings, numbered across the whole review.

Each finding gives:

1. **Severity:** `CRITICAL`, `HIGH`, `MEDIUM` or `LOW`;
2. **Cites:** the id (section 2), or **new**;
3. **Claim:** one distinct claim; two claims are two findings;
4. **Evidence:** `file:line`, a failing case, or a source;
5. **Proposed action:** a fix, a reopen request, or a test to add, as section 3 allows.

`LOW` findings not worth acting on are still listed, one numbered finding per claim.
