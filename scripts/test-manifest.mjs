/**
 * `pnpm test:manifest`: run every unit and e2e test with the JUnit reporter,
 * then run the manifest check against the results.
 *
 *   pnpm test:manifest           check
 *   pnpm test:manifest --update  also rewrite each assurance/manifest.lock.md
 *
 * 1. Deletes junit.xml and junit-e2e.xml, so a stale file can never pass.
 * 2. Builds (tsc -b).
 * 3. Runs the unit tests into junit.xml and the e2e tests into junit-e2e.xml,
 *    coverage off. Docker specs aren't run: a cover from them doesn't count.
 * 4. Fails if either file is missing, then runs scripts/check-manifest.mjs,
 *    even after a failed test, so the report is complete.
 * Exits non-zero if any step failed.
 */
import { spawnSync } from 'child_process';
import { existsSync, rmSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const bin = (name) => join(ROOT, 'node_modules', '.bin', name);
const run = (command, args) =>
  spawnSync(command, args, { cwd: ROOT, stdio: 'inherit' }).status === 0;

const junit = (file) => [
  '--reporter=default',
  '--reporter=junit',
  `--outputFile.junit=./${file}`,
  '--coverage.enabled=false',
];

const JUNIT_FILES = ['junit.xml', 'junit-e2e.xml'];
JUNIT_FILES.forEach((file) => rmSync(join(ROOT, file), { force: true }));

if (!run(bin('tsc'), ['-b'])) {
  process.stderr.write('test:manifest: tsc -b failed\n');
  process.exit(1);
}

const unitPassed = run(bin('vitest'), ['run', ...junit('junit.xml')]);
const e2ePassed = run(bin('vitest'), [
  'run',
  '--config',
  './vitest.config-e2e.ts',
  ...junit('junit-e2e.xml'),
]);

const missing = JUNIT_FILES.filter((file) => !existsSync(join(ROOT, file)));
if (missing.length > 0) {
  process.stderr.write(`test:manifest: ${missing.join(', ')} not written\n`);
  process.exit(1);
}

const checkPassed = run(process.execPath, [
  join(ROOT, 'scripts', 'check-manifest.mjs'),
  ...process.argv.slice(2),
]);

if (!unitPassed) process.stderr.write('test:manifest: unit tests failed\n');
if (!e2ePassed) process.stderr.write('test:manifest: e2e tests failed\n');
process.exit(unitPassed && e2ePassed && checkPassed ? 0 : 1);
