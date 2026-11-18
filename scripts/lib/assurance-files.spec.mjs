import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { missingAssuranceFiles } from './assurance-files.mjs';

const pkg = {
  name: '@scratch/widgets',
  exports: {
    '.': { types: './dist/index.d.ts' },
    './extra': { types: './dist/extra.d.ts' },
    './manifest': { types: './dist/manifest.d.ts' },
  },
};

let root;
let pkgDir;

/** A repo whose root and package hold every assurance file. */
function completeRepo() {
  root = mkdtempSync(join(tmpdir(), 'assurance-files-'));
  pkgDir = join(root, 'packages', 'widgets');
  mkdirSync(join(root, 'assurance', 'decisions'), { recursive: true });
  mkdirSync(join(pkgDir, 'assurance', 'decisions'), { recursive: true });
  mkdirSync(join(pkgDir, 'assurance', 'api'), { recursive: true });
  writeFileSync(join(pkgDir, 'assurance', 'findings.json'), '[]\n');
  for (const stem of ['index', 'extra', 'manifest']) {
    writeFileSync(join(pkgDir, 'assurance', 'api', `${stem}.api.md`), '');
  }
}

describe('missingAssuranceFiles', () => {
  beforeEach(completeRepo);
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it('finds nothing missing in a complete repo', () => {
    expect(missingAssuranceFiles(root, pkgDir, pkg)).toEqual([]);
  });

  it('reports a missing assurance/decisions/ in the package', () => {
    rmSync(join(pkgDir, 'assurance', 'decisions'), { recursive: true });

    expect(missingAssuranceFiles(root, pkgDir, pkg)).toEqual([
      '@scratch/widgets: assurance/decisions/ is missing',
    ]);
  });

  it('reports a missing assurance/decisions/ at the root', () => {
    rmSync(join(root, 'assurance', 'decisions'), { recursive: true });

    expect(missingAssuranceFiles(root, pkgDir, pkg)).toEqual([
      'the root assurance/decisions/ is missing',
    ]);
  });

  it('reports a missing assurance/findings.json', () => {
    rmSync(join(pkgDir, 'assurance', 'findings.json'));

    expect(missingAssuranceFiles(root, pkgDir, pkg)).toEqual([
      '@scratch/widgets: assurance/findings.json is missing',
    ]);
  });

  it('reports each entry point whose API report is missing', () => {
    rmSync(join(pkgDir, 'assurance', 'api', 'extra.api.md'));

    expect(missingAssuranceFiles(root, pkgDir, pkg)).toEqual([
      '@scratch/widgets: assurance/api/extra.api.md is missing for ./extra (run pnpm api:update)',
    ]);
  });
});
