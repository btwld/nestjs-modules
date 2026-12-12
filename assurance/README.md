# The Assurance Ledger, covers and evidence

How the Rockets modules record what they guarantee, why, and what a review found, and how the
tests show it holds. Three things work together:

- **The Assurance Ledger** (`assurance/ledger.json`, `assurance/ledger/` and
  `assurance/config.mjs`): the only record of what was decided. Each guarantee is a *claim*,
  settled by a *decision* that Marshall accepted. A settled claim's text is binding. Proposals
  not yet decided, findings from reviews, and the app options and adapter slots each module
  declares are *statements* in the same ledger. See [The ledger](#the-ledger).
- **Covers** (`covers()` from `@tsyche/assurance-ledger/covers`): each test declares the claim
  ids it covers.
- **Evidence** (`pnpm assurance:evidence`): runs the tests, checks every cover against the
  ledger with the Rockets profile (`scripts/assurance/rockets-profile.mjs`), and holds
  `assurance/REPORT.md` to the result.

Where the ledger's first records came from is in [import/README.md](import/README.md).

A reviewer of a module is handed [the review protocol](review-protocol.md): what to load first,
how findings cite ids, and what each claim's status allows a finding to propose.

## Running the checks

**`pnpm review:check`** runs every gate, check-only, in this order, and stops at the first that
fails, printing the tail of its output and the path of its full log:

1. `pnpm lint`, where a warning fails too;
2. `pnpm lint:md`;
3. `tsc -b`;
4. `pnpm test:all`;
5. `pnpm assurance:check`;
6. `pnpm assurance:evidence`, without `--update`;
7. `pnpm api:check`.

`pnpm assurance:check`'s output is printed even when it passes, so the decisions since the
import and the base the change was checked against are always in front of the reviewer.
Nothing is fixed or updated: to rewrite the report or the API reports, run
`pnpm assurance:evidence --update` or `pnpm api:update` yourself and review the diff. Searching
the added lines for text that must not be committed stays a manual step before each commit.

**`pnpm assurance:check`** (`scripts/assurance-check.mjs`) is the review gate for the ledger
itself. It runs no tests and needs no build. The ledger is append-only: a record, once on the
target branch, is never edited, removed or reordered, and nothing is inserted before it. The
check runs the Assurance Ledger checker twice:

1. against the import head pinned in the script (`PINNED_IMPORT_HEAD`, also in
   `assurance/import/IMPORT_HEAD`): the first records are as imported;
2. against the ledger on the target branch (`--base-rev`): every record already merged is
   unchanged and in place, and the change only appends. The base is `ASSURANCE_BASE_REV` if
   set, else the merge base of `HEAD` with `ASSURANCE_TARGET` (default
   `origin/feature/version-8`, then `feature/version-8`). A base that can't be resolved, or a
   git error reading it, fails the check.

**Until the ledger is on `feature/version-8`, nothing anchors it but the import head.** Before
the first merge, the base has no ledger, so step 2 has nothing to compare: the check can only
prove that the imported records are as imported. Records added after the import head on the
branch that first merges the ledger are vouched for by Marshall's review of that merge, not by
the check. To keep that window to that one merge, a base with no ledger and a ledger with
records after the import head fails the check unless `ASSURANCE_ALLOW_UNANCHORED=1` is set: the
escape hatch for the first merge only, to be set by hand by whoever reviews it, never in CI.
From then on the base has a ledger and every merged record is anchored.

It also fails when every added decision doesn't carry an acceptance (see
[Making a decision](#making-a-decision)), when `assurance/import/IMPORT_HEAD` or
`assurance/import/pins.json` is missing or disagrees with the constants in the script, and when
a pinned file differs from its pin or a `scripts/assurance/*.mjs` (specs aside) has none. The
pinned files are the code the checks run: `assurance/config.mjs`,
`scripts/assurance/rockets-profile.mjs`, `scripts/assurance-evidence.mjs`,
`scripts/lib/code-lookup.mjs` and `scripts/lib/api-lookup.mjs`; after reviewing a change to one,
update its pin in both `pins.json` and the script. It prints every decision added since the
import (id, title, who accepted it) and the sha256 of `scripts/assurance-check.mjs` and
`scripts/lib/ledger-state.mjs`.

### CI

`.github/workflows/assurance.yml` has two jobs:

- **`gate`** (`pull_request_target`, `push`, `merge_group`) checks out only the base commit
  (the pull request's base sha, the push's previous commit, the merge group's base; no base,
  no run), installs the base's dependencies, and takes from the change only
  `assurance/ledger.json` and `assurance/ledger/`, as data (`git archive` of the change's
  commit). It then runs the base's `scripts/assurance-check.mjs` with `--base-rev <base>`. The
  script, config, profile, pins and checker are all the base's, so a change can't weaken the
  gate that judges it; a change to the gate takes effect once merged. Running on
  `pull_request_target` is safe here because no code from the change is checked out or run:
  its records are only parsed, as JSON, by the base's checker; the job has `contents: read`
  and keeps no credentials in its checkout. While the base has no gate yet (the change that
  adds it), the job says so and only `self` runs.
- **`self`** (`pull_request`) runs the change's own `pnpm assurance:check` (its pins and
  constants agree with its files) and `pnpm assurance:evidence`.

The gate holds only with these repository settings, on `feature/version-8` and `main`:

- both `assurance / gate` and `assurance / self` are required status checks;
- branches must be up to date before merging (or merges go through the merge queue), so the
  base the gate checked is the one merged onto;
- review from code owners is required (`.github/CODEOWNERS` names the owner of `assurance/`,
  the assurance and review scripts, `package.json`, `pnpm-lock.yaml`, the vitest configs,
  `AGENTS.md` and `.github/`);
- force pushes and deletions are blocked, and the rules apply to administrators too (no
  bypass).

A force push rewrites the base itself; only those settings prevent it.

**`pnpm assurance:evidence`** (`scripts/assurance-evidence.mjs`):

1. builds (`tsc -b`) and writes each entry point's API model (`api-report.mjs --model`), which
   the profile's API checks read;
2. deletes `assurance/.runs/`, then runs the unit tests and then the e2e tests under one
   `ASSURANCE_RUN_ID`, coverage off, each with `@tsyche/assurance-ledger/vitest-reporter`
   writing every case, its outcome and its covers into `assurance/.runs/unit.json` and
   `e2e.json` (git-ignored);
3. merges the two parts (parts from different runs are refused) and checks them against the
   ledger with the profiles in `assurance/config.mjs`, even after a failed test, so the result
   is complete;
4. renders the report and compares it with `assurance/REPORT.md`.

It fails on a failed test, on any evidence finding, or when `REPORT.md` differs.
`pnpm assurance:evidence --update` rewrites the report; review the diff before committing it.
`--run <file>...` checks run files already written (every part of one run) without running the
tests, and `--no-build` skips step 1. JUnit output (`pnpm test:ci`) is for CI display only.

**Docker covers don't count.** `pnpm test:docker` is local-only and needs Docker, so the
evidence check reads only the unit and e2e runs. Every claim that needs a cover must have one
from a unit or e2e test; a `covers()` in a docker spec is allowed but ignored.

**`pnpm api:check`** builds and regenerates every API report, and fails if one changed;
**`pnpm api:update`** rewrites them. A package opts in with one base config,
`packages/<pkg>/assurance/api-extractor.json`. `scripts/api-report.mjs` makes one report per
entry in the package's `exports` map, named by its `.d.ts` stem (`./optional/casl` →
`assurance/api/optional-casl.api.md`), so a new subpath gets a report with nothing to list. Each
run sees only that entry's `.d.ts`. Every API Extractor message, such as a type reachable from
the entry point but not exported from it, is written into the report rather than failing the
run, so the only failure is a changed report. The reports are generated, so `lint:md` skips
`**/assurance/api/*.md` and `assurance/REPORT.md`. Each run also writes the entry's model to
`dist/api-extractor/<stem>.api.json` (not committed); the profile looks API symbols up there,
not in the report text.

### Covers

```ts
import { covers } from '@tsyche/assurance-ledger/covers';

it('refuses a write naming an unknown column', covers('REPOSITORY-SEC-001', async () => { /* … */ }));
test.for(rows)('row %s', covers(['CRUD-INV-009', 'CRUD-FEAT-026'], async (row) => { /* … */ }));
```

- A cover names a settled claim (`REPOSITORY-SEC-001`), or an entry still open as a proposal
  (`CRUD-INV-009`: its `CRUD-INV-009.proposal` statement carries `ext.rockets.entry`, and the
  profile maps the entry id to it). Once a decision settles the claim, the same id covers the
  claim.
- The ids are recorded on the test before its body runs, so a failing test still reports them
  and a skipped one reports none. A malformed id, an id named twice, or an empty list throws
  when the test is defined. With `it.each` the wrapper gets no test context and throws: use
  `test.for` (or `it.for`).
- Only a passing case in the current run counts. A cover naming anything but a settled claim or
  an open proposal (a withdrawn claim, a declined or answered proposal, a decision, an unknown
  id) is an `invalid-cover` finding.

### The Rockets profile

`scripts/assurance/rockets-profile.mjs` (`rockets@0.1`) defines the Rockets vocabulary
(`ext.rockets`, [below](#the-rockets-vocabulary-extrockets)) and the rules over it. By default
an enforced settled claim needs a passing cover and no failing one, and nothing else does; the
profile adds:

- **R1.** An open entry proposal that is not a `candidate` needs a passing cover, unless its
  content is not enforced. A proposal with no status counts as `observed`.
- **V1–V3.** The vocabulary holds: every settled claim and every labelled or entry proposal has
  a known `kind`; an entry's id has its kind and it has a title; an entry proposal's status is
  `observed` or `candidate`; a label matches its content's kind; there is no unknown field. A
  FEAT's commitment is `will` or `wont`, and a `wont` is enforced exactly when it names
  `enforcedBy` (a refusal that enforces it): absence can't be tested, so a `wont` without one
  is settled with `enforced: false` and needs no cover. An option or adapter slot has every
  field, valid, and the module of its id.
- **P1.** A `SEC` or `OVR` is never `observed`: until a decision settles or declines it, it is
  a `candidate`.
- **P2.** An `OVR` relaxes a `SEC` of its own module, and a settled, enforced `OVR`'s relaxed
  `SEC` has a passing cover.
- **P3.** A FEAT's `boundedBy` names `SEC` or `INV` entries of its own module that are neither
  withdrawn nor declined.
- **P4.** An option classified `feature-switch` or `override` names a FEAT or OVR of its
  module, and an `OVR`'s `option` is an option of its module.
- **P5.** `dependsOn` (the claim field, plus `ext.rockets.dependsOn` for entries not yet
  settled) names no entry of its own module, and only entries of other modules that are
  settled or `observed`.
- **P6.** Every subject of a settled claim and of an open proposal, and every `enforcedBy`,
  resolves in the working tree: `ts:<file>#<Symbol[.member]>` to a top-level declaration (and
  member) in that file, `ts:<dir or file>` and `file:<path>` to something that exists. Any
  other scheme does not resolve.
- **P7.** Each adapter slot's symbol is in the API model of its entry point.
- **F1–F3.** A finding has a known kind and a [fingerprint](#fingerprints) with a known
  assertion; no two findings share one. An open finding's fingerprint, `about` and
  `ext.rockets.cites` agree, a located fingerprint's symbol is in the API model of its entry
  point, and a reopen request opposes a settled claim. An answered finding is history and is
  held only to its grammar and uniqueness.

Marshall settles a `SEC` only when at least one of its covers exercises its central claim
through the real component (the module's own ability, `CaslAuthority`, a real repository
adapter, and so on), not only through a stub or a predicate. One without such a cover stays a
candidate until it gains one. That is a review rule, not code.

### The report

`assurance/REPORT.md` is generated from the ledger and the covers run, grouped by
`ext.rockets.kind`, and committed like an API report: every claim with its status, enforced
flag, latest settling decision, subjects, `dependsOn`, text and the cases that cover it; then
the open proposals with their labels and covers, the declined proposals, and the notes and
objections (findings). It holds no run id or time, so it changes only when the ledger or the
covers do. A reworded claim, a new decision, or a covering test renamed or deleted shows up as
a diff.

## The ledger

`assurance/` holds one ledger for the repository, namespace `rockets`. Every change is a new
record appended to `assurance/ledger/`; no record is ever edited. The format is the Assurance
Ledger spec; the checker and the authoring tools are `@tsyche/assurance-ledger`
(`pnpm exec assurance-ledger`).

- A **claim** has an id such as `REPOSITORY-SEC-014`. Its content is its `text`,
  `consequence`, `subjects` (the code it is about, as `ts:` locators, at least one while it is
  enforced), `enforced` and `dependsOn`; `ext.rockets` holds the Rockets vocabulary below.
- A **decision** settles claims, answers statements, or both, and carries its reasoning as
  `context` (written from [template.md](template.md)). The checker requires every added
  decision to carry an acceptance by a human on the roster whose digest matches the record.
  That is attribution, not proof: anyone can write the field. The guarantee that Marshall
  accepted a decision is his approving review of the pull request that adds it.
- A **statement** is what someone said about a claim: a proposal (`proposes`), a finding
  (`notes`, or `opposes` for an objection to a settled claim), or support. A statement relayed
  from outside the ledger names its `origin` and the principal that relayed it in `via`.

### The Rockets vocabulary (`ext.rockets`)

On a claim's content (or a proposal's proposed content):

| Field | Meaning |
| --- | --- |
| `kind` | `SEC`, `INV`, `FEAT`, `OVR`; `STD` for a standard; `option` or `adapter-slot` |
| `title` | A short name (entries) |
| `commitment` | FEAT: `will` or `wont` |
| `enforcedBy` | `wont` FEAT: the refusal that enforces it, as a `ts:` locator; only then is the `wont` enforced |
| `boundedBy` | FEAT: the `SEC` and `INV` ids of its module that limit it |
| `relaxes`, `option` | OVR: the `SEC` it relaxes and the option path that switches it on |
| `asvs` | SEC: the ASVS requirement it meets |
| `dependsOn` | Ids of other modules' entries not yet settled (settled ones go in the claim's `dependsOn`) |
| option fields | `module`, `package`, `path`, `absentMeans`, `classification` (`unclassified`, `feature-switch`, `override`), `entry` (when classified) |
| adapter-slot fields | `module`, `package`, `name`, `symbol`, `entryPoint`, `conformance`, `implementations` |

On a proposal statement: `entry` (the id it will be settled under) and `status` (`observed` or
`candidate`), or `label` (`option`, `adapter-slot`). On a finding: `kind` (`stale-doc`,
`contradiction`, `untested-guarantee`, `gap`, `api-change`, `reopen-request`) and, when what it
cites is an entry that is not a settled claim, `cites`; a settled claim is the statement's
`about`. A finding's fingerprint is the spec's `ext.assurance.fingerprint`.

### What is binding

A settled claim's `text` is binding. There is no copy of it next to the code: read it in the
brief or in `REPORT.md`. To change it, settle the claim again with a new decision. An open
proposal's text is not binding and may be replaced by a new proposal.

### Status

| Status | When | Needs |
| --- | --- | --- |
| settled | a decision settles the claim, `enforced` | a passing cover |
| settled, not enforced | `enforced: false` (a `wont` with no `enforcedBy`, a standard not yet in force) | nothing; listed as untested |
| observed | open proposal, `ext.rockets.status: observed` | a passing cover (R1), unless not enforced |
| candidate | open proposal, `ext.rockets.status: candidate` | nothing; listed as untested |
| declined | a decision declined the proposal | nothing; the id is never reused, and a cover of it is invalid |
| withdrawn | a decision withdrew the claim | nothing; a cover of it is invalid |

Options and the adapter slot are open proposals labelled `option` and `adapter-slot`, with
`enforced: false`. They need no cover; the profile holds them to the entries they name (P4, P7).

### Getting a brief

Before changing a package, get the brief for the files you will touch: every settled claim
whose subjects match, with the decision that settled it; the declined proposals; and the open
ones.

```sh
pnpm exec assurance-ledger brief --ledger assurance \
  --locator ts:packages/<pkg>/src/<file>.ts --locator ts:packages/<pkg>
```

Pass both the file and its package: a claim about the whole package only matches the package
locator. `--changed [--base <rev>]` takes the locators from the changed files instead.

### Making a decision

Only Marshall accepts a decision. Drafts are written with the CLI into `assurance/drafts/`,
which the loader ignores, reviewed in a pull request, and added as the next numbered file:

1. Write each new claim's content as a JSON file (`text`, `consequence`, `subjects`,
   `enforced`, `ext.rockets`), or take an open proposal's content.
2. Draft the decision. For example, settling a new claim and an open proposal, and answering
   the proposal:

   ```sh
   pnpm exec assurance-ledger new decision --ledger assurance --id REPOSITORY-DEC-048 \
     --title "<the problem and the chosen answer>" \
     --settle REPOSITORY-SEC-082=sec-082.json \
     --settle REPOSITORY-INV-010=proposal:REPOSITORY-INV-010.proposal \
     --answer "REPOSITORY-INV-010.proposal=accepted:covered by a failing-scope test"
   ```

   - `id`: `<MODULE>-DEC-NNN`, the next number the module hasn't used (`ROCKETS-DEC-NNN` for a
     repository-wide decision). A claim id is new, or the id of the entry a proposal stands
     for; ids are never reused.
   - `--withdraw <CLAIM>` withdraws a settled claim. For a claim already settled, the draft
     fills `supersedes` from the ledger and writes `because` from `--because`, or a
     `TODO(assurance-ledger)` placeholder to replace.
   - Add the narrative as `context`, written from [template.md](template.md), by editing the
     draft. Edit any `because` that should say more than the shared one.
3. Proposals and findings are drafted the same way and appended without an acceptance:

   ```sh
   pnpm exec assurance-ledger new proposal --ledger assurance --id CRUD-INV-033.proposal \
     --by agent --content inv-033.json --reason "CrudService.list does this today"
   pnpm exec assurance-ledger new finding --ledger assurance --id CRUD-FND-070 --by agent \
     --stance notes --about CRUD-SEC-001 --content "<what was found>" \
     --fingerprint "CRUD-SEC-001|doc-claim"
   pnpm exec assurance-ledger append --ledger assurance --draft assurance/drafts/CRUD-FND-070.alr.json
   ```

   A proposal that stands for a new entry gets `ext.rockets.entry` (the id it will be settled
   under) and `ext.rockets.status` by editing the draft; a finding gets `ext.rockets.kind`.
   `--about` names a settled claim; a finding about an open proposal's entry names it in
   `ext.rockets.cites` instead. `by` names who made the statement and must be on the roster:
   an agent files as `agent` (the `agent` principal, added by ROCKETS-DEC-001), never as
   `marshall`; Marshall's own statements are `--by marshall`. A human accepts what an agent
   drafts.
4. Marshall accepts the decision:

   ```sh
   pnpm exec assurance-ledger accept --ledger assurance \
     --draft assurance/drafts/REPOSITORY-DEC-048.alr.json --principal marshall
   ```

   `accept` refuses a draft with a placeholder, or one that would make the ledger fail its
   check. It adds `acceptedBy` with the decision's digest, writes
   `assurance/ledger/NNNN-<domain>-<slug>.alr.json` and deletes the draft.
5. Run `pnpm assurance:check` and `pnpm assurance:evidence --update`, and commit the record with
   the report diff.

An agent may draft a decision, but never runs `accept` and never writes `acceptedBy`. A file in
`assurance/ledger/` is never edited once merged. A decision that turns out wrong is corrected by
a later decision that supersedes it for the claims concerned.

### Decisions and claims

One decision can settle many claims, for example a batch accepting a module's first `SEC`
claims. Supersession is per claim: settling one claim again leaves the earlier decision in
force for its other claims.

To **reopen one claim** (say `REPOSITORY-SEC-004`), draft a decision that settles it with its
new content and `because`. Until it is accepted, the claim stays settled as it was. To withdraw
a claim instead, use `--withdraw`.

A **declined FEAT** and a **settled `wont` FEAT** mean different things. A settled `wont` is a
protected promise *not* to build something: a finding asking for it is a reopen request, never
an implementation. A declined FEAT is a proposal declined as a commitment either way, so a later
finding about it is handled normally. Its id is never reused.

A FEAT's **`boundedBy`** lists the `SEC` and `INV` entries that limit what the feature may do,
for example an upsert bounded by the data-in checks and the row-scope pre-check. It names only
ids of its own module (P3). A bound is not a cover: an `observed` FEAT still needs its own test
asserting that the feature succeeds. Settling a FEAT doesn't settle its bounds, nor the
reverse.

A claim's **`dependsOn`** lists entries of *another* module it relies on, for example a CRUD
guarantee that holds because the repository refuses something. It names only ids of another
module, each settled or `observed` (P5). A dependency is not a cover, and its tests stay in its
own package.

### Writing a decision from existing material

When a decision's `context` is written from a plan, a review or a commit rather than as a new
decision:

- it holds only what the source records. A section the source doesn't cover (options, drivers,
  pros and cons, consequences) says "Not recorded in the source"; reasoning isn't reconstructed;
- *More Information* cites the source as `<file>:<lines>` or a commit, never an internal
  review number;
- client names, client systems and client requirement ids are left out.

## Findings

A finding is a ledger statement: a `notes` statement about a claim (`about`), about an open
proposal's entry (`ext.rockets.cites`) or about none, or an `opposes` statement, an objection
to a settled claim. It holds **non-security findings only**. A security finding goes to a GitHub
private security advisory, and nothing about it is committed until it is fixed; a fixed one
becomes a `SEC` claim with a test. A finding may name what it is based on in `examined`.

A finding stays open until a decision answers it; the answer's reason says what the decision
concluded. A request to reopen a settled claim is an `opposes` statement about it (kind
`reopen-request`), open until a decision settles the claim again or declines the request.

### Fingerprints

A fingerprint is a readable string, never a hash, and never includes wording, reviewer or date.

1. **The finding names an entry** (`about` or `cites`): `<entry id>|<assertion>`, e.g.
   `REPOSITORY-SEC-004|refuses`.
2. **It names none:** `<MODULE>|<entry point>:<Symbol>[#member]|<assertion>|<subject>`, e.g.
   `REPOSITORY|.:FederationReader#constructor|api-change|RepositoryRegistryService`.
   - The symbol is the **outermost public** one: the exported symbol a consumer calls that
     reaches the behaviour. It must appear in that entry point's API report.
   - The subject is the first of these that applies, and only that one: for an `api-change`
     about a type the entry point reaches but doesn't export, that type's name; the errorCode,
     the option path, the column role (`own`, `relation`, `scope`), the doc file. Empty when
     none applies.
3. **Assertions:** `refuses`, `allows`, `returns`, `persists`, `reports`, `throws-code`,
   `doc-claim`, `untested`, `api-change`.

`new finding --fingerprint` refuses (and prints the existing id) when an open statement or a
draft already has the fingerprint. A finding that matches an open one is not new: cite it. When
a symbol is renamed or removed, a new finding uses the symbol that now carries the behaviour.
