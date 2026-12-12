/**
 * `pnpm assurance:check`: check the Assurance Ledger in assurance/ and what
 * guards it. Nothing here needs a build or a test run; whether the tests
 * cover the claims is `pnpm assurance:evidence`.
 *
 * History protection. The ledger is append-only: a record, once on the
 * target branch, is never edited, removed or reordered, and nothing is
 * inserted before it. The checker (`assurance-ledger check`,
 * @tsyche/assurance-ledger) proves that against a base. This runs it twice:
 *
 * 1. against the pinned import head (PINNED_IMPORT_HEAD): the imported
 *    records are as imported;
 * 2. against the ledger on the target branch (`--base-rev <base>`): every
 *    record already merged is unchanged and in place, and the change only
 *    appends. The base is ASSURANCE_BASE_REV if set, else
 *    `git merge-base HEAD <target>`, the target being ASSURANCE_TARGET if
 *    set, else origin/feature/version-8, else feature/version-8. A base that
 *    can't be resolved, or a git error reading it, fails the check.
 *
 * A base with no ledger yet (before the ledger is first merged) anchors
 * nothing beyond the import head. Then a ledger with records after the
 * import head fails unless ASSURANCE_ALLOW_UNANCHORED=1: the escape hatch
 * for the first merge only, whose review is what vouches for those records.
 *
 * In CI, run this script and the checker from the target branch, not from
 * the change under review, so a change can't weaken its own gate
 * (.github/workflows/assurance.yml).
 *
 * Trust roots are constants in this file, so neither moves by editing a
 * data file: the import head and the sha256 of the code the checks run
 * (REQUIRED_PINS: assurance/config.mjs, the evidence profile it imports, the
 * lookups the profile uses, and scripts/assurance-evidence.mjs).
 * assurance/import/IMPORT_HEAD and assurance/import/pins.json must agree
 * with them. Changes to this file and to scripts/lib/ledger-state.mjs are
 * reviewed like the ledger: every run prints their sha256.
 *
 * Blocks (exit 1) when:
 * - IMPORT_HEAD or pins.json is missing, unreadable or disagrees with the
 *   constants here, or pins.json lacks a required pin;
 * - a pinned file differs from its pin, or a scripts/assurance/*.mjs (specs
 *   aside) has no pin;
 * - either checker run fails or can't run;
 * - the base can't be resolved.
 *
 * Prints, without failing, every decision added after the import head (id,
 * title, who accepted it), so a reviewer sees each one.
 */
import { spawnSync } from 'child_process';
import { createHash } from 'crypto';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

import { loadLedgerState } from './lib/ledger-state.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** The ledger's head at the import; every later change is checked against it. */
export const PINNED_IMPORT_HEAD =
  'sha256:7114104ccd1a12a9db5f98a231978c4060bf5b58bacc8650ee1f58a34b22c900';

/**
 * The sha256 of the code the checks run, by repository path: the config, the
 * evidence profile it imports, the lookups the profile uses, and the
 * evidence script.
 */
export const REQUIRED_PINS = {
  'assurance/config.mjs':
    'd404d201806835fa2cf20e7c44960dc472f66e9b0b1872ab28cf390054c17bbe',
  'scripts/assurance/rockets-profile.mjs':
    '6753b76de57373efd9821a11d61cceed9db68c1989341e1d6042131980731c66',
  'scripts/assurance-evidence.mjs':
    '5bc444892a27e111dc93b2938f55d2be0f155978ea52026f13dd63be945d9141',
  'scripts/lib/api-lookup.mjs':
    '312a954775581b01d12d5b9f99b2d8a6c8af2d8e99de5f3724f2288d78256ba0',
  'scripts/lib/code-lookup.mjs':
    '1b333c88a7eb4b985541a05f8050eb4a2f2a30241b973bac6862d9a3a32b3404',
};

/** Files whose sha256 every run prints, for review. */
const REVIEWED_SCRIPTS = [
  'scripts/assurance-check.mjs',
  'scripts/lib/ledger-state.mjs',
];
const LEDGER = 'assurance';
const DEFAULT_TARGETS = ['origin/feature/version-8', 'feature/version-8'];

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

function defaultGit(root, args) {
  return spawnSync('git', args, { cwd: root, encoding: 'utf8' });
}

/** Run the checker against the import head (`{ expectedHead }`) or a base revision (`{ baseRev }`). */
function defaultRunChecker(root, { expectedHead, baseRev }) {
  const bin = join(root, 'node_modules', '.bin', 'assurance-ledger');
  const base = baseRev ? ['--base-rev', baseRev] : ['--expected-head', expectedHead];
  const run = spawnSync(
    bin,
    ['check', '--ledger', LEDGER, ...base, '--outside', 'worktree', '--json'],
    { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  return { bin, ...run };
}

/**
 * The base revision the change is checked against: `{ base, how }`, or
 * `{ error }`.
 */
export function resolveBase({ root, env, git }) {
  if (env.ASSURANCE_BASE_REV) {
    const r = git(root, ['rev-parse', '--verify', '--quiet', `${env.ASSURANCE_BASE_REV}^{commit}`]);
    return r.status === 0
      ? { base: r.stdout.trim(), how: `ASSURANCE_BASE_REV=${env.ASSURANCE_BASE_REV}` }
      : { error: `ASSURANCE_BASE_REV=${env.ASSURANCE_BASE_REV} is not a commit` };
  }
  const targets = env.ASSURANCE_TARGET ? [env.ASSURANCE_TARGET] : DEFAULT_TARGETS;
  for (const target of targets) {
    if (git(root, ['rev-parse', '--verify', '--quiet', `${target}^{commit}`]).status !== 0) continue;
    const r = git(root, ['merge-base', 'HEAD', target]);
    if (r.status === 0 && r.stdout.trim()) return { base: r.stdout.trim(), how: `merge-base of HEAD and ${target}` };
    return { error: `HEAD and ${target} have no merge base` };
  }
  return {
    error: `no target branch (${targets.join(', ')}) to take the base from; fetch it, or set ASSURANCE_TARGET or ASSURANCE_BASE_REV`,
  };
}

/** Run the checker; push its failures into `errors`. Returns its parsed result, if any. */
function check(root, runChecker, how, errors, label) {
  const checker = runChecker(root, how);
  if (checker.error) {
    errors.push(
      `could not run the checker ${checker.bin ?? 'assurance-ledger'}: ${checker.error.message} (is @tsyche/assurance-ledger installed?)`,
    );
    return undefined;
  }
  let result;
  try {
    result = JSON.parse(checker.stdout);
  } catch {
    result = undefined;
  }
  if (checker.status !== 0 || !result?.pass) {
    errors.push(
      `the ledger check against ${label} failed (exit ${checker.status ?? 'none'})` +
        (checker.stderr?.trim() ? `: ${checker.stderr.trim()}` : ''),
    );
    for (const failure of result?.failures ?? []) {
      errors.push(
        `  ${failure.invariant ? `invariant ${failure.invariant}` : failure.module ? `module ${failure.module}` : 'failure'}${failure.record ? ` (${failure.record})` : ''}: ${failure.reason}`,
      );
    }
  }
  return result;
}

/**
 * Run every check. The ledger state, git and the checker are injectable for
 * the spec.
 *
 * @returns `{ errors, lines }`: blocking messages and the report to print
 */
export async function assuranceCheck({
  root = ROOT,
  env = process.env,
  git = defaultGit,
  runChecker = defaultRunChecker,
  loadState = loadLedgerState,
  importHead = PINNED_IMPORT_HEAD,
} = {}) {
  const errors = [];
  const lines = [];
  const file = (rel) => join(root, rel);

  // --- Trust roots -------------------------------------------------------

  const headFile = 'assurance/import/IMPORT_HEAD';
  if (!existsSync(file(headFile))) {
    errors.push(`${headFile} is missing`);
  } else {
    const recorded = readFileSync(file(headFile), 'utf8').trim();
    if (recorded !== importHead) {
      errors.push(
        `${headFile} holds ${recorded}, but scripts/assurance-check.mjs pins ${importHead}`,
      );
    }
  }

  const pinsFile = 'assurance/import/pins.json';
  let pins = {};
  if (!existsSync(file(pinsFile))) {
    errors.push(`${pinsFile} is missing`);
  } else {
    try {
      pins = JSON.parse(readFileSync(file(pinsFile), 'utf8')).files ?? {};
    } catch (error) {
      errors.push(`${pinsFile} is not valid JSON: ${error.message}`);
    }
  }
  for (const [path, sha] of Object.entries(REQUIRED_PINS)) {
    if (!(path in pins)) errors.push(`${pinsFile} has no pin for ${path}`);
    else if (pins[path] !== sha) {
      errors.push(
        `${pinsFile} pins ${path} to ${pins[path]}, but scripts/assurance-check.mjs pins ${sha}`,
      );
    }
  }
  for (const [path, sha] of Object.entries(REQUIRED_PINS)) {
    if (!existsSync(file(path))) errors.push(`${path} is missing (pinned)`);
    else if (sha256(readFileSync(file(path))) !== sha) {
      errors.push(
        `${path} differs from its pin; review the change, then update the pin here and in ${pinsFile}`,
      );
    }
  }
  const pinDir = file('scripts/assurance');
  for (const name of existsSync(pinDir) ? readdirSync(pinDir).sort() : []) {
    const path = `scripts/assurance/${name}`;
    if (name.endsWith('.mjs') && !name.endsWith('.spec.mjs') && !(path in REQUIRED_PINS)) {
      errors.push(`${path} has no pin; pin it here and in ${pinsFile}`);
    }
  }

  for (const path of REVIEWED_SCRIPTS) {
    lines.push(
      `assurance:check: sha256 ${path} ${existsSync(file(path)) ? sha256(readFileSync(file(path))) : 'missing'}`,
    );
  }

  // --- The checker: against the import head, then the target branch ------

  const ledger = await loadState(root);
  ledger.errors.forEach((message) => errors.push(message));
  const importIndex = ledger.headIndex(importHead);

  const result = check(root, runChecker, { expectedHead: importHead }, errors, 'the import head');
  let basePassed = true;

  const base = resolveBase({ root, env, git });
  let baseLine;
  if (base.error) {
    errors.push(`could not resolve the base to check the change against: ${base.error}`);
    baseLine = 'base unresolved';
    basePassed = false;
  } else {
    const listed = git(root, ['ls-tree', '--name-only', base.base, '--', `${LEDGER}/ledger.json`]);
    if (listed.status !== 0) {
      errors.push(
        `could not read the base ${base.base.slice(0, 12)}: git ls-tree failed${listed.stderr?.trim() ? `: ${listed.stderr.trim()}` : ''}`,
      );
      baseLine = `base ${base.base.slice(0, 12)} unreadable`;
      basePassed = false;
    } else if (!listed.stdout.trim()) {
      const beyond = importIndex >= 0 && ledger.records > importIndex;
      baseLine = `base ${base.base.slice(0, 12)} (${base.how}) has no ledger yet; checked against the import head only`;
      if (beyond && env.ASSURANCE_ALLOW_UNANCHORED !== '1') {
        errors.push(
          `the base ${base.base.slice(0, 12)} has no ledger, and this ledger has ${ledger.records - importIndex} record(s) after the import head that no base anchors; ` +
            'for the first merge only, review them and rerun with ASSURANCE_ALLOW_UNANCHORED=1',
        );
        basePassed = false;
      } else if (beyond) {
        baseLine += `; ${ledger.records - importIndex} record(s) after it allowed unanchored (ASSURANCE_ALLOW_UNANCHORED=1)`;
      }
    } else {
      const onBase = check(root, runChecker, { baseRev: base.base }, errors, `base ${base.base.slice(0, 12)}`);
      basePassed = Boolean(onBase?.pass);
      baseLine = `base ${base.base.slice(0, 12)} (${base.how})${basePassed ? ': records on it unchanged' : ': FAILS'}`;
    }
  }

  // --- Report --------------------------------------------------------------

  const passes = Boolean(result?.pass) && basePassed && errors.length === 0;
  lines.unshift(
    `assurance:check: ${passes ? 'ledger passes' : 'ledger FAILS'}, head ${result?.inputs?.head ?? 'unknown'}; ${baseLine}`,
  );
  if (importIndex < 0) {
    lines.push(
      'assurance:check: the import head is not in the ledger, so the decisions since the import are unknown',
    );
  } else {
    const since = ledger.decisions.filter(({ index }) => index >= importIndex);
    if (since.length === 0) lines.push('assurance:check: no decisions since the import');
    else {
      lines.push(`assurance:check: ${since.length} decision(s) since the import:`);
      for (const decision of since) {
        lines.push(
          `  ${decision.id}  ${decision.title}  (accepted by ${decision.acceptedBy.join(', ') || 'nobody'})`,
        );
      }
    }
  }

  return { errors, lines };
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  const { errors, lines } = await assuranceCheck();
  for (const line of lines) process.stdout.write(`${line}\n`);
  if (errors.length > 0) {
    process.stderr.write(errors.map((message) => `  FAIL  ${message}\n`).join(''));
    process.stderr.write(`assurance:check: ${errors.length} error(s)\n`);
    process.exit(1);
  }
}
