# Ledger import provenance

The first records of the ledger in `assurance/` were generated once, as if Rockets had been
built on the Assurance Ledger spec from the start, from the prototype assurance layer this
repository kept until then. The source is commit `264c72712519ca3ee4027c9478e3ff269de05526`
(branch `feature/v8-repository-manifest`): its MADR decision records
(`assurance/decisions/`, `packages/<pkg>/assurance/decisions/`), package manifests
(`packages/<pkg>/src/manifest.ts`) and findings ledgers (`packages/<pkg>/assurance/findings.json`).
None of them is in the working tree any more; they stay in git at that commit. The importer is
the Assurance Ledger proof-of-concept (`tsyche/poc/assurance-ledger/import-all.mjs`, v3), with
the resolutions Marshall Sorenson decided on 2026-12-11 and 2026-12-12 (`resolutions.json`);
`import-report.json` lists the counts, what was left out and what the importer flagged.

- Import head: `sha256:7114104ccd1a12a9db5f98a231978c4060bf5b58bacc8650ee1f58a34b22c900` (459 records). `pnpm assurance:check` checks every change against it
  and against the ledger on the target branch, so no record can be edited, removed or
  reordered, and nothing inserted before one.
- Checker: `@tsyche/assurance-ledger` 0.1.0-alpha.0, linked from a local tsyche checkout
  until it is published.

## What was imported

| Records | Count |
| --- | --- |
| Decisions: `ROCKETS-GENESIS` and the 118 accepted MADR records | 119 |
| Proposals by `marshall` (via `importer`): 220 `observed` and 5 `candidate` entries, 3 commitments decided without an entry (`<DEC>.claim`), 83 app options, 1 adapter slot | 312 |
| Findings (`notes`, by `unknown` via `importer`): the 10 still open and the 18 a decision answered | 28 |

They settle 250 claims. Genesis adds `marshall` (human) and `importer` (service, the relay
recorded in `via`) to the roster and requires `ts-provisional@0.1` and `files-provisional@0.1`.

- **Decisions.** Each accepted MADR record is a decision with the same id and title, its body
  as `context`. A record that settled no claim (cross-references, principles) is a decision
  that settles nothing. Where a decision settles a claim already settled, its `because` is the
  decision's title.
- **Claims.** Each accepted entry is settled by the decision(s) that accepted it. The last
  settle takes the entry as it stands at the import commit, with its code references as
  `ts:` subjects; an earlier one, the entry as that record listed it. These claims' text at
  the import commit differs from the text when accepted, and the import commit's is settled:
  REPOSITORY-SEC-053 (REPOSITORY-DEC-017), REPOSITORY-SEC-078 (REPOSITORY-DEC-046). These had
  their code moved after acceptance and take the import commit's references:
  REPOSITORY-SEC-013 and -070 (REPOSITORY-DEC-015), REPOSITORY-SEC-049 (REPOSITORY-DEC-035).
  A `wont` FEAT is enforced only when it names the refusal that enforces it
  (`ext.rockets.enforcedBy`: REPOSITORY-FEAT-001); the others (REPOSITORY-FEAT-002, -007,
  AUTHN-FEAT-031, and the observed CRUD-FEAT-040) are settled or proposed with
  `enforced: false`. SHARED-STD-001 and SHARED-STD-002 are settled from their records' text.
  ACCESS-INV-002 was observed at the import commit, but ACCESS-DEC-006 decided it; it is
  settled by ACCESS-DEC-006 (a resolution, not the manifest's status).
- **Provenance** is each statement's `origin` (`source: git:264c7271…:<path>`, `key`: the
  entry id, `expectations.options[n]`, `adapterSlots[n]`, the finding id or the record id,
  and the item's digest). Decisions have no `origin` field in the spec, so they carry no
  provenance; their ids and titles are the records'.
- **Findings** keep their `kind` (`ext.rockets`), fingerprint (`ext.assurance.fingerprint`),
  first-seen date (`at`) and evidence (`examined`: each path as a locator with the sha256 of
  the file at the import commit). A cited entry that is a settled claim at the finding's place
  is its `about`; another entry is `ext.rockets.cites`. An answered finding is placed just
  before the decision that answers it, with the reason that decision gives:
  - ACCESS-FND-007 (ACCESS-SEC-045 untested), answered by ACCESS-DEC-015: no cover of its own
    is needed; the refusal's message is AccessRefusedException's whoever throws it, and
    ACCESS-SEC-023's end-to-end test covers what it sends.
  - AUTHN-FND-016 (AUTHN-FEAT-015 untested) and AUTHN-FND-027 (the README's `ports.token`
    claim), answered by AUTHN-DEC-009: the token port and `ports.token` were removed.
  - REPOSITORY-FND-001 (REPOSITORY-FEAT-002 untested): its findings ledger named
    REPOSITORY-DEC-025 as its resolution, but that record settled FEAT-002 and recorded that no
    test covered it yet. The finding is answered by REPOSITORY-DEC-046, which states FEAT-002 as
    a `wont` that no test can show (not enforced, needs no cover).
  - The 14 `ae-forgotten-export` findings, answered by SHARED-DEC-016: not findings.

## What was left out

Its history stays in git at the import commit.

- **Entries never accepted:** AUTHN-SEC-034 and AUTHN-SEC-035 (their content is AUTHN-OVR-001
  and -002, settled by AUTHN-DEC-007), AUTHN-SEC-008 (rejected in AUTHN-DEC-014),
  AUTHN-FEAT-015 (rejected in AUTHN-DEC-009), REPOSITORY-SEC-042 (retired in REPOSITORY-DEC-028
  while a candidate). No entry was accepted and later withdrawn. AUTHN-FEAT-010's
  `boundedBy` loses AUTHN-SEC-034 and -035.
- **An entry about the prototype tooling:** REPOSITORY-FEAT-030 (the `./manifest` entry
  point).
- **A rejected record:** REPOSITORY-DEC-002 (not a decision the project made).
- **Findings fixed before the ledger:** the 137 with status `fixed` that no decision answered
  (ids in `import-report.json`).
- **Fields with no place in the spec:**
  - MADR front matter: `status`, `date`, `decision-makers`, `consulted`, `informed`,
    `affects` (a decision has no date or origin field; what it settles is its `settles`);
  - manifest-level `baseline`, `asvsVersion` and `retired`; entry `status`, `decidedIn`
    and `candidate` (now the settling decision, or `ext.rockets.status`);
  - entry `evidence.decisions` and `evidence.findings`: REPOSITORY-INV-032 and
    REPOSITORY-SEC-078 (REPOSITORY-DEC-046), CRUD-SEC-033 (CRUD-DEC-023, CRUD-FND-067);
  - finding `status` and `resolution` (the ledger's answer says it), `aliases` and
    `mergedFrom` (empty on every finding imported), the description after a path in
    `evidence` (17 entries), and AUTHN-FND-027's evidence
    `src/infrastructure/utils/create-token-port-provider.ts`, not in the import commit;
  - AUTHN-FND-016's and -027's `cites` (AUTHN-FEAT-015, left out).

## What the import replaced

The prototype layer is gone from the working tree: the `./manifest` entry points of
`@concepta/nestjs-repository`, `-crud`, `-access-control` and `-authentication`, the
`./manifest-tools` entry point of `@concepta/nestjs-core` (`defineManifest`, `coversFor`,
`checkManifest`, `checkFindings`, `renderManifestLock`, the manifest schemas), each
package's `manifest.lock.md`, `manifest.api.md` and `findings.json`, the MADR records,
`pnpm test:manifest` and `scripts/check-manifest.mjs`. Removing the published entry points is
a breaking change for the alpha packages. Tests import `covers()` from
`@tsyche/assurance-ledger/covers`; the lock files are replaced by `assurance/REPORT.md`, the
manifest check by `pnpm assurance:evidence` and the Rockets profile.
