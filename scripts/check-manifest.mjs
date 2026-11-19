/**
 * Manifest check: hold every package manifest to its code, its decision
 * records, its API reports, its findings ledger and the test results.
 *
 *   node scripts/check-manifest.mjs           check
 *   node scripts/check-manifest.mjs --update  also rewrite assurance/manifest.lock.md
 *
 * Normally run through `pnpm test:manifest`, which produces the covers file
 * this reads (assurance/.covers.json). It must hold the unit and the e2e
 * run, both from the same run: a missing or mixed file fails the check
 * rather than letting covers silently vanish.
 *
 * For each package whose exports map has `./manifest`:
 * - fails if an assurance file is missing (scripts/lib/assurance-files.mjs):
 *   its assurance/decisions/ or the root's, its assurance/findings.json, or
 *   the assurance/api/ report of any entry point;
 * - loads the built manifest (dist/manifest.js) and runs checkManifest() from
 *   @concepta/nestjs-core/manifest-tools: the strict schema (including
 *   schemaVersion and the package name), ids, decision references, code and
 *   API references, an entry's dependsOn against the other packages'
 *   manifests (all loaded before any is checked), and covers;
 * - runs checkFindings() on assurance/findings.json;
 * - renders the lock file and compares it with assurance/manifest.lock.md.
 *
 * Then, once over all test cases, checkCoverOwnership(): a covered id whose
 * module has no package manifest fails. SHARED-* ids are the one exception
 * and are ignored: no package manifest owns SHARED, and core's own specs use
 * SHARED ids to exercise covers() without claiming a package's entry.
 *
 * The lookups the checks need are supplied here: code symbols through the
 * TypeScript compiler API (scripts/lib/code-lookup.mjs), API symbols from
 * each entry point's API Extractor model (scripts/lib/api-lookup.mjs; the
 * models are rebuilt by test:manifest, and a missing one fails), and
 * decision records from the front matter of NNN-*.md in
 * assurance/decisions/, at the root and in each package.
 */
import { createHash } from 'crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

import { loadApiLookup } from './lib/api-lookup.mjs';
import { missingAssuranceFiles } from './lib/assurance-files.mjs';
import { codeLookup } from './lib/code-lookup.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const COVERS_FILE = join(ROOT, 'assurance', '.covers.json');
const COVERS_PROJECTS = ['unit', 'e2e'];
const RECORD_FILE = /^\d{3}-[a-z0-9-]+\.md$/;
const update = process.argv.includes('--update');

const {
  checkManifest,
  checkFindings,
  checkCoverOwnership,
  readCoversRun,
  renderManifestLock,
} = await import(
  pathToFileURL(join(ROOT, 'packages/nestjs-core/dist/manifest-tools.js')).href
);

const errors = [];
const fail = (message) => errors.push(message);

// --- Covers (assurance/.covers.json) -------------------------------------

if (!existsSync(COVERS_FILE)) {
  process.stderr.write(
    'check-manifest: missing assurance/.covers.json; run pnpm test:manifest\n',
  );
  process.exit(1);
}
const coversRun = readCoversRun(
  JSON.parse(readFileSync(COVERS_FILE, 'utf8')),
  COVERS_PROJECTS,
);
if (coversRun.errors.length > 0) {
  process.stderr.write(`check-manifest: ${coversRun.errors.join('\n')}\n`);
  process.exit(1);
}
const cases = coversRun.cases;

// --- Decision records ----------------------------------------------------

function frontMatter(path) {
  const text = readFileSync(path, 'utf8');
  const block = text.match(/^---\n([\s\S]*?)\n---/);
  if (!block) return undefined;
  const fields = {};
  let listKey;
  for (const raw of block[1].split('\n')) {
    const line = raw.replace(/\s+#.*$/, '');
    const item = line.match(/^\s*-\s+(.+)$/);
    if (item && listKey) {
      fields[listKey].push(item[1].trim());
      continue;
    }
    const pair = line.match(/^([a-z-]+):\s*(.*)$/);
    if (!pair) continue;
    const [, key, value] = pair;
    listKey = undefined;
    if (value.startsWith('[')) {
      fields[key] = value
        .replace(/^\[|\]$/g, '')
        .split(',')
        .map((part) => part.trim())
        .filter((part) => part.length > 0);
    } else if (value === '') {
      fields[key] = [];
      listKey = key;
    } else {
      fields[key] = value.replace(/^["']|["']$/g, '');
    }
  }
  return fields;
}

function readDecisions(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => RECORD_FILE.test(name))
    .flatMap((name) => {
      const path = join(dir, name);
      const fields = frontMatter(path);
      const where = path.slice(ROOT.length + 1);
      if (!fields || typeof fields.id !== 'string' || typeof fields.status !== 'string') {
        fail(`${where}: front matter needs id and status`);
        return [];
      }
      return [
        {
          id: fields.id,
          status: fields.status,
          affects: Array.isArray(fields.affects) ? fields.affects : [],
          path: where,
        },
      ];
    });
}


// --- Per package ---------------------------------------------------------

const rootDecisions = readDecisions(join(ROOT, 'assurance', 'decisions'));
const hash = (text) =>
  `sha256:${createHash('sha256').update(text).digest('hex').slice(0, 12)}`;

const packages = readdirSync(join(ROOT, 'packages'))
  .map((name) => join(ROOT, 'packages', name))
  .filter((dir) => existsSync(join(dir, 'package.json')))
  .map((dir) => ({
    dir,
    pkg: JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')),
  }))
  .filter(({ pkg }) => pkg.exports?.['./manifest']);

/** The module of every package manifest, for checkCoverOwnership(). */
const manifestModules = [];

/** Every built manifest, loaded before any is checked, by package name. */
const built = new Map();
for (const { dir, pkg } of packages) {
  const manifestFile = join(dir, pkg.exports['./manifest'].default);
  if (existsSync(manifestFile)) {
    const { manifest } = await import(pathToFileURL(manifestFile).href);
    built.set(pkg.name, manifest);
  }
}

/**
 * The status of every entry of every built manifest, by id, so a check can
 * resolve an entry's dependsOn in another package's manifest.
 */
const entryStatus = new Map(
  [...built.values()].flatMap((manifest) =>
    Array.isArray(manifest?.entries)
      ? manifest.entries.map((entry) => [entry.id, entry.status])
      : [],
  ),
);

for (const { dir, pkg } of packages) {
  // The root's message is the same for every package: report it once.
  missingAssuranceFiles(ROOT, dir, pkg)
    .filter((message) => !errors.includes(message))
    .forEach(fail);
  if (!built.has(pkg.name)) {
    fail(`${pkg.name}: ${pkg.exports['./manifest'].default} not built (run tsc -b)`);
    continue;
  }
  const manifest = built.get(pkg.name);
  // Taken before the schema check, so a manifest that fails it still owns its
  // module's covers instead of turning each into a second error.
  if (typeof manifest?.module === 'string') manifestModules.push(manifest.module);
  const decisions = [
    ...rootDecisions,
    ...readDecisions(join(dir, 'assurance', 'decisions')),
  ];
  const api = loadApiLookup(dir, pkg);
  api.errors.forEach(fail);
  const { apiSymbolExists } = api;

  const result = checkManifest({
    manifest,
    packageName: pkg.name,
    cases,
    decisions,
    codeSymbolExists: codeLookup(dir),
    apiSymbolExists,
    foreignEntryStatus: (id) => entryStatus.get(id),
  });
  result.errors.forEach((message) => fail(`${pkg.name}: ${message}`));
  if (!result.manifest) continue;

  const findingsFile = join(dir, 'assurance', 'findings.json');
  if (existsSync(findingsFile)) {
    checkFindings({
      findings: JSON.parse(readFileSync(findingsFile, 'utf8')),
      manifest: result.manifest,
      decisions,
      apiSymbolExists,
    }).forEach((message) => fail(`${pkg.name}: ${message}`));
  }

  const lockFile = join(dir, 'assurance', 'manifest.lock.md');
  const lock = renderManifestLock(result.manifest, cases, hash);
  const current = existsSync(lockFile) ? readFileSync(lockFile, 'utf8') : undefined;
  if (update && current !== lock) {
    writeFileSync(lockFile, lock);
    process.stdout.write(`  wrote ${pkg.name} assurance/manifest.lock.md\n`);
  } else if (current !== lock) {
    fail(
      `${pkg.name}: assurance/manifest.lock.md is ${current === undefined ? 'missing' : 'out of date'} (run pnpm test:manifest --update and review the diff)`,
    );
  }

  const entries = result.manifest.entries.length;
  const untested = result.untested.length;
  process.stdout.write(
    `  ${pkg.name}: ${entries} entr${entries === 1 ? 'y' : 'ies'}, ${untested} untested candidate(s)${untested ? `: ${result.untested.join(', ')}` : ''}\n`,
  );
}

checkCoverOwnership(cases, manifestModules).forEach(fail);

process.stdout.write(
  `check-manifest: ${packages.length} manifest(s), ${cases.length} test cases read, ${errors.length} error(s)\n`,
);
if (errors.length > 0) {
  process.stderr.write(errors.map((message) => `  FAIL  ${message}\n`).join(''));
  process.exit(1);
}
