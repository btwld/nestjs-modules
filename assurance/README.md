# Decisions, manifests and findings

How the v8 modules record what they guarantee, why, and what a review found. Three things work
together:

- **Manifests** (`packages/<pkg>/src/manifest.ts`, exported as `./manifest`): each module's
  security invariants (`SEC`), behavioural invariants (`INV`), feature commitments (`FEAT`) and
  registered overrides (`OVR`), with the options an app declares, the code an app supplies, and
  the adapter slots. Tests declare which entries they cover with `covers()`.
- **Decision records** (`assurance/decisions/` here and `packages/<pkg>/assurance/decisions/`):
  why an entry is what it is, including the options that were rejected.
- **Findings ledgers** (`packages/<pkg>/assurance/findings.json`): non-security findings from
  reviews, deduplicated by fingerprint.

`pnpm test:manifest` runs every unit and e2e test and checks all three against each other, the
code and the API reports (`pnpm api:check`); see [Running the checks](#running-the-checks). The
manifest schema, the status rules, `covers()` and the check rules are documented where they are
defined, in `@concepta/nestjs-core/manifest-tools` (TSDoc and specs).

A reviewer of a module with a manifest is handed [the review protocol](review-protocol.md): what
to load first, how findings cite ids, and what each entry's status allows a finding to propose.

## Running the checks

**`pnpm review:check`** runs every gate, check-only, in this order, and stops at the first that
fails, printing the tail of its output and the path of its full log:

1. `pnpm lint`, where a warning fails too;
2. `pnpm lint:md`;
3. `tsc -b`;
4. `pnpm test:all`;
5. `pnpm test:manifest`, without `--update`;
6. `pnpm api:check`.

Nothing is fixed or updated: to rewrite the lock or the API reports, run
`pnpm test:manifest --update` or `pnpm api:update` yourself and review the diff. Searching the
added lines for text that must not be committed stays a manual step before each commit.

**`pnpm test:manifest`**:

1. deletes `assurance/.covers.json`, so a stale file can never pass;
2. builds (`tsc -b`);
3. runs the unit tests and then the e2e tests under one run id, with coverage off; a reporter
   (`scripts/covers-reporter.mjs`) writes every test case, its outcome and its `covers()` ids
   into `assurance/.covers.json` (git-ignored);
4. fails if the file is missing, then runs the check (`scripts/check-manifest.mjs`), even
   after a failed test, so the report is complete. The check refuses a file missing the unit
   or the e2e run, or holding a run from another run id. JUnit output (`pnpm test:ci`) is for
   CI display only.

A package with a manifest must also hold `assurance/decisions/`, `assurance/findings.json` and
an `assurance/api/` report for every entry point, and the root `assurance/decisions/`: the
check fails on a missing one rather than skipping what it would have checked.

`pnpm test:manifest --update` also rewrites each package's `assurance/manifest.lock.md`; review
the diff before committing it.

**Docker covers don't count.** `pnpm test:docker` is local-only and needs Docker, so the check
reads only the unit and e2e runs. Every entry that needs a cover must have one from a unit or
e2e test; a `covers()` in a docker spec is allowed but ignored.

**`pnpm api:check`** builds and regenerates every API report, and fails if one changed;
**`pnpm api:update`** rewrites them. A package opts in with one base config,
`packages/<pkg>/assurance/api-extractor.json`. `scripts/api-report.mjs` makes one report per
entry in the package's `exports` map, named by its `.d.ts` stem (`./optional/casl` →
`assurance/api/optional-casl.api.md`), so a new subpath gets a report with nothing to list. Each run
sees only that entry's `.d.ts`. Every API Extractor message, such as a type reachable from the
entry point but not exported from it, is written into the report rather than failing the run,
so the only failure is a changed report. The reports and the lock are generated, so `lint:md`
skips `**/assurance/api/*.md` and `**/assurance/manifest.lock.md`.

Each run also writes the entry's API Extractor model to `dist/api-extractor/<stem>.api.json`
(not committed). The manifest check looks API symbols up there, not in the report text, so a
parameter that happens to share a member's name doesn't pass for the member;
`pnpm test:manifest` rebuilds the models (`api-report.mjs --model`) before the check.

## Decision records

The format is [MADR](https://adr.github.io/madr/) 4.0 with two keys of our own in the front
matter, `id` and `affects`. Copy [template.md](template.md) to start one.

| Scope | Directory | Id | File |
| --- | --- | --- | --- |
| One module | `packages/<pkg>/assurance/decisions/` | `REPOSITORY-DEC-001` | `001-<slug>.md` |
| Cross-cutting | `assurance/decisions/` (here) | `SHARED-DEC-001` | `001-<slug>.md` |

- The file number is the id's number: three digits, never reused. Only files named
  `NNN-<slug>.md` in a `decisions/` folder are records; this README and the template are not.
- `status` is `proposed`, `accepted`, `rejected`, `deprecated`, or `superseded by <id>`.
- `affects` lists the manifest entry ids the record decides. The check fails on an id of the
  module's own manifest that doesn't exist. A root (`SHARED`) record's `affects` lists the
  entries it governs: each keeps its own module record as `decidedIn`.
- *Confirmation* names the manifest entries and `covers()` tests that show the decision holds.
- Records are repo-only. Package tarballs ship `dist/` and nothing else.
- Module records are linted with the package docs (80 columns); root records aren't.

### Records and manifest entries

An entry that is `accepted` or `rejected` names the record that decided it in `decidedIn`, and
that record must be `accepted`: rejecting an entry is still an accepted decision. One record can
decide many entries, for example a batch accepting a module's first `SEC` entries.

A `SEC` is accepted only when at least one of its covers exercises its central claim through the
real component (the module's own ability, `CaslAuthority`, a real repository adapter, and so
on), not only through a stub or a predicate. The acceptance round checks each `SEC` for this; one
without such a cover waits until it gains one.

An entry accepted after its batch record is already `accepted` (because it waited for a test or a
change) gets its own small record. The accepted batch record is not edited to add it.

An accepted record's decision text never changes. Its `affects` may gain entries of a module
extracted later, and the record's *More Information* notes each addition with its date: that is
how a `SHARED` record comes to govern a later module's entries. What examining the record showed
for that module goes in the module's own record, which cites the `SHARED` record; the `SHARED`
record isn't edited to say it.

An accepted record may likewise gain a dated note, in its *More Information*, pointing to a later
record that supersedes it in part, for one entry or one entry's wording: `AUTHN-DEC-003`'s note
points to `AUTHN-DEC-006`, which superseded `AUTHN-SEC-030`'s wording. The note is the only
change; the decision text itself never changes, and the record stays `accepted` for the rest.

To **reopen one entry** that a batch record decided (say `REPOSITORY-SEC-004` in
`REPOSITORY-DEC-005`):

1. Write a new record, `status: proposed`, `affects: [REPOSITORY-SEC-004]`. Its *More
   Information* says it supersedes `REPOSITORY-DEC-005` for `REPOSITORY-SEC-004` only.
2. Set the entry back to `candidate`, remove its `decidedIn`, and list the new record in its
   `evidence.decisions`.
3. Once decided, mark the new record `accepted` and set the entry's `decidedIn` to it.

The batch record stays `accepted` for its other entries. MADR's `superseded by` applies to whole
records, so it isn't used for one entry. `assurance/manifest.lock.md` shows the change.

A **rejected FEAT** and an **accepted `wont` FEAT** mean different things. An accepted `wont` is
a protected promise *not* to build something: a finding asking for it is a reopen request, never
an implementation. A rejected FEAT is a candidate declined as a commitment either way, so a
later finding about it is handled normally. It is kept, not deleted, so its id is never reused.

A FEAT's **`boundedBy`** lists the `SEC` and `INV` entries that limit what the feature may do,
for example an upsert bounded by the data-in checks and the row-scope pre-check. Rules:

- It names only `SEC` and `INV` ids from the same manifest. `pnpm test:manifest` refuses any
  other id.
- The lock lists it, sorted, under the FEAT, so adding or removing a bound shows up in the lock
  diff next to the feature it limits.
- A bound is not a cover. An `observed` FEAT still needs its own test asserting that the feature
  succeeds, and the bounds are covered by their own tests.
- Accepting a FEAT doesn't accept its bounds, and accepting a bound doesn't accept the FEAT. Each
  entry is decided on its own.

Any entry's **`dependsOn`** lists entries of *another* package's manifest that it relies on, for
example a CRUD guarantee that holds because the repository refuses something. Rules:

- It names only ids of another module; an id of the entry's own manifest belongs in
  `boundedBy`. `pnpm test:manifest` refuses an id no other built manifest declares, and one
  whose entry there is `candidate` or `rejected`: a dependency must be `accepted` or
  `observed`.
- The lock lists it, sorted, under the entry. A change to the depended-on entry itself shows in
  its own package's lock.
- A dependency is not a cover, and its tests stay in its own package (rule 6).

### Writing a record from existing material

When a record is written from a plan, a review or a commit rather than as a new decision:

- its `status` is `proposed`, whatever the source says was decided;
- it holds only what the source records. A section the source doesn't cover (options, drivers,
  pros and cons, consequences) says "Not recorded in the source"; reasoning isn't reconstructed;
- *More Information* cites the source as `<file>:<lines>` or a commit, never an internal
  review number;
- client names, client systems and client requirement ids are left out;
- `affects` stays empty until the manifest has the entries it decides.

## Findings ledger

`packages/<pkg>/assurance/findings.json` is a JSON array sorted by id, one object per finding. It
holds **non-security findings only**. A security finding goes to a GitHub private security
advisory, and nothing about it is committed until it is fixed; a fixed one becomes a `SEC` entry
with a test.

```json
{
  "id": "REPOSITORY-FND-001",
  "fingerprint": "REPOSITORY-INV-012|doc-claim",
  "aliases": [],
  "kind": "stale-doc",
  "status": "open",
  "cites": "REPOSITORY-INV-012",
  "summary": "The README says update accepts relation objects; the code refuses them.",
  "evidence": ["src/repository/repository-adapter.ts:RepositoryAdapter#update", "README.md#writing"],
  "mergedFrom": [],
  "firstSeen": "2026-11-20",
  "resolution": null
}
```

| Field | Values |
| --- | --- |
| `kind` | `stale-doc`, `contradiction`, `untested-guarantee`, `gap`, `api-change`, `reopen-request` |
| `status` | `open` (`resolution: null`), `fixed` (`resolution`: the commit sha), `settled` (`resolution`: the accepted record that settles it) |
| `cites` | At most one entry id. A finding about two entries is two findings. Omitted when it cites none. |
| `mergedFrom` | `{ source, date, reviewer }` for each later report of the same finding |

A request to reopen an `accepted` entry is a finding of kind `reopen-request` that cites it. It
stays `open` until it is settled, by the record that reopens the entry or by one that declines.

### Fingerprints

A fingerprint is a readable string, never a hash, and never includes wording, reviewer or date.

1. **The finding cites an entry:** `<cited id>|<assertion>`, e.g. `REPOSITORY-SEC-004|refuses`.
2. **It cites none:** `<MODULE>|<entry point>:<Symbol>[#member]|<assertion>|<subject>`, e.g.
   `REPOSITORY|.:RepositoryAdapter#update|throws-code|REPOSITORY_ENTITY_NOT_FOUND_ERROR`.
   - The symbol is the **outermost public** one: the exported symbol a consumer calls that reaches
     the behaviour. It must appear in that entry point's API report.
   - The subject is the first of these that applies, and only that one: for an `api-change`
     about a type the entry point reaches but doesn't export, that type's name; the errorCode,
     the option path, the column role (`own`, `relation`, `scope`), the doc file. Empty when
     none applies. For example, `REPOSITORY|.:RepoPermeatorFactory#constructor|api-change|RunHooksFn`.
3. **Assertions:** `refuses`, `allows`, `returns`, `persists`, `reports`, `throws-code`,
   `doc-claim`, `untested`, `api-change`.

A new finding with the same fingerprint as an existing one, or as one of its `aliases`, isn't a
new finding: it is appended to that finding's `mergedFrom`. A finding that matches a `settled`
one is suppressed and still appended, which is how re-raised findings are counted. When a
symbol is renamed or removed, the commit re-fingerprints the finding on the symbol that still
carries (or held) the behaviour, and adds the old fingerprint to `aliases`.
