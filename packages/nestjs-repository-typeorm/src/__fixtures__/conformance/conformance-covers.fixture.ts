import { covers } from '@tsyche/assurance-ledger/covers';

import {
  type ConformanceTestApiInterface,
  tagConformanceSections,
} from '@bitwild/nestjs-repository/conformance/adapter';

/** The adapter-contract claims each conformance section checks. */
const SECTION_CLAIMS: Readonly<Record<string, readonly string[]>> = {
  metadata: [
    'REPOSITORY-SEC-077',
    'REPOSITORY-FEAT-016',
    'REPOSITORY-FEAT-039',
  ],
  'read translation': ['REPOSITORY-OPT-006'],
  counts: ['REPOSITORY-SEC-079'],
  writes: ['REPOSITORY-INV-033'],
};

/** Every case: the suite runs the adapter contract against this adapter. */
const SUITE_CLAIMS = [
  'REPOSITORY-FEAT-019',
  'REPOSITORY-FEAT-029',
  'REPOSITORY-SLOT-001',
];

/**
 * The runner's functions, each conformance case tagged with the claims its
 * section checks, so this adapter's run is their evidence.
 */
export function coveredConformanceTestApi(
  test: ConformanceTestApiInterface,
): ConformanceTestApiInterface {
  return tagConformanceSections(test, (section, fn) =>
    covers([...SUITE_CLAIMS, ...(SECTION_CLAIMS[section] ?? [])], fn),
  );
}
