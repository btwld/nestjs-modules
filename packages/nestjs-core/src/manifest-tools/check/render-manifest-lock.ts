import { type ManifestTestCaseInterface } from '../interfaces/manifest-test-case.interface.js';
import { type Manifest } from '../interfaces/manifest.type.js';

/**
 * Render a manifest's lock file: one section per entry, sorted by id, with
 * its kind, status, deciding record, a FEAT's `boundedBy`, its `dependsOn`, a
 * hash of its statement, and the names of the passing tests that cover it.
 *
 * Committed and compared like an API report, so a reworded statement, a
 * status change, a different deciding record, a changed bound, or a covering
 * test renamed or deleted shows up as a diff. The output is deterministic: covers are
 * deduplicated and sorted, and timings and hosts are left out. `hash` is
 * supplied by the caller (for example a truncated SHA-256), so this entry
 * point needs no crypto module.
 */
export function renderManifestLock(
  manifest: Manifest,
  cases: ManifestTestCaseInterface[],
  hash: (text: string) => string,
): string {
  const lines = [
    `# ${manifest.package} manifest lock`,
    '',
    'Generated from the manifest and the test results. Do not edit.',
  ];

  const entries = [...manifest.entries].sort((a, b) =>
    a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
  );
  for (const entry of entries) {
    const decided =
      entry.status === 'accepted' || entry.status === 'rejected'
        ? ` · decidedIn: ${entry.decidedIn}`
        : '';
    const covers = [
      ...new Set(
        cases
          .filter(
            (testCase) =>
              testCase.outcome === 'passed' &&
              testCase.covers.includes(entry.id),
          )
          .map((testCase) => `${testCase.file} › ${testCase.name}`),
      ),
    ].sort();

    const bounds =
      entry.kind === 'FEAT' && entry.boundedBy
        ? [`- boundedBy: ${[...new Set(entry.boundedBy)].sort().join(', ')}`]
        : [];
    const dependencies = entry.dependsOn
      ? [`- dependsOn: ${[...new Set(entry.dependsOn)].sort().join(', ')}`]
      : [];

    lines.push(
      '',
      `## ${entry.id}`,
      '',
      `- kind: ${entry.kind} · status: ${entry.status}${decided}`,
      ...bounds,
      ...dependencies,
      `- statement: ${hash(entry.statement)}`,
      covers.length === 0 ? '- covers: none' : '- covers:',
      ...covers.map((name) => `  - ${name}`),
    );
  }

  return `${lines.join('\n')}\n`;
}
