/**
 * `pnpm test:manifest`: run every unit and e2e test with the covers reporter,
 * then run the manifest check against the results.
 *
 *   pnpm test:manifest           check
 *   pnpm test:manifest --update  also rewrite each assurance/manifest.lock.md
 *
 * 1. Deletes assurance/.covers.json, so a stale file can never pass.
 * 2. Builds (tsc -b), then each entry point's API model
 *    (scripts/api-report.mjs --model), which the check reads API symbols from.
 * 3. Runs the unit tests and then the e2e tests under one run id, with
 *    scripts/covers-reporter.mjs writing both into assurance/.covers.json,
 *    coverage off. Docker specs aren't run: a cover from them doesn't count.
 * 4. Fails if the file is missing, then runs scripts/check-manifest.mjs,
 *    even after a failed test, so the report is complete.
 * Exits non-zero if any step failed.
 */
import { spawnSync } from 'child_process';
import { randomUUID } from 'crypto';
import { existsSync, rmSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const COVERS_FILE = join(ROOT, 'assurance', '.covers.json');
const RUN_ID = randomUUID();
const bin = (name) => join(ROOT, 'node_modules', '.bin', name);
const run = (command, args, env = {}) =>
  spawnSync(command, args, {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, ...env },
  }).status === 0;

const reporters = [
  '--reporter=default',
  '--reporter=./scripts/covers-reporter.mjs',
  '--coverage.enabled=false',
];
const covers = (project) => ({
  COVERS_RUN_ID: RUN_ID,
  COVERS_PROJECT: project,
});

rmSync(COVERS_FILE, { force: true });

if (!run(bin('tsc'), ['-b'])) {
  process.stderr.write('test:manifest: tsc -b failed\n');
  process.exit(1);
}

// The API models the check reads its API symbols from, built from this dist/.
if (!run(process.execPath, [join(ROOT, 'scripts', 'api-report.mjs'), '--model'])) {
  process.stderr.write('test:manifest: the API models were not written\n');
  process.exit(1);
}

const unitPassed = run(bin('vitest'), ['run', ...reporters], covers('unit'));
const e2ePassed = run(
  bin('vitest'),
  ['run', '--config', './vitest.config-e2e.ts', ...reporters],
  covers('e2e'),
);

if (!existsSync(COVERS_FILE)) {
  process.stderr.write('test:manifest: assurance/.covers.json not written\n');
  process.exit(1);
}

const checkPassed = run(process.execPath, [
  join(ROOT, 'scripts', 'check-manifest.mjs'),
  ...process.argv.slice(2),
]);

if (!unitPassed) process.stderr.write('test:manifest: unit tests failed\n');
if (!e2ePassed) process.stderr.write('test:manifest: e2e tests failed\n');
process.exit(unitPassed && e2ePassed && checkPassed ? 0 : 1);
