import { defineManifest } from '../define-manifest.js';
import { type ManifestCheckInputInterface } from '../interfaces/manifest-check-input.interface.js';
import { type ManifestDecisionRecordInterface } from '../interfaces/manifest-decision-record.interface.js';
import { type ManifestTestCaseInterface } from '../interfaces/manifest-test-case.interface.js';

const code = [{ file: 'src/widget.ts', symbol: 'Widget#save' }];

/**
 * A valid manifest with one entry of each kind: an accepted SEC, an observed
 * INV, an accepted `wont` FEAT with no refusal, and an accepted OVR that
 * relaxes the SEC through an expectations option.
 */
export const fixtureManifest = defineManifest({
  schemaVersion: 1,
  module: 'REPOSITORY',
  package: '@concepta/nestjs-repository',
  baseline: '8793322c00f7207ac6fc4f823d63b9b59d55b29c',
  asvsVersion: '5.0.0',
  entries: [
    {
      kind: 'SEC',
      id: 'REPOSITORY-SEC-001',
      title: 'Own columns only',
      statement: 'A write naming a column outside the entity is refused.',
      evidence: { code, facts: ['F12'] },
      asvs: 'V8.2.1',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-001',
    },
    {
      kind: 'INV',
      id: 'REPOSITORY-INV-001',
      title: 'Results hold own columns',
      statement: 'A read result holds only the entity’s own columns.',
      evidence: { code },
      status: 'observed',
    },
    {
      kind: 'FEAT',
      id: 'REPOSITORY-FEAT-001',
      title: 'No implicit joins',
      statement:
        'The repository never joins a relation the caller did not name.',
      evidence: { code },
      commitment: 'wont',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-001',
    },
    {
      kind: 'OVR',
      id: 'REPOSITORY-OVR-001',
      title: 'Eager results',
      statement: 'An opted-in repository may return unjoined relations.',
      evidence: { code },
      relaxes: 'REPOSITORY-SEC-001',
      option: 'forRoot.entities[].allowEagerRelations',
      status: 'accepted',
      decidedIn: 'REPOSITORY-DEC-001',
    },
  ],
  retired: [
    {
      id: 'REPOSITORY-INV-002',
      retiredIn: 'REPOSITORY-DEC-001',
      reason: 'Merged into REPOSITORY-INV-001.',
    },
  ],
  expectations: {
    options: [
      {
        path: 'forRoot.entities[].allowEagerRelations',
        absentMeans: 'Results hold own columns and joined relations only.',
        classification: 'override',
        entry: 'REPOSITORY-OVR-001',
      },
    ],
  },
  ports: [],
  adapterSlots: [
    {
      name: 'repository adapter',
      symbol: 'RepositoryAdapterInterface',
      entryPoint: '.',
      conformance: './conformance/adapter',
      implementations: ['@concepta/nestjs-repository-typeorm'],
    },
  ],
});

export const fixtureDecisions: ManifestDecisionRecordInterface[] = [
  {
    id: 'REPOSITORY-DEC-001',
    status: 'accepted',
    affects: ['REPOSITORY-SEC-001'],
    path: 'packages/nestjs-repository/assurance/decisions/001-baseline.md',
  },
];

/** A passing test case covering `ids`. */
export function passingCase(
  name: string,
  ...ids: string[]
): ManifestTestCaseInterface {
  return {
    file: 'packages/nestjs-repository/src/__tests__/widget.spec.ts',
    name: `widget > ${name}`,
    covers: ids,
    outcome: 'passed',
  };
}

/** Test cases giving every fixture entry that needs one a passing cover. */
export const fixtureCases: ManifestTestCaseInterface[] = [
  passingCase('refuses unknown columns', 'REPOSITORY-SEC-001'),
  passingCase('returns own columns', 'REPOSITORY-INV-001'),
  passingCase('returns unjoined relations when opted in', 'REPOSITORY-OVR-001'),
];

/** A check input that passes; tests vary one part of it. */
export function fixtureInput(
  overrides: Partial<ManifestCheckInputInterface> = {},
): ManifestCheckInputInterface {
  return {
    manifest: fixtureManifest,
    packageName: '@concepta/nestjs-repository',
    cases: fixtureCases,
    decisions: fixtureDecisions,
    codeSymbolExists: () => true,
    apiSymbolExists: () => true,
    foreignEntryStatus: () => undefined,
    ...overrides,
  };
}
