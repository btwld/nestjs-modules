import { type ManifestCheckInputInterface } from '../interfaces/manifest-check-input.interface.js';
import { type ManifestCheckResultInterface } from '../interfaces/manifest-check-result.interface.js';
import { type ManifestDecisionRecordInterface } from '../interfaces/manifest-decision-record.interface.js';
import { type ManifestTestCaseInterface } from '../interfaces/manifest-test-case.interface.js';
import {
  type Manifest,
  type ManifestEntry,
} from '../interfaces/manifest.type.js';
import { manifestSchema } from '../schemas/manifest.schema.js';

import { formatIssues, moduleOf } from './manifest-check.helpers.js';

/** Ids each passing test case covers, keyed by id. */
function passingCovers(
  cases: ManifestTestCaseInterface[],
): Map<string, ManifestTestCaseInterface[]> {
  const byId = new Map<string, ManifestTestCaseInterface[]>();
  for (const testCase of cases) {
    if (testCase.outcome !== 'passed') continue;
    for (const id of testCase.covers) {
      byId.set(id, [...(byId.get(id) ?? []), testCase]);
    }
  }
  return byId;
}

/**
 * Whether an entry must have a passing cover: every accepted entry, and every
 * observed one. An accepted `wont` FEAT needs one only when a refusal
 * enforces it (`enforcedBy`), since absence can't always be tested.
 */
function needsCover(entry: ManifestEntry): boolean {
  if (entry.status === 'observed') return true;
  if (entry.status !== 'accepted') return false;
  if (entry.kind === 'FEAT' && entry.commitment === 'wont') {
    return entry.enforcedBy !== undefined;
  }
  return true;
}

function checkIds(manifest: Manifest, errors: string[]): void {
  const own = (id: string, where: string) => {
    if (moduleOf(id) !== manifest.module) {
      errors.push(`${where}: ${id} is not a ${manifest.module} id`);
    }
  };

  const seen = new Set<string>();
  for (const entry of manifest.entries) {
    own(entry.id, `entry ${entry.id}`);
    if (seen.has(entry.id)) errors.push(`entry ${entry.id}: duplicate id`);
    seen.add(entry.id);
    if (entry.kind === 'OVR') own(entry.relaxes, `entry ${entry.id} relaxes`);
    if (entry.kind === 'FEAT') {
      entry.boundedBy?.forEach((id) => own(id, `entry ${entry.id} boundedBy`));
    }
  }

  const retired = new Set<string>();
  for (const { id } of manifest.retired) {
    own(id, `retired ${id}`);
    if (retired.has(id)) errors.push(`retired ${id}: listed twice`);
    if (seen.has(id)) errors.push(`entry ${id}: reuses a retired id`);
    retired.add(id);
  }

  for (const option of manifest.expectations.options) {
    if (option.classification !== 'unclassified') {
      own(option.entry, `expectation ${option.path}`);
    }
  }
  for (const port of manifest.ports) {
    port.contract.forEach((id) => own(id, `port ${port.name} contract`));
  }
}

function checkDecisions(
  manifest: Manifest,
  decisions: ManifestDecisionRecordInterface[],
  errors: string[],
): void {
  const byId = new Map<string, ManifestDecisionRecordInterface>();
  for (const record of decisions) {
    if (byId.has(record.id)) {
      errors.push(
        `decision ${record.id}: declared in more than one record (${record.path})`,
      );
    }
    byId.set(record.id, record);
  }

  const resolves = (id: string, where: string) => {
    const module = moduleOf(id);
    if (module !== manifest.module && module !== 'SHARED') {
      errors.push(
        `${where}: ${id} is neither a ${manifest.module} nor a SHARED decision`,
      );
    } else if (!byId.has(id)) {
      errors.push(`${where}: decision ${id} has no record`);
    }
  };

  for (const entry of manifest.entries) {
    entry.evidence.decisions?.forEach((id) =>
      resolves(id, `entry ${entry.id} evidence`),
    );
    if (entry.status === 'accepted' || entry.status === 'rejected') {
      resolves(entry.decidedIn, `entry ${entry.id} decidedIn`);
      const record = byId.get(entry.decidedIn);
      if (record && record.status !== 'accepted') {
        errors.push(
          `entry ${entry.id} decidedIn: ${entry.decidedIn} is ${record.status}, not accepted`,
        );
      }
    }
  }
  for (const { id, retiredIn } of manifest.retired) {
    resolves(retiredIn, `retired ${id}`);
  }

  const known = new Set<string>([
    ...manifest.entries.map((entry) => entry.id),
    ...manifest.retired.map((retired) => retired.id),
  ]);
  for (const record of decisions) {
    for (const id of record.affects) {
      if (moduleOf(id) === manifest.module && !known.has(id)) {
        errors.push(
          `decision ${record.id} affects: ${id} is not in the manifest`,
        );
      }
    }
  }
}

function checkReferences(
  manifest: Manifest,
  input: ManifestCheckInputInterface,
  errors: string[],
): void {
  const byId = new Map(manifest.entries.map((entry) => [entry.id, entry]));

  for (const entry of manifest.entries) {
    for (const ref of entry.evidence.code) {
      if (!input.codeSymbolExists(ref.file, ref.symbol)) {
        errors.push(
          `entry ${entry.id} evidence: ${ref.symbol} not found in ${ref.file}`,
        );
      }
    }
    if (entry.kind === 'FEAT' && entry.enforcedBy) {
      if (entry.commitment !== 'wont') {
        errors.push(
          `entry ${entry.id}: enforcedBy is only for a 'wont' commitment`,
        );
      }
      const ref = entry.enforcedBy;
      if (!input.codeSymbolExists(ref.file, ref.symbol)) {
        errors.push(
          `entry ${entry.id} enforcedBy: ${ref.symbol} not found in ${ref.file}`,
        );
      }
    }
    if (entry.kind === 'FEAT') {
      for (const id of entry.boundedBy ?? []) {
        const kind = byId.get(id)?.kind;
        if (kind !== 'SEC' && kind !== 'INV') {
          errors.push(
            `entry ${entry.id} boundedBy: ${id} is not a SEC or INV entry in the manifest`,
          );
        }
      }
    }
    for (const id of entry.dependsOn ?? []) {
      if (moduleOf(id) === manifest.module) {
        errors.push(
          `entry ${entry.id} dependsOn: ${id} is a ${manifest.module} id; name it in boundedBy`,
        );
        continue;
      }
      const status = input.foreignEntryStatus(id);
      if (status === undefined) {
        errors.push(
          `entry ${entry.id} dependsOn: ${id} is not an entry of another manifest`,
        );
      } else if (status !== 'accepted' && status !== 'observed') {
        errors.push(
          `entry ${entry.id} dependsOn: ${id} is ${status}, not accepted or observed`,
        );
      }
    }
    if (entry.kind === 'OVR') {
      if (byId.get(entry.relaxes)?.kind !== 'SEC') {
        errors.push(
          `entry ${entry.id} relaxes: ${entry.relaxes} is not a SEC entry in the manifest`,
        );
      }
      const option = manifest.expectations.options.find(
        (candidate) => candidate.path === entry.option,
      );
      if (!option) {
        errors.push(
          `entry ${entry.id} option: ${entry.option} is not an expectations option`,
        );
      }
    }
  }

  for (const option of manifest.expectations.options) {
    if (option.classification === 'unclassified') continue;
    const wanted = option.classification === 'override' ? 'OVR' : 'FEAT';
    if (byId.get(option.entry)?.kind !== wanted) {
      errors.push(
        `expectation ${option.path}: ${option.entry} is not a ${wanted} entry in the manifest`,
      );
    }
  }

  for (const named of [...manifest.ports, ...manifest.adapterSlots]) {
    if (!input.apiSymbolExists(named.entryPoint, named.symbol)) {
      errors.push(
        `${named.name}: ${named.symbol} is not in the API report of ${named.entryPoint}`,
      );
    }
  }
}

function checkCovers(
  manifest: Manifest,
  cases: ManifestTestCaseInterface[],
  errors: string[],
  untested: string[],
): void {
  const covered = passingCovers(cases);
  const active = new Set<string>(manifest.entries.map((entry) => entry.id));

  for (const entry of manifest.entries) {
    const hasCover = covered.has(entry.id);
    if (needsCover(entry) && !hasCover) {
      errors.push(`entry ${entry.id}: ${entry.status} but no passing cover`);
    } else if (entry.status === 'candidate' && !hasCover) {
      untested.push(entry.id);
    }
    if (entry.kind === 'OVR' && entry.status === 'accepted') {
      if (!covered.has(entry.relaxes)) {
        errors.push(
          `entry ${entry.id}: accepted override, but the SEC it relaxes (${entry.relaxes}) has no passing cover`,
        );
      }
    }
  }

  const reported = new Set<string>();
  for (const testCase of cases) {
    for (const id of testCase.covers) {
      if (
        moduleOf(id) !== manifest.module ||
        active.has(id) ||
        reported.has(id)
      ) {
        continue;
      }
      reported.add(id);
      errors.push(
        `${testCase.file} > ${testCase.name}: covers ${id}, which is not an active entry`,
      );
    }
  }
}

/**
 * Check a built manifest against the strict schema, its decision records,
 * the code, the API reports and the test results.
 *
 * Fails (an entry in `errors`) when:
 * 1. the manifest fails the schema: an unknown key, or an id with the wrong
 *    module, kind or number of digits;
 * 2. an accepted or observed entry has no passing cover (an accepted `wont`
 *    FEAT only when `enforcedBy` names its refusal);
 * 3. an accepted OVR's own id or the SEC it relaxes has no passing cover;
 * 4. a test covers an id of this module that isn't an active entry (covers
 *    of other modules are left to `checkCoverOwnership()`, which runs once
 *    over every manifest);
 * 5. an id is duplicated, or reused from `retired`;
 * 6. a `decidedIn` doesn't name an accepted decision record, or another
 *    decision or `affects` reference doesn't resolve;
 * 7. a code reference's file or symbol doesn't exist;
 * 8. an OVR doesn't relax a SEC in the manifest, a FEAT's `boundedBy` names
 *    anything but a SEC or INV entry in the manifest, an entry's `dependsOn`
 *    names one of its own manifest, or one no other manifest declares as
 *    accepted or observed, or an expectations option names the wrong kind of
 *    entry;
 * 9. a port or adapter slot names a symbol missing from its API report.
 *
 * A candidate with no passing cover isn't a failure: it is listed in
 * `untested`.
 */
export function checkManifest(
  input: ManifestCheckInputInterface,
): ManifestCheckResultInterface {
  const parsed = manifestSchema.safeParse(input.manifest);
  if (!parsed.success) {
    return {
      errors: formatIssues('manifest', parsed.error.issues),
      untested: [],
      manifest: undefined,
    };
  }

  const manifest = parsed.data;
  const errors: string[] = [];
  const untested: string[] = [];

  if (manifest.package !== input.packageName) {
    errors.push(
      `manifest.package is ${manifest.package}, but the package is ${input.packageName}`,
    );
  }
  checkIds(manifest, errors);
  checkDecisions(manifest, input.decisions, errors);
  checkReferences(manifest, input, errors);
  checkCovers(manifest, input.cases, errors, untested);

  return { errors, untested, manifest };
}
