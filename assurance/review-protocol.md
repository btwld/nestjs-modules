# Review protocol

What a reviewer is handed before reviewing a module that has a manifest. The reviewer starts
fresh, with no conclusions from the work under review, but with the ids: what the module
guarantees, what was decided and why, and what reviews have already found.

## 1. Load before reading the code

For the module in scope (`packages/<pkg>`):

- the manifest, `src/manifest.ts`, and its rendered lock, `assurance/manifest.lock.md`: every
  `SEC`, `INV`, `FEAT` and `OVR` entry, its status and the tests that cover it;
- every decision record the manifest cites (`decidedIn`, and `affects` in each record), in
  `assurance/decisions/` and the root `assurance/decisions/`;
- the findings ledger, `assurance/findings.json`: what is already open, fixed or settled;
- the repository's `CLAUDE.md`, whose rules bind every module.

An `ae-forgotten-export` warning on a subpath's API report for a symbol the package's `.` entry
point exports is not a finding (SHARED-DEC-016).

## 2. Every finding cites an id or is labelled new

Each finding names the manifest entry, decision record or ledger finding (`FND`) it is about.
A finding that matches one already in the ledger cites that `FND` instead of restating it. A
finding with nothing to cite is labelled **new**.

## 3. Accepted means decided

The finding's action depends on the status of what it cites:

| Cites | The reviewer may propose |
| --- | --- |
| an `accepted` entry, or an accepted record | a **reopen request** only, with evidence: a `file:line`, a failing case, or a source. Never a fix. |
| an `observed` entry | a fix |
| a `candidate` entry, or nothing (**new**) | a fix, or that the entry's statement is wrong |
| a `settled` ledger finding | a reopen request only, with evidence, as for an accepted record |

A reopen request says what changed or what was missed, not that the decision was wrong in
general. The maintainer decides whether it reopens.

A finding cites every accepted entry or record its proposal would change, not only the one it
starts from. A proposal that narrows, widens or contradicts an accepted entry it doesn't cite
as a reopen request is counted as a re-raise of that entry.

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

A `SEC` entry holds unless a registered `OVR` entry relaxes it. A finding never proposes
weakening a `SEC` to make a feature work, and never proposes a fix that relaxes a `SEC` test.
Changing either needs a decision record.

## 6. Security findings stay out of the review

A finding that could help someone attack an application built on the module is a security
finding. The reviewer writes each one only to the untracked file named in the prompt, never
into the review output, a ledger, a record or a commit message. The review output doesn't
describe them. It ends with one line giving how many were written to that file.

## 7. Output format

A walkthrough of the module's code in chunks, each a coherent piece of up to about 600 lines,
in an order where each chunk builds only on those before it. Each chunk lists:

- **Files:** the paths it covers;
- **What:** what the code does, in a few bullets;
- **Entries:** the manifest ids it implements;
- **Findings:** the chunk's findings, numbered across the whole review.

Each finding gives:

1. **Severity:** `CRITICAL`, `HIGH`, `MEDIUM` or `LOW`;
2. **Cites:** the id (section 2), or **new**;
3. **Claim:** one distinct claim; two claims are two findings;
4. **Evidence:** `file:line`, a failing case, or a source;
5. **Proposed action:** a fix, a reopen request, or a test to add, as section 3 allows.

`LOW` findings not worth acting on are still listed, one numbered finding per claim.
