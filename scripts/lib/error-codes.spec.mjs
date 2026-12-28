/**
 * Checks SHARED-STD-003 (SHARED-DEC-012): every errorCode a v8 package defines
 * ends in `_ERROR`. The v8 packages are the ones the root tsconfig.json
 * references; a package's codes are the string literals its shipped source
 * assigns to `errorCode`.
 */
import { covers } from '@tsyche/assurance-ledger/covers';
import { readdirSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

const ASSIGNED = /\berrorCode\s*=(?!=)\s*(['"`])([^'"`]*)\1/g;
const ANY_ASSIGNMENT = /\berrorCode\s*=(?!=)\s*(.)/g;
const NOT_SHIPPED = /(^|\/)(__tests__|__fixtures__)\/|\.(spec|e2e-spec|docker-spec|test-d)\.ts$/;

/** The codes `source` assigns to `errorCode` as string literals, in order. */
function assignedCodes(source) {
  return [...source.matchAll(ASSIGNED)].map((m) => m[2]);
}

/** How many assignments to `errorCode` in `source` are not a string literal. */
function unreadableAssignments(source) {
  return [...source.matchAll(ANY_ASSIGNMENT)].filter((m) => !`'"\``.includes(m[1])).length;
}

/** The directories of the packages the root tsconfig.json references. */
function v8Packages() {
  const tsconfig = JSON.parse(readFileSync(join(ROOT, 'tsconfig.json'), 'utf8'));
  return tsconfig.references.map((ref) => join(ROOT, ref.path));
}

/** The shipped TypeScript sources under a package's src/, by path relative to the repository. */
function shippedSources(pkgDir) {
  const src = join(pkgDir, 'src');
  return readdirSync(src, { recursive: true })
    .map(String)
    .filter((path) => path.endsWith('.ts') && !NOT_SHIPPED.test(path))
    .sort()
    .map((path) => ({
      file: join(src, path).slice(ROOT.length + 1),
      source: readFileSync(join(src, path), 'utf8'),
    }));
}

describe('error codes (SHARED-STD-003)', () => {
  it(
    'reads the codes a source assigns, in a constructor or as a field',
    covers('SHARED-STD-003', () => {
      const source = `
        public errorCode = 'RUNTIME_ERROR';
        constructor() { this.errorCode = "SOME_ERROR"; }
        if (error.errorCode === 'COMPARED') {}
      `;
      expect(assignedCodes(source)).toEqual(['RUNTIME_ERROR', 'SOME_ERROR']);
      expect(unreadableAssignments(source)).toBe(0);
    }),
  );

  it(
    'counts an assignment that is not a string literal as unreadable',
    covers('SHARED-STD-003', () => {
      expect(unreadableAssignments('this.errorCode = code;')).toBe(1);
    }),
  );

  describe('in this repository', () => {
    const sources = v8Packages().flatMap(shippedSources);

    it(
      'gives every errorCode a v8 package defines the _ERROR suffix',
      covers('SHARED-STD-003', () => {
        const codes = sources.flatMap(({ file, source }) =>
          assignedCodes(source).map((code) => ({ file, code })),
        );
        expect(codes.length).toBeGreaterThan(0);
        expect(codes.filter(({ code }) => !code.endsWith('_ERROR'))).toEqual([]);
      }),
    );

    it(
      'assigns every errorCode as a string literal, so the check reads them all',
      covers('SHARED-STD-003', () => {
        expect(
          sources.filter(({ source }) => unreadableAssignments(source) > 0).map(({ file }) => file),
        ).toEqual([]);
      }),
    );
  });
});
