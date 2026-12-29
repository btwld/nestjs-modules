# The Assurance Ledger, covers and evidence

How Bitwild's NestJS modules record what they guarantee, why, and what a review found, and how the
tests show it holds.

- **The Assurance Ledger** (`assurance/ledger.json`, `assurance/ledger/`) is the only record of
  what was decided. A guarantee is a *claim*, settled by a *decision* Marshall accepted; a
  settled claim's text is binding. Proposals, findings and objections are *statements* in the
  same ledger. The format is the Assurance Ledger spec; the tools are `@tsyche/assurance-ledger`
  (`pnpm exec assurance-ledger`), configured by `assurance/config.json`.
- **Covers** (`covers()` from `@tsyche/assurance-ledger/covers`): each test declares the claim
  ids it covers.
- **Evidence** (`pnpm assurance:evidence`): runs the tests, checks every cover against the
  ledger, and holds `assurance/REPORT.md` to the result.

Nothing outside the ledger restates it. To know what holds, read the ledger through a
[brief](#getting-a-brief) or `assurance/REPORT.md`, which is generated from it.

A reviewer of a module is handed [the review protocol](review-protocol.md).

## Running the checks

**`pnpm review:check`** runs every gate, check-only, in this order, and stops at the first that
fails, printing the tail of its output and the path of its full log: `pnpm lint` (a warning
fails too), `pnpm lint:md`, `tsc -b`, `pnpm test:all`, `pnpm assurance:check`,
`pnpm assurance:evidence` and `pnpm api:check`. Nothing is rewritten: to update the report or
the API reports, run `pnpm assurance:evidence --update` or `pnpm api:update` and review the diff.
Searching the added lines for text that must not be committed stays a manual step.

**`pnpm assurance:check`** checks the ledger itself; it runs no tests and needs no build. The
ledger is append-only: a record already on the target branch is never edited, removed or
reordered, and nothing is inserted before it. It checks the change against the ledger at the
merge base with `origin/main` (else `main`); `pnpm assurance:check --target <branch>` checks
against another. It lists the decisions the change adds, with who
accepted each.

**`pnpm assurance:evidence`** runs the unit and then the e2e tests, coverage off, each with the
covers reporter, checks the run against the ledger, and compares the generated report with
`assurance/REPORT.md`. It fails on a failed test, on any evidence finding, or when the report
differs; `pnpm assurance:evidence --update` rewrites the report. The evidence check also requires
every subject of a settled, enforced claim to exist in the working tree (file, directory,
package, or a declaration and its member), and lists what it couldn't check.

**Docker covers don't count.** `pnpm test:docker` is local-only, so the evidence run is only the
unit and e2e tests. A claim that needs a cover needs one from a unit or e2e test; a `covers()` in
a docker spec is ignored.

**`pnpm api:check`** builds and regenerates every API report, and fails if one changed;
**`pnpm api:update`** rewrites them. A package opts in with one base config,
`packages/<pkg>/api/api-extractor.json`; `scripts/api-report.mjs` makes one report per entry in
the package's `exports` map, next to the config, named by its `.d.ts` stem (`./optional/casl` →
`api/optional-casl.api.md`). Every API Extractor message, such as a type reachable from
the entry point but not exported from it, goes into the report, so the only failure is a changed
report. The reports are generated, so `lint:md` skips them.

### CI

Two workflows call `@tsyche/assurance-ledger`'s reusable workflow:

- **`ledger-gate / gate`** (`.github/workflows/assurance.yml`; `pull_request_target`, `push`,
  `merge_group`) runs only the base's code: the checker from the base's lockfile and the base's
  `config.json`. From the change it takes only `assurance/ledger.json` and `assurance/ledger/`,
  as data, and checks them against the base's ledger. A change can't weaken the gate that judges
  it.
- **`ledger-self / self`** (`.github/workflows/assurance-self.yml`; `pull_request`) runs the
  change's own check against the merge base and `pnpm assurance:evidence`.

Each runs on its own events, so neither check name is also reported as skipped by the other
event's run: GitHub counts a skipped job as a passed check.

The gate holds only with these settings on `main`:

- `ledger-gate / gate` and `ledger-self / self` are required status checks, and branches must
  be up to date before merging; with a merge queue instead, require only `ledger-gate / gate`
  (`self` doesn't run on the queue);
- code-owner review is required (`.github/CODEOWNERS`);
- force pushes and deletions are blocked, administrators included.

## Covers

```ts
import { covers } from '@tsyche/assurance-ledger/covers';

it('refuses a write naming an unknown column', covers('REPOSITORY-SEC-001', async () => { /* … */ }));
test.for(rows)('row %s', covers(['CRUD-INV-009', 'CRUD-FEAT-026'], async (row) => { /* … */ }));
```

- A cover names a settled claim, or an open proposal by its own id
  (`covers('<CLAIM-ID>.proposal', …)`); once a decision settles the claim, change the cover to
  the claim id.
- The ids are recorded before the test body runs, so a failing test still reports them and a
  skipped one reports none. With `it.each` the wrapper gets no test context and throws: use
  `test.for`.
- Only a passing case in the current run counts. A cover naming anything else (a withdrawn
  claim, an answered proposal, a decision, an unknown id) fails the evidence check.

**Review rule:** Marshall settles a security claim only when at least one of its covers
exercises it through the real component (the module's own ability, a real repository adapter,
`CaslAuthority`), not only a stub or a predicate.

## The ledger

`assurance/` holds one ledger for the repository, namespace `nestjs-modules`. Every change is
a new record appended to `assurance/ledger/`; no record is ever edited.

It replaced an earlier ledger, whose claims it carries over with their ids (`MODULES-GENESIS`).
The reasoning behind those claims is in the earlier one, under the tag `archive/concepta-v8`. To
read it with the tools, check out the tag and install its own version of them.

Ids are conventions, not checked vocabulary: a claim is `<MODULE>-<KIND>-NNN` (`KIND` is
`SEC`, `INV`, `FEAT`, `OVR`, `OPT` for an app option or `SLOT` for an adapter slot; `STD` for
a standard), a decision `<MODULE>-DEC-NNN` (`MODULES-DEC-NNN` for the whole repository), a
finding `<MODULE>-FND-NNN`, a proposal for a new claim `<CLAIM>.proposal`. Ids are never reused,
the earlier ledger's included. A claim that relies on another names it in `dependsOn` (settled
before it); an override names the security claim it relaxes there too.

A new claim takes the number after the highest of its module and kind in this ledger; a gap is
a retired id. Decisions and findings were not all carried over, so theirs number on from the
earlier ledger's last, unless this ledger has a higher one:

| Module | Last decision | Last finding |
| --- | --- | --- |
| `ACCESS` | `ACCESS-DEC-017` | `ACCESS-FND-018` |
| `AUTHN` | `AUTHN-DEC-025` | `AUTHN-FND-028` |
| `CRUD` | `CRUD-DEC-029` | `CRUD-FND-067` |
| `REPOSITORY` | `REPOSITORY-DEC-055` | `REPOSITORY-FND-049` |
| `SHARED` | `SHARED-DEC-017` | none |

### Getting a brief

Before changing a package, get the brief for the files you will touch: every settled claim whose
subjects match, with the decision that settled it (and the one that first did), the declined
proposals, and the open ones.

```sh
pnpm exec assurance-ledger brief --ledger assurance \
  --locator ts:packages/<pkg>/src/<file>.ts --locator ts:packages/<pkg>
```

Pass both the file and its package: a claim about the whole package only matches the package
locator. `--changed [--base <rev>]` takes the locators from the changed files instead.

### Making a decision

Only Marshall accepts a decision. Drafts go into `assurance/drafts/` and are committed, so each
change to one shows in review. A draft isn't part of the ledger: edit it freely, or delete it to
drop it. An agent hands its draft to Marshall, who reviews and accepts it; accepting moves it
into the ledger as the next numbered file:

1. Write each new claim's content as a JSON file (`text`, `consequence`, `subjects`,
   `enforced`, `dependsOn`), or take an open proposal's content.
2. Draft the decision:

   ```sh
   pnpm exec assurance-ledger new decision --ledger assurance --id <MODULE>-DEC-<NNN> \
     --title "<the problem and the chosen answer>" \
     --settle <MODULE>-SEC-<NNN>=<claim content>.json \
     --settle <CLAIM>=proposal:<CLAIM>.proposal \
     --answer "<CLAIM>.proposal=accepted:<why>"
   ```

   `--withdraw <CLAIM>` withdraws a settled claim. For a claim already settled, the draft names
   the decision it supersedes and takes `because` from `--because` (or a placeholder to
   replace). Write the narrative as `context`, from [template.md](template.md).
3. Proposals and findings are drafted the same way and appended without an acceptance
   (`new proposal`, `new finding`, then `append`). `by` names who made the statement: an agent
   files as `agent`, never as `marshall`. An agent's proposal needs a human sponsor, so
   Marshall appends it with `--principal marshall`. A finding needs none.
4. Marshall accepts the decision:

   ```sh
   pnpm exec assurance-ledger accept --ledger assurance \
     --draft assurance/drafts/<MODULE>-DEC-<NNN>.alr.json --principal marshall
   ```

   `accept` refuses a draft with a placeholder, or one that would make the ledger fail its
   check.
5. Run `pnpm assurance:check` and `pnpm assurance:evidence --update`, and commit the record with
   the report diff.

To turn down open proposals for one reason, Marshall needs no draft:

```sh
pnpm exec assurance-ledger reject --ledger assurance --id <MODULE>-DEC-<NNN> \
  --statement <CLAIM>.proposal --principal marshall --reason "<why>"
```

An agent may draft a decision, but never runs `accept` or `reject`. A decision that turns out
wrong is corrected by a later decision that settles the claims concerned again.

### Decisions and claims

One decision can settle many claims. Supersession is per claim: settling one claim again leaves
the earlier decision in force for its other claims, and the brief and report still show the
decision that first settled it.

A **declined** proposal and a settled claim that promises *not* to do something mean different
things: the second is a protected promise, and a finding asking for that thing is a request to
reopen it.

### Writing a decision from existing material

When a decision's `context` is written from a plan, a review or a commit:

- it holds only what the source records; reasoning isn't reconstructed, and a section the
  source doesn't cover is left out;
- it cites a commit, never an internal review number or a file outside the repository;
- client names, client systems and client requirement ids are left out.

## Findings

A finding is a statement: a `notes` statement about a claim (`about`) or about none, or an
`opposes` statement, an objection to a settled claim. It holds **non-security findings only**. A
security finding goes to a GitHub private security advisory, and nothing about it is committed
until it is fixed. A finding may name what it was based on in `examined`.

A finding stays open until a decision answers it. A request to reopen a settled claim is an
`opposes` statement about it, open until a decision settles the claim again or declines it.

### Fingerprints

A fingerprint (`ext.assurance.fingerprint`) is how a finding raised twice is recognized; the
evidence check refuses two open findings with the same one. Its form is a convention:

1. **The finding names a claim or proposal:** `<id>|<assertion>`, e.g.
   `REPOSITORY-SEC-004|refuses`.
2. **It names none:** `<MODULE>|<entry point>:<Symbol>[#member]|<assertion>|<subject>`, e.g.
   `REPOSITORY|.:FederationReader#constructor|api-change|RepositoryRegistryService`. The symbol
   is the outermost public one a consumer calls; the subject is the first of these that applies:
   an unexported type the entry point reaches, the errorCode, the option path, the column role,
   the doc file.
3. **Assertions:** `refuses`, `allows`, `returns`, `persists`, `reports`, `throws-code`,
   `doc-claim`, `untested`, `api-change`.

A fingerprint is readable, never a hash, and never includes wording, reviewer or date.
`new finding --fingerprint` refuses (and prints the existing id) when an open statement or a
draft already has it.
