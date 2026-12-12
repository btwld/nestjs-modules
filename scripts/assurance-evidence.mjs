/**
 * `pnpm assurance:evidence`: run the unit and e2e tests with the Assurance
 * Ledger covers reporter, check the run against the ledger (evidence.md, v0
 * decisions: covers) with the Rockets profile, and hold assurance/REPORT.md
 * to the result.
 *
 *   pnpm assurance:evidence                 check (fails if REPORT.md differs)
 *   pnpm assurance:evidence --update        also rewrite assurance/REPORT.md
 *   pnpm assurance:evidence --run <file>... check run files already written
 *                                           (all parts of one run), run no tests
 *   pnpm assurance:evidence --no-build      skip tsc -b and the API models
 *
 * 1. Builds (tsc -b) and each entry point's API model
 *    (scripts/api-report.mjs --model), which the profile's adapter-slot check
 *    reads.
 * 2. Deletes assurance/.runs/, then runs the unit tests and the e2e tests
 *    under one ASSURANCE_RUN_ID, each with
 *    `@tsyche/assurance-ledger/vitest-reporter` writing its part
 *    (assurance/.runs/unit.json, e2e.json), coverage off. Docker specs aren't
 *    run: a cover from them doesn't count.
 * 3. Merges the parts (one run id, or the check refuses them) and runs
 *    `checkEvidence` with the profiles from assurance/config.mjs (rockets@0.1,
 *    scripts/assurance/rockets-profile.mjs), even after a failed test, so the
 *    result is complete.
 * 4. Renders the report (`buildReport`, grouped by ext.rockets.kind, with
 *    the run's covers; no run id or time, so it changes only when the ledger
 *    or the covers do) and compares it with assurance/REPORT.md.
 *
 * Exits non-zero if a step failed, the evidence check has findings, or the
 * report differs (without --update).
 */
import { spawnSync } from 'child_process';
import { randomUUID } from 'crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

import { buildReport, loadLedgerDir, readLedger, renderReportMarkdown } from '@tsyche/assurance-ledger';
import { checkEvidence, loadCoversRuns, renderEvidence } from '@tsyche/assurance-ledger/evidence';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RUNS_DIR = join(ROOT, 'assurance', '.runs');
const REPORT_FILE = join(ROOT, 'assurance', 'REPORT.md');
const GROUP_BY = 'ext.rockets.kind';

/** `{ update, build, runs }` from the command line. */
export function parseArgs(argv) {
  const out = { update: false, build: true, runs: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--update') out.update = true;
    else if (arg === '--no-build') out.build = false;
    else if (arg === '--run') {
      if (!argv[i + 1]) throw new Error('--run needs a file');
      out.runs.push(resolve(argv[++i]));
    } else throw new Error(`unknown argument ${arg}`);
  }
  return out;
}

/**
 * Check run files against the ledger in `root`/assurance with the config's
 * profiles, and render the report.
 *
 * @returns `{ result, report, text }`: the evidence result, the report
 *   markdown, and the evidence summary to print
 */
export async function evidenceAndReport(root, runFiles) {
  const config = (await import(pathToFileURL(join(root, 'assurance', 'config.mjs')).href)).default;
  const profiles = config.profiles ?? [];
  const { ledger, issues } = loadLedgerDir(join(root, 'assurance'));
  if (issues.length) throw new Error(`assurance: ${issues.map((issue) => issue.reason).join('; ')}`);
  const view = await readLedger(ledger);
  const run = loadCoversRuns(runFiles);
  const result = await checkEvidence(view, run, { profiles });
  const report = renderReportMarkdown(await buildReport(view, { run, groupBy: GROUP_BY, profiles }), { run: true });
  return { result, report, text: renderEvidence(result, view.namespace) };
}

function runTests() {
  const bin = (name) => join(ROOT, 'node_modules', '.bin', name);
  const run = (command, args, env = {}) =>
    spawnSync(command, args, { cwd: ROOT, stdio: 'inherit', env: { ...process.env, ...env } }).status === 0;
  const runId = randomUUID();
  const reporters = ['--reporter=default', '--reporter=@tsyche/assurance-ledger/vitest-reporter', '--coverage.enabled=false'];
  const part = (name) => ({ ASSURANCE_RUN_ID: runId, ASSURANCE_COVERS_FILE: join(RUNS_DIR, `${name}.json`) });

  rmSync(RUNS_DIR, { recursive: true, force: true });
  const unit = run(bin('vitest'), ['run', ...reporters], part('unit'));
  const e2e = run(bin('vitest'), ['run', '--config', './vitest.config-e2e.ts', ...reporters], part('e2e'));
  if (!unit) process.stderr.write('assurance:evidence: unit tests failed\n');
  if (!e2e) process.stderr.write('assurance:evidence: e2e tests failed\n');
  return { passed: unit && e2e, files: ['unit', 'e2e'].map((name) => join(RUNS_DIR, `${name}.json`)) };
}

function build() {
  const ok = (command, args) => spawnSync(command, args, { cwd: ROOT, stdio: 'inherit' }).status === 0;
  if (!ok(join(ROOT, 'node_modules', '.bin', 'tsc'), ['-b'])) return 'tsc -b failed';
  if (!ok(process.execPath, [join(ROOT, 'scripts', 'api-report.mjs'), '--model'])) return 'the API models were not written';
  return undefined;
}

const invokedDirectly = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  const args = parseArgs(process.argv.slice(2));
  if (args.build) {
    const problem = build();
    if (problem) {
      process.stderr.write(`assurance:evidence: ${problem}\n`);
      process.exit(1);
    }
  }
  let testsPassed = true;
  let files = args.runs;
  if (!files.length) {
    const tests = runTests();
    testsPassed = tests.passed;
    files = tests.files;
    const missing = files.filter((file) => !existsSync(file));
    if (missing.length) {
      process.stderr.write(`assurance:evidence: no run file written: ${missing.join(', ')}\n`);
      process.exit(1);
    }
  }
  const { result, report, text } = await evidenceAndReport(ROOT, files);
  process.stdout.write(`${text}\n`);

  const current = existsSync(REPORT_FILE) ? readFileSync(REPORT_FILE, 'utf8') : undefined;
  let reportOk = current === report;
  if (args.update && !reportOk) {
    writeFileSync(REPORT_FILE, report);
    process.stdout.write('  wrote assurance/REPORT.md\n');
    reportOk = true;
  } else if (!reportOk) {
    process.stderr.write(
      `assurance:evidence: assurance/REPORT.md is ${current === undefined ? 'missing' : 'out of date'} (run pnpm assurance:evidence --update and review the diff)\n`,
    );
  }
  process.exit(testsPassed && result.pass && reportOk ? 0 : 1);
}
