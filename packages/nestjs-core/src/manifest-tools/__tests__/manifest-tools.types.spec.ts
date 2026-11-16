import { coversFor } from '../covers-for.js';
import { type ManifestEntry } from '../interfaces/manifest.type.js';

import { fixtureManifest } from '../__fixtures__/manifest.fixture.js';

// Compile-time checks, enforced by `tsc -b` (an unused `@ts-expect-error` is
// itself an error). Each refused case sits next to a valid twin that differs
// in one field, so a directive can't be satisfied by an unrelated error.

const evidence = { code: [{ file: 'src/widget.ts', symbol: 'Widget' }] };
const base = { title: 'Title', statement: 'Statement.', evidence };

export const validCandidate: ManifestEntry = {
  ...base,
  kind: 'SEC',
  id: 'REPOSITORY-SEC-001',
  status: 'candidate',
};

// @ts-expect-error a SEC is never 'observed'
export const observedSec: ManifestEntry = {
  ...base,
  kind: 'SEC',
  id: 'REPOSITORY-SEC-001',
  status: 'observed',
};

export const validAccepted: ManifestEntry = {
  ...base,
  kind: 'SEC',
  id: 'REPOSITORY-SEC-001',
  status: 'accepted',
  decidedIn: 'REPOSITORY-DEC-001',
};

// @ts-expect-error an accepted entry needs decidedIn
export const acceptedWithoutDecision: ManifestEntry = {
  ...base,
  kind: 'SEC',
  id: 'REPOSITORY-SEC-001',
  status: 'accepted',
};

export const twoDigits: ManifestEntry = {
  ...base,
  kind: 'SEC',
  // @ts-expect-error two digits
  id: 'REPOSITORY-SEC-01',
  status: 'candidate',
};

export const fourDigits: ManifestEntry = {
  ...base,
  kind: 'SEC',
  // @ts-expect-error four digits
  id: 'REPOSITORY-SEC-0001',
  status: 'candidate',
};

// @ts-expect-error a SEC entry needs a SEC id
export const kindMismatch: ManifestEntry = {
  ...base,
  kind: 'SEC',
  id: 'REPOSITORY-INV-001',
  status: 'candidate',
};

const covers = coversFor(fixtureManifest);

export const validCover = covers('REPOSITORY-SEC-001', () => undefined);

export const unknownCover = () =>
  // @ts-expect-error not an id in the manifest
  covers('REPOSITORY-SEC-404', () => undefined);

describe('manifest-tools types', () => {
  it('are checked by tsc -b; this file only needs to compile', () => {
    expect(validCandidate.status).toBe('candidate');
  });
});
