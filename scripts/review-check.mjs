/**
 * `pnpm review:check`: every local gate in one command, check-only.
 *
 * Runs, in order: lint (a warning fails), lint:md, tsc -b, test:all,
 * assurance:check, assurance:evidence (check mode) and api:check
 * (scripts/lib/review-gates.mjs).
 * Stops at the first gate that fails, printing its name, the tail of its
 * output and the path of its full log. A gate marked `echo`
 * (assurance:check) has its output printed even when it passes. Nothing is
 * fixed or updated.
 *
 * The client-artifact grep is not here: it stays a manual step.
 */
import { spawn } from 'child_process';
import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

import { REVIEW_GATES, runGates } from './lib/review-gates.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LOG_DIR = mkdtempSync(join(tmpdir(), 'review-check-'));
const logFile = (gate) =>
  join(LOG_DIR, `${gate.name.replace(/[^a-z0-9]+/gi, '-')}.log`);

/** Run one gate through pnpm, keeping its output in a log file. */
function run(gate) {
  const started = Date.now();
  process.stdout.write(`review:check: ${gate.name} ...\n`);
  return new Promise((resolve) => {
    const child = spawn('pnpm', gate.args, {
      cwd: ROOT,
      env: { ...process.env, FORCE_COLOR: '0' },
    });
    let output = '';
    child.stdout.on('data', (chunk) => (output += chunk));
    child.stderr.on('data', (chunk) => (output += chunk));
    child.on('close', (code) => {
      writeFileSync(logFile(gate), output);
      if (gate.echo && code === 0) process.stdout.write(output);
      const seconds = Math.round((Date.now() - started) / 1000);
      process.stdout.write(
        `review:check: ${gate.name} ${code === 0 ? 'passed' : 'FAILED'} (${seconds}s)\n`,
      );
      resolve({ status: code ?? 1, output });
    });
  });
}

const { passed, failed } = await runGates(REVIEW_GATES, run);

if (failed) {
  const gate = REVIEW_GATES.find(({ name }) => name === failed.name);
  process.stderr.write(
    `\n${failed.tail}\n\nreview:check: FAILED at ${failed.name} ` +
      `(exit ${failed.status}); passed before it: ${passed.join(', ') || 'none'}.\n` +
      `Full log: ${gate ? logFile(gate) : LOG_DIR}\n`,
  );
  process.exit(1);
}

process.stdout.write(
  `\nreview:check: every gate passed (${passed.join(', ')}).\n`,
);
