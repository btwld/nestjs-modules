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
 * - loads the built manifest (dist/manifest.js) and runs checkManifest() from
 *   @concepta/nestjs-core/manifest-tools: the strict schema (including
 *   schemaVersion and the package name), ids, decision references, code and
 *   API references, and covers;
 * - runs checkFindings() on assurance/findings.json, when the package has one;
 * - renders the lock file and compares it with assurance/manifest.lock.md.
 *
 * Then, once over all test cases, checkCoverOwnership(): a covered id whose
 * module has no package manifest fails. SHARED-* ids are the one exception
 * and are ignored: no package manifest owns SHARED, and core's own specs use
 * SHARED ids to exercise covers() without claiming a package's entry.
 *
 * The lookups the checks need are supplied here: code symbols through the
 * TypeScript compiler API, API symbols from each entry point's API Extractor
 * model (dist/api-extractor/*.api.json, rebuilt by test:manifest), and
 * decision records from the front matter of NNN-*.md in
 * assurance/decisions/, at the root and in each package.
 */
import { createHash } from 'crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { basename, dirname, join } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

import {
  ApiItemContainerMixin,
  ApiItemKind,
  ApiModel,
} from '@microsoft/api-extractor-model';
import ts from 'typescript';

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

// --- Code symbols (TypeScript compiler API) ------------------------------

function declaredSymbols(path) {
  const source = ts.createSourceFile(
    path,
    readFileSync(path, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  const symbols = new Map();
  const memberNames = (members) =>
    new Set(
      members
        .map((member) => member.name)
        .filter((name) => name && (ts.isIdentifier(name) || ts.isStringLiteral(name)))
        .map((name) => name.text),
    );
  for (const statement of source.statements) {
    if (
      (ts.isClassDeclaration(statement) || ts.isInterfaceDeclaration(statement)) &&
      statement.name
    ) {
      symbols.set(statement.name.text, memberNames(statement.members));
    } else if (
      (ts.isFunctionDeclaration(statement) ||
        ts.isTypeAliasDeclaration(statement) ||
        ts.isEnumDeclaration(statement) ||
        ts.isModuleDeclaration(statement)) &&
      statement.name
    ) {
      symbols.set(statement.name.text, new Set());
    } else if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name)) {
          symbols.set(declaration.name.text, new Set());
        }
      }
    }
  }
  return symbols;
}

function codeLookup(pkgDir) {
  const cache = new Map();
  return (file, symbol) => {
    const path = join(pkgDir, file);
    if (!existsSync(path)) return false;
    if (!cache.has(path)) cache.set(path, declaredSymbols(path));
    const [name, member] = symbol.split('#');
    const members = cache.get(path).get(name);
    return members !== undefined && (member === undefined || members.has(member));
  };
}

// --- API symbols (dist/api-extractor/*.api.json) -------------------------

/** Kinds a `#constructor` member names: a class's and an interface's. */
const CONSTRUCTOR_KINDS = new Set([
  ApiItemKind.Constructor,
  ApiItemKind.ConstructSignature,
]);

/**
 * Whether `item` has a member named `member`. A constructor has no name in
 * the model, so `#constructor` matches one by kind.
 */
function hasMember(item, member) {
  if (!ApiItemContainerMixin.isBaseClassOf(item)) return false;
  if (member === 'constructor') {
    return item.members.some((child) => CONSTRUCTOR_KINDS.has(child.kind));
  }
  return item.findMembersByName(member).length > 0;
}

/**
 * Look API symbols up in each entry point's API Extractor model, written by
 * `scripts/api-report.mjs` (`--model` in test:manifest) from the current
 * dist/. The model knows what is a member, so a parameter of the same name
 * no longer passes for one.
 */
function apiLookup(pkgDir, pkg) {
  const entryPoints = new Map();
  for (const [subpath, entry] of Object.entries(pkg.exports ?? {})) {
    if (!entry?.types) continue;
    const path = join(
      pkgDir,
      'dist',
      'api-extractor',
      `${basename(entry.types, '.d.ts')}.api.json`,
    );
    if (existsSync(path)) {
      const [entryPoint] = new ApiModel().loadPackage(path).entryPoints;
      if (entryPoint) entryPoints.set(subpath, entryPoint);
    }
  }
  return (entryPoint, symbol) => {
    const items = entryPoints.get(entryPoint)?.findMembersByName(
      symbol.split('#')[0],
    );
    if (!items || items.length === 0) return false;
    const member = symbol.split('#')[1];
    return member === undefined || items.some((item) => hasMember(item, member));
  };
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

for (const { dir, pkg } of packages) {
  const manifestFile = join(dir, pkg.exports['./manifest'].default);
  if (!existsSync(manifestFile)) {
    fail(`${pkg.name}: ${pkg.exports['./manifest'].default} not built (run tsc -b)`);
    continue;
  }
  const { manifest } = await import(pathToFileURL(manifestFile).href);
  // Taken before the schema check, so a manifest that fails it still owns its
  // module's covers instead of turning each into a second error.
  if (typeof manifest?.module === 'string') manifestModules.push(manifest.module);
  const decisions = [
    ...rootDecisions,
    ...readDecisions(join(dir, 'assurance', 'decisions')),
  ];
  const apiSymbolExists = apiLookup(dir, pkg);

  const result = checkManifest({
    manifest,
    packageName: pkg.name,
    cases,
    decisions,
    codeSymbolExists: codeLookup(dir),
    apiSymbolExists,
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
