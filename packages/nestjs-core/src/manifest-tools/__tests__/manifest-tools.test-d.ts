import { coversFor } from '../covers-for.js';
import { type ManifestEntry } from '../interfaces/manifest.type.js';

import { fixtureManifest } from '../__fixtures__/manifest.fixture.js';

// Type-level checks, run by `vitest --typecheck` (an unused
// `@ts-expect-error` fails its test). Each refused case sits next to a valid
// twin that differs in one field, so a directive can't be satisfied by an
// unrelated error.

const evidence = { code: [{ file: 'src/widget.ts', symbol: 'Widget' }] };
const base = { title: 'Title', statement: 'Statement.', evidence };

describe('manifest-tools types', () => {
  describe('ManifestEntry', () => {
    it('accepts a SEC candidate', () => {
      const entry: ManifestEntry = {
        ...base,
        kind: 'SEC',
        id: 'REPOSITORY-SEC-001',
        status: 'candidate',
      };
      assertType<ManifestEntry>(entry);
    });

    it("refuses a SEC that is 'observed'", () => {
      // @ts-expect-error a SEC is never 'observed'
      const entry: ManifestEntry = {
        ...base,
        kind: 'SEC',
        id: 'REPOSITORY-SEC-001',
        status: 'observed',
      };
      assertType<ManifestEntry>(entry);
    });

    it('accepts an accepted entry with decidedIn', () => {
      const entry: ManifestEntry = {
        ...base,
        kind: 'SEC',
        id: 'REPOSITORY-SEC-001',
        status: 'accepted',
        decidedIn: 'REPOSITORY-DEC-001',
      };
      assertType<ManifestEntry>(entry);
    });

    it('refuses an accepted entry without decidedIn', () => {
      // @ts-expect-error an accepted entry needs decidedIn
      const entry: ManifestEntry = {
        ...base,
        kind: 'SEC',
        id: 'REPOSITORY-SEC-001',
        status: 'accepted',
      };
      assertType<ManifestEntry>(entry);
    });

    it('refuses an id with two digits', () => {
      const entry: ManifestEntry = {
        ...base,
        kind: 'SEC',
        // @ts-expect-error two digits
        id: 'REPOSITORY-SEC-01',
        status: 'candidate',
      };
      assertType<ManifestEntry>(entry);
    });

    it('refuses an id with four digits', () => {
      const entry: ManifestEntry = {
        ...base,
        kind: 'SEC',
        // @ts-expect-error four digits
        id: 'REPOSITORY-SEC-0001',
        status: 'candidate',
      };
      assertType<ManifestEntry>(entry);
    });

    it('refuses a SEC entry with another kind’s id', () => {
      // @ts-expect-error a SEC entry needs a SEC id
      const entry: ManifestEntry = {
        ...base,
        kind: 'SEC',
        id: 'REPOSITORY-INV-001',
        status: 'candidate',
      };
      assertType<ManifestEntry>(entry);
    });
  });

  describe('covers()', () => {
    const covers = coversFor(fixtureManifest);

    it('accepts an id in the manifest', () => {
      assertType(covers('REPOSITORY-SEC-001', () => undefined));
    });

    it('refuses an id that is not in the manifest', () => {
      // @ts-expect-error not an id in the manifest
      assertType(covers('REPOSITORY-SEC-404', () => undefined));
    });
  });
});
