# Decisions, manifests and findings

How the v8 modules record what they guarantee, why, and what a review found. Three things work
together:

- **Manifests** (`packages/<pkg>/src/manifest.ts`, exported as `./manifest`): each module's
  security invariants (`SEC`), behavioural invariants (`INV`), feature commitments (`FEAT`) and
  registered overrides (`OVR`), with the options an app declares, the code an app supplies, and
  the adapter slots. Tests declare which entries they cover with `covers()`.
- **Decision records** (this directory and `packages/<pkg>/decisions/`): why an entry is what it
  is, including the options that were rejected.
- **Findings ledgers** (`packages/<pkg>/review/findings.json`): non-security findings from
  reviews, deduplicated by fingerprint.

`pnpm test:manifest` runs every unit and e2e test and checks all three against each other, the
code and the API reports (`pnpm api:check`).

## Decision records

The format is [MADR](https://adr.github.io/madr/) 4.0 with two keys of our own in the front
matter, `id` and `affects`. Copy [template.md](template.md) to start one.

| Scope | Directory | Id | File |
| --- | --- | --- | --- |
| One module | `packages/<pkg>/decisions/` | `REPOSITORY-DEC-001` | `001-<slug>.md` |
| Cross-cutting | `decisions/` (here) | `SHARED-DEC-001` | `001-<slug>.md` |

- The file number is the id's number: three digits, never reused. Only files named
  `NNN-<slug>.md` are records; this README, the template and `cleanup-log.md` are not.
- `status` is `proposed`, `accepted`, `rejected`, `deprecated`, or `superseded by <id>`.
- `affects` lists the manifest entry ids the record decides. The check fails on an id of the
  module's own manifest that doesn't exist.
- *Confirmation* names the manifest entries and `covers()` tests that show the decision holds.
- Records are repo-only. Package tarballs ship `dist/` and nothing else.
- Module records are linted with the package docs (80 columns); root records aren't.

### Records and manifest entries

An entry that is `accepted` or `rejected` names the record that decided it in `decidedIn`, and
that record must be `accepted`: rejecting an entry is still an accepted decision. One record can
decide many entries, for example a batch accepting a module's first `SEC` entries.

To **reopen one entry** that a batch record decided (say `REPOSITORY-SEC-004` in
`REPOSITORY-DEC-005`):

1. Write a new record, `status: proposed`, `affects: [REPOSITORY-SEC-004]`. Its *More
   Information* says it supersedes `REPOSITORY-DEC-005` for `REPOSITORY-SEC-004` only.
2. Set the entry back to `candidate`, remove its `decidedIn`, and list the new record in its
   `evidence.decisions`.
3. Once decided, mark the new record `accepted` and set the entry's `decidedIn` to it.

The batch record stays `accepted` for its other entries. MADR's `superseded by` applies to whole
records, so it isn't used for one entry. `review/manifest.lock.md` shows the change.

## Findings ledger

`packages/<pkg>/review/findings.json` is a JSON array sorted by id, one object per finding. It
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
   - The subject is the first of these that applies, and only that one: the errorCode, the option
     path, the column role (`own`, `relation`, `scope`), the doc file. Empty when none applies.
3. **Assertions:** `refuses`, `allows`, `returns`, `persists`, `reports`, `throws-code`,
   `doc-claim`, `untested`, `api-change`.

A new finding with the same fingerprint as an existing one, or as one of its `aliases`, isn't a
new finding: it is appended to that finding's `mergedFrom`. A finding that matches a `settled`
one is suppressed and still appended, which is how re-raised findings are counted. When a
symbol is renamed, the renaming commit adds the old fingerprint to `aliases`.
