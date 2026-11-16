import { type ManifestFindingsCheckInputInterface } from '../interfaces/manifest-findings-check-input.interface.js';
import { FINDING_ASSERTIONS } from '../manifest-tools.constants.js';
import { findingLedgerSchema } from '../schemas/finding.schema.js';

import { formatIssues, moduleOf } from './manifest-check.helpers.js';

const assertions = new Set<string>(FINDING_ASSERTIONS);

/** `<cited id>|<assertion>`. */
const CITED = /^([A-Z]+-(?:SEC|INV|FEAT|OVR)-\d{3})\|([a-z-]+)$/;

/** `<MODULE>|<entry point>:<Symbol>[#member]|<assertion>|<subject>`. */
const LOCATED =
  /^([A-Z]+)\|(\.(?:\/[a-z0-9-]+)*):([A-Za-z_$][\w$]*(?:#[A-Za-z_$][\w$]*)?)\|([a-z-]+)\|([^|]*)$/;

/**
 * Check a findings ledger.
 *
 * A finding that cites an entry is fingerprinted `<cited id>|<assertion>`;
 * one that cites nothing is fingerprinted by the outermost public symbol that
 * reaches the behaviour, `<MODULE>|<entry point>:<Symbol>[#member]|<assertion>|<subject>`,
 * and that symbol must be in the entry point's API report. Aliases (old
 * fingerprints kept after a rename) follow the same grammar but aren't
 * looked up, since the symbol they name may be gone.
 *
 * Also fails on: an id or fingerprint used twice, a ledger not sorted by id,
 * a cited id the manifest doesn't know, a reopen request that doesn't cite an
 * accepted entry, and a settled finding whose decision isn't an accepted
 * record.
 */
export function checkFindings(
  input: ManifestFindingsCheckInputInterface,
): string[] {
  const parsed = findingLedgerSchema.safeParse(input.findings);
  if (!parsed.success) return formatIssues('findings', parsed.error.issues);

  const { manifest } = input;
  const errors: string[] = [];
  const entries = new Map(manifest.entries.map((entry) => [entry.id, entry]));
  const retired = new Set(manifest.retired.map((entry) => entry.id));
  const decisions = new Map(
    input.decisions.map((record) => [record.id, record]),
  );

  /** Checks one fingerprint's grammar; returns the id it cites, if any. */
  const checkGrammar = (
    fingerprint: string,
    where: string,
    lookUp: boolean,
  ): string | undefined => {
    const cited = fingerprint.match(CITED);
    if (cited) {
      if (!assertions.has(cited[2])) {
        errors.push(`${where}: unknown assertion "${cited[2]}"`);
      }
      return cited[1];
    }
    const located = fingerprint.match(LOCATED);
    if (!located) {
      errors.push(`${where}: "${fingerprint}" is not a valid fingerprint`);
      return undefined;
    }
    const [, module, entryPoint, symbol, assertion] = located;
    if (module !== manifest.module) {
      errors.push(`${where}: module ${module} is not ${manifest.module}`);
    }
    if (!assertions.has(assertion)) {
      errors.push(`${where}: unknown assertion "${assertion}"`);
    }
    if (lookUp && !input.apiSymbolExists(entryPoint, symbol)) {
      errors.push(
        `${where}: ${symbol} is not in the API report of ${entryPoint}`,
      );
    }
    return undefined;
  };

  const ids = new Set<string>();
  const fingerprints = new Set<string>();
  let previous = '';

  for (const finding of parsed.data) {
    const where = `finding ${finding.id}`;
    if (moduleOf(finding.id) !== manifest.module) {
      errors.push(`${where}: not a ${manifest.module} id`);
    }
    if (ids.has(finding.id)) errors.push(`${where}: duplicate id`);
    if (finding.id < previous) {
      errors.push(`${where}: ledger is not sorted by id`);
    }
    ids.add(finding.id);
    previous = finding.id;

    const citedInFingerprint = checkGrammar(finding.fingerprint, where, true);
    if (finding.cites) {
      if (!entries.has(finding.cites) && !retired.has(finding.cites)) {
        errors.push(
          `${where}: cites ${finding.cites}, which is not in the manifest`,
        );
      }
      if (citedInFingerprint !== finding.cites) {
        errors.push(
          `${where}: cites ${finding.cites}, so its fingerprint must be "${finding.cites}|<assertion>"`,
        );
      }
    } else if (citedInFingerprint) {
      errors.push(
        `${where}: fingerprint names ${citedInFingerprint}, but the finding cites nothing`,
      );
    }

    for (const fingerprint of [finding.fingerprint, ...finding.aliases]) {
      if (fingerprints.has(fingerprint)) {
        errors.push(
          `${where}: fingerprint "${fingerprint}" is used by another finding`,
        );
      }
      fingerprints.add(fingerprint);
    }
    finding.aliases.forEach((alias) =>
      checkGrammar(alias, `${where} alias`, false),
    );

    if (finding.kind === 'reopen-request') {
      const cited = finding.cites ? entries.get(finding.cites) : undefined;
      if (cited?.status !== 'accepted') {
        errors.push(`${where}: a reopen request must cite an accepted entry`);
      }
    }
    if (finding.status === 'settled') {
      const record = decisions.get(finding.resolution);
      if (record?.status !== 'accepted') {
        errors.push(
          `${where}: settled by ${finding.resolution}, which is not an accepted decision record`,
        );
      }
    }
  }

  return errors;
}
