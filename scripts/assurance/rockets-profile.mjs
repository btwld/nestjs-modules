/**
 * The Rockets evidence profile (`rockets@0.1`) for `@tsyche/assurance-ledger`.
 * Registered in assurance/config.mjs (`profiles`), so `assurance-ledger
 * evidence` and `report` apply it, and used by scripts/assurance-evidence.mjs.
 * Pinned: a change to this file must be reviewed like the ledger
 * (scripts/assurance-check.mjs, assurance/import/pins.json).
 *
 * Vocabulary (`ext.rockets`):
 * - on a claim's content, or a proposal's proposed content: `kind` (SEC, INV,
 *   FEAT, OVR for entries; STD for a standard; `option`, `adapter-slot`),
 *   `title`, `commitment` (will | wont, FEAT), `enforcedBy` (a `ts:` locator,
 *   wont FEAT), `boundedBy` (SEC/INV ids, FEAT), `relaxes` (a SEC id, OVR),
 *   `option` (an option path, OVR), `asvs`, `dependsOn` (entry ids not yet
 *   settled, kept out of the core field); for an option: `module`, `package`,
 *   `path`, `absentMeans`, `classification` (unclassified | feature-switch |
 *   override) and `entry`; for an adapter slot: `module`, `package`, `name`,
 *   `symbol`, `entryPoint`, `conformance`, `implementations`;
 * - on a proposal statement: `entry` (the entry id it will be settled under)
 *   with `status` (observed | candidate), or `label` (option | adapter-slot);
 * - on a finding (a `notes` or `opposes` statement): `kind` (stale-doc,
 *   contradiction, untested-guarantee, gap, api-change, reopen-request) and
 *   `cites` (an entry that is not a settled claim; a settled one is `about`).
 *   Its fingerprint is the spec's `ext.assurance.fingerprint`.
 *
 * An "entry" is a claim or an entry proposal whose kind is SEC, INV, FEAT or
 * OVR. Its status is `accepted` (settled), `withdrawn`, `observed` or
 * `candidate` (open proposal), or `declined`.
 *
 * Cover rules:
 * - R1: an open entry proposal that is not a candidate (observed) needs a
 *   passing cover, whatever its content: behaviour seen in the code, even a
 *   won't, is shown by a test until a decision settles or declines it. A
 *   proposal with no status counts as observed (V1 also reports it).
 * - A cover naming an entry id that is still an open proposal counts for that
 *   proposal (resolveCover via `ext.rockets.entry`).
 * - A settled claim follows the evidence module's default: enforced needs a
 *   passing cover. A won't FEAT is enforced only with enforcedBy (V2).
 *
 * Checks (each finding fails the evidence check):
 * - V1: vocabulary: every settled claim, and every labelled or entry proposal,
 *   has a known `kind`; an open proposal whose content has a kind, or whose id
 *   is an entry's (`<ENTRY>.proposal`, `<MODULE>-OPT-NNN.proposal`,
 *   `<MODULE>-SLOT-NNN.proposal`), carries its entry and status, or its label; an entry's id has its kind (`<MODULE>-<KIND>-NNN`) and
 *   a title; an entry proposal has a status, observed or candidate; a label
 *   matches its content's kind; no unknown field.
 * - V2: a FEAT has commitment will or wont; a wont is enforced exactly when it
 *   names enforcedBy; a will names none.
 * - V3: an option or adapter slot has every field, valid, and the module of
 *   its id.
 * - P1: a SEC or OVR is never observed.
 * - P2: an OVR relaxes a SEC entry of its own module, and a settled, enforced
 *   OVR's relaxed SEC has a passing cover.
 * - P3: a FEAT's boundedBy names SEC or INV entries of its own module that
 *   are neither withdrawn nor declined.
 * - P4: an option classified feature-switch or override names a FEAT or OVR
 *   entry of its module; an OVR's option is an option of its module.
 * - P5: an entry's dependsOn (the core field, plus `ext.rockets.dependsOn`)
 *   names no entry of its own module (that is boundedBy) and only entries of
 *   other modules that are accepted or observed.
 * - P6: every subject of a settled claim and of an open proposal, and every
 *   enforcedBy, resolves: `ts:<file>#<Symbol[.member]>` to a top-level
 *   declaration (and member) in that file (scripts/lib/code-lookup.mjs),
 *   `ts:<dir or file>` and `file:<path>` to something that exists. Any other
 *   scheme does not resolve.
 * - P7: each adapter slot's symbol is in the API model of its entry point
 *   (scripts/lib/api-lookup.mjs; `node scripts/api-report.mjs --model` first).
 * - F1: a finding (a note or objection with a kind or fingerprint, or a
 *   `<MODULE>-FND-NNN` id) has a known kind and a fingerprint, `<cited id>|<assertion>`
 *   or `<MODULE>|<entry point>:<Symbol>[#member]|<assertion>|<subject>`, with
 *   a known assertion and, for the second form, its own module.
 * - F2: no two findings share a fingerprint.
 * - F3: an open finding's cited id (fingerprint), `about` and `cites` agree;
 *   `cites` names an entry that is not a settled claim; a located
 *   fingerprint's symbol is in the API model of its entry point; a reopen
 *   request opposes a settled claim that is not withdrawn. An answered finding is history and is
 *   only held to F1 and F2.
 *
 * The SEC "real component" cover rule is a review rule, not code.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { apiModelPath, loadApiLookup } from '../lib/api-lookup.mjs';
import { codeLookup } from '../lib/code-lookup.mjs';

export const ENTRY_KINDS = new Set(['SEC', 'INV', 'FEAT', 'OVR']);
export const KINDS = new Set([...ENTRY_KINDS, 'STD', 'option', 'adapter-slot']);
export const FINDING_KINDS = new Set(['stale-doc', 'contradiction', 'untested-guarantee', 'gap', 'api-change', 'reopen-request']);
export const ASSERTIONS = new Set(['refuses', 'allows', 'returns', 'persists', 'reports', 'throws-code', 'doc-claim', 'untested', 'api-change']);
const GONE = new Set(['withdrawn', 'declined']);
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const ENTRY_ID = /^([A-Z]+)-(SEC|INV|FEAT|OVR)-\d{3}$/;
/** `<cited id>|<assertion>`. */
const CITED = /^([A-Z]+-(?:SEC|INV|FEAT|OVR)-\d{3})\|([a-z-]+)$/;
/** `<MODULE>|<entry point>:<Symbol>[#member]|<assertion>|<subject>`. */
const LOCATED = /^([A-Z]+)\|(\.(?:\/[a-z0-9-]+)*):([A-Za-z_$][\w$]*(?:#[A-Za-z_$][\w$]*)?)\|([a-z-]+)\|([^|]*)$/;
const ENTRY_POINT = /^\.(\/[a-z0-9-]+)*$/;
/** Ids of statements that stand for an entry, an option or an adapter slot. */
const LABELLED_ID = /^[A-Z]+-(?:(?:SEC|INV|FEAT|OVR)-\d{3}|OPT-\d{3}|SLOT-\d{3})\.proposal$/;
const FINDING_ID = /^[A-Z]+-FND-\d{3}$/;
const FIELDS = {
  SEC: ['kind', 'title', 'asvs', 'dependsOn'],
  INV: ['kind', 'title', 'dependsOn'],
  FEAT: ['kind', 'title', 'commitment', 'enforcedBy', 'boundedBy', 'dependsOn'],
  OVR: ['kind', 'title', 'relaxes', 'option', 'dependsOn'],
  STD: ['kind'],
  option: ['kind', 'module', 'package', 'path', 'absentMeans', 'classification', 'entry'],
  'adapter-slot': ['kind', 'module', 'package', 'name', 'symbol', 'entryPoint', 'conformance', 'implementations'],
};
const nonEmpty = (x) => typeof x === 'string' && x.trim().length > 0;

/** The module code an id starts with: `REPOSITORY` for `REPOSITORY-SEC-001`. */
export const moduleOf = (id) => {
  const dash = id.indexOf('-');
  return dash === -1 ? id : id.slice(0, dash);
};

/**
 * Every entry the ledger knows, by entry id: settled and withdrawn claims,
 * then entry proposals (`ext.rockets.entry`) with no claim of that id.
 * Includes claims of other kinds (STD, option) with their kind, so callers
 * filter with ENTRY_KINDS.
 */
export function entryIndex(view) {
  const index = new Map();
  for (const claim of view.claims.values()) {
    const content = claim.withdrawn ? claim.lastContent : claim.content;
    index.set(claim.id, {
      id: claim.id,
      kind: content?.ext?.rockets?.kind,
      status: claim.withdrawn ? 'withdrawn' : 'accepted',
      enforced: content?.enforced !== false,
      content,
      subject: claim.withdrawn ? undefined : claim.id,
    });
  }
  for (const statement of view.statements.values()) {
    const record = statement.record;
    const entry = record.ext?.rockets?.entry;
    if (record.stance !== 'proposes' || typeof entry !== 'string') continue;
    if (index.has(entry) || statement.replacedBy) continue;
    const label = record.ext.rockets.status;
    let status;
    if (!statement.answer) status = label === 'candidate' ? 'candidate' : 'observed';
    else if (statement.answer.outcome === 'declined') status = 'declined';
    else continue; // accepted: its claim is indexed
    const content = record.proposal?.content;
    index.set(entry, {
      id: entry,
      kind: content?.ext?.rockets?.kind,
      status,
      enforced: content?.enforced !== false,
      content,
      subject: statement.answer ? undefined : statement.id,
      statement: statement.id,
    });
  }
  return index;
}

/** Claims and open proposals whose content has `ext.rockets.kind === kind`. */
function labelled(view, kind) {
  const out = [];
  for (const claim of view.claims.values()) {
    if (!claim.withdrawn && claim.content?.ext?.rockets?.kind === kind) {
      out.push({ id: claim.id, ...claim.content.ext.rockets });
    }
  }
  for (const statement of view.statements.values()) {
    const content = statement.record.proposal?.content;
    if (
      statement.record.stance === 'proposes' &&
      !statement.answer &&
      !statement.replacedBy &&
      content?.ext?.rockets?.kind === kind
    ) {
      out.push({ id: statement.id, ...content.ext.rockets });
    }
  }
  return out;
}

/** Workspace packages by name: `{ dir, pkg }`. */
function readPackages(root) {
  const dir = join(root, 'packages');
  const out = new Map();
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    const file = join(dir, name, 'package.json');
    if (!existsSync(file)) continue;
    const pkg = JSON.parse(readFileSync(file, 'utf8'));
    out.set(pkg.name, { dir: join(dir, name), pkg });
  }
  return out;
}

/** `ts:` and `file:` locators against the working tree. Any other scheme does not resolve. */
export function locatorResolver(root) {
  const lookups = new Map();
  const lookup = (dir) => {
    if (!lookups.has(dir)) lookups.set(dir, codeLookup(dir));
    return lookups.get(dir);
  };
  let packages;
  return (locator) => {
    if (locator.startsWith('file:')) return existsSync(join(root, locator.slice(5)));
    if (!locator.startsWith('ts:')) return false;
    const [target, symbol] = locator.slice(3).split('#');
    if (target.startsWith('@')) {
      packages ??= readPackages(root);
      return packages.has(target) && symbol === undefined;
    }
    if (symbol === undefined) return existsSync(join(root, target));
    const parts = target.split('/');
    const inPackage = parts[0] === 'packages' && parts.length > 2;
    const dir = inPackage ? join(root, parts[0], parts[1]) : root;
    const file = inPackage ? parts.slice(2).join('/') : target;
    const [name, ...members] = symbol.split('.');
    if (members.length > 1) return false;
    return lookup(dir)(file, members.length ? `${name}#${members[0]}` : name);
  };
}

/** `apiSymbolExists(packageName, entryPoint, symbol)` from the API models. */
export function apiResolver(root) {
  let packages;
  const lookups = new Map();
  return (packageName, entryPoint, symbol) => {
    packages ??= readPackages(root);
    const found = packages.get(packageName);
    if (!found) return { exists: false, problem: `no workspace package ${packageName}` };
    if (!lookups.has(packageName)) lookups.set(packageName, loadApiLookup(found.dir, found.pkg));
    const { apiSymbolExists, errors } = lookups.get(packageName);
    const types = found.pkg.exports?.[entryPoint]?.types;
    if (types && !existsSync(apiModelPath(found.dir, types))) {
      return { exists: false, problem: errors.join('; ') || `no API model for ${entryPoint}` };
    }
    return { exists: apiSymbolExists(entryPoint, symbol) };
  };
}

/**
 * The workspace package a module's claims are about: the package directory
 * most of its entries' `ts:packages/<dir>/` subjects name.
 */
export function modulePackageResolver(root) {
  const cache = new WeakMap();
  let packages;
  return (module, view) => {
    if (!cache.has(view)) {
      const counts = new Map();
      for (const c of view.claims.values()) {
        for (const locator of c.content?.subjects ?? []) {
          const m = /^ts:packages\/([^/#]+)/.exec(locator);
          if (!m) continue;
          const key = `${moduleOf(c.id)}\u0000${m[1]}`;
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
      }
      const best = new Map();
      for (const [key, n] of counts) {
        const [mod, dir] = key.split('\u0000');
        if (!best.has(mod) || best.get(mod).n < n) best.set(mod, { dir, n });
      }
      cache.set(view, best);
    }
    const dir = cache.get(view).get(module)?.dir;
    if (!dir) return undefined;
    packages ??= readPackages(root);
    for (const [name, found] of packages) if (found.dir === join(root, 'packages', dir)) return name;
    return undefined;
  };
}

/**
 * Build the profile.
 *
 * @param options.root - the repository root (default: the working directory)
 * @param options.locatorExists - `(locator) => boolean`; default: the working tree
 * @param options.apiSymbol - `(packageName, entryPoint, symbol) => { exists, problem? }`; default: the API models
 * @param options.packageOfModule - `(module, view) => package name | undefined`; default: from the module's claim subjects
 */
export function rocketsProfile({
  root = process.cwd(),
  locatorExists = locatorResolver(root),
  apiSymbol = apiResolver(root),
  packageOfModule = modulePackageResolver(root),
} = {}) {
  const indexes = new WeakMap();
  const indexOf = (view) => {
    if (!indexes.has(view)) indexes.set(view, entryIndex(view));
    return indexes.get(view);
  };

  return {
    id: 'rockets',
    version: '0.1',

    requiresCover(subject) {
      const rockets = subject.ext?.rockets;
      // R1: behaviour seen in the code and not yet decided still needs a passing cover
      if (subject.kind === 'proposal' && typeof rockets?.entry === 'string') {
        return rockets.status !== 'candidate' ? true : undefined;
      }
      return undefined;
    },

    resolveCover(id, view) {
      if (view.ids.has(id)) return undefined;
      const entry = indexOf(view).get(id);
      return entry && (entry.status === 'observed' || entry.status === 'candidate')
        ? { kind: 'proposal', id: entry.statement }
        : undefined;
    },

    check(view, run, report) {
      const findings = [];
      const add = (subject, reason) => findings.push({ ...(subject ? { subject } : {}), reason });
      const index = indexOf(view);
      const live = [...index.values()].filter((e) => ENTRY_KINDS.has(e.kind) && !GONE.has(e.status));
      const where = (e) => e.subject ?? e.statement ?? e.id;
      const isEntry = (id, kinds, module) => {
        const t = index.get(id);
        return Boolean(t && kinds.includes(t.kind) && !GONE.has(t.status) && (!module || moduleOf(id) === module));
      };
      const reportOf = new Map(report.subjects.map((s) => [s.id, s]));
      const options = labelled(view, 'option');
      const slots = labelled(view, 'adapter-slot');
      const openProposals = [...view.statements.values()].filter(
        (s) => s.record.stance === 'proposes' && !s.answer && !s.replacedBy,
      );

      // V1-V3: vocabulary
      const vocabulary = (at, id, rockets, enforced) => {
        if (!rockets || !KINDS.has(rockets.kind)) {
          add(at, `${id}: ext.rockets.kind is ${JSON.stringify(rockets?.kind)}, not one of ${[...KINDS].join(', ')}`);
          return;
        }
        const allowed = FIELDS[rockets.kind];
        for (const key of Object.keys(rockets)) if (!allowed.includes(key)) add(at, `${id}: ext.rockets.${key} is not a field of a ${rockets.kind}`);
        if (ENTRY_KINDS.has(rockets.kind) && !nonEmpty(rockets.title)) add(at, `${id}: a ${rockets.kind} needs a title`);
        if (rockets.kind === 'FEAT') {
          if (rockets.commitment !== 'will' && rockets.commitment !== 'wont') {
            add(at, `${id}: a FEAT's commitment is will or wont, not ${JSON.stringify(rockets.commitment)}`);
          } else if (rockets.commitment === 'will' && rockets.enforcedBy !== undefined) {
            add(at, `${id}: enforcedBy is only for a wont FEAT`);
          } else if (rockets.commitment === 'wont' && (rockets.enforcedBy !== undefined) !== (enforced !== false)) {
            add(at, `${id}: a wont FEAT is enforced exactly when it names enforcedBy (enforced: ${enforced !== false})`);
          }
        }
        if (rockets.kind === 'option') {
          for (const key of ['module', 'package', 'path', 'absentMeans']) if (!nonEmpty(rockets[key])) add(at, `${id}: an option needs ${key}`);
          if (!['unclassified', 'feature-switch', 'override'].includes(rockets.classification)) {
            add(at, `${id}: an option's classification is unclassified, feature-switch or override, not ${JSON.stringify(rockets.classification)}`);
          } else if ((rockets.classification === 'unclassified') !== (rockets.entry === undefined)) {
            add(at, `${id}: an option names an entry exactly when it is classified`);
          }
        }
        if (rockets.kind === 'adapter-slot') {
          for (const key of ['module', 'package', 'name', 'symbol', 'conformance']) if (!nonEmpty(rockets[key])) add(at, `${id}: an adapter slot needs ${key}`);
          if (!ENTRY_POINT.test(rockets.entryPoint ?? '')) add(at, `${id}: an adapter slot's entryPoint is . or ./<path>, not ${JSON.stringify(rockets.entryPoint)}`);
          if (!Array.isArray(rockets.implementations) || !rockets.implementations.length || !rockets.implementations.every(nonEmpty)) {
            add(at, `${id}: an adapter slot names at least one implementing package`);
          }
        }
        if ((rockets.kind === 'option' || rockets.kind === 'adapter-slot') && nonEmpty(rockets.module) && moduleOf(id) !== rockets.module) {
          add(at, `${id}: its id is not of module ${rockets.module}`);
        }
      };
      for (const claim of view.claims.values()) {
        if (claim.withdrawn) continue;
        const rockets = claim.content?.ext?.rockets;
        vocabulary(claim.id, claim.id, rockets, claim.content?.enforced);
        if (rockets && ENTRY_KINDS.has(rockets.kind) && ENTRY_ID.exec(claim.id)?.[2] !== rockets.kind) {
          add(claim.id, `${claim.id}: a ${rockets.kind} claim's id is <MODULE>-${rockets.kind}-NNN`);
        }
      }
      for (const s of openProposals) {
        const label = s.record.ext?.rockets;
        const content = s.record.proposal?.content;
        if (!label) {
          // a plain proposal is outside the Rockets vocabulary, unless its content or id say otherwise
          if (content?.ext?.rockets?.kind !== undefined || LABELLED_ID.test(s.id)) {
            add(s.id, `${s.id}: a proposal of a Rockets kind needs ext.rockets.entry and status, or ext.rockets.label`);
          }
          continue;
        }
        for (const key of Object.keys(label)) {
          if (!['entry', 'status', 'label'].includes(key)) add(s.id, `${s.id}: ext.rockets.${key} is not a field of a proposal`);
        }
        if (label.entry !== undefined && label.label !== undefined) add(s.id, `${s.id}: a proposal stands for an entry or carries a label, not both`);
        if (label.entry !== undefined) {
          const m = ENTRY_ID.exec(String(label.entry));
          if (!m) add(s.id, `${s.id}: entry ${JSON.stringify(label.entry)} is not an entry id`);
          else if (content?.ext?.rockets?.kind !== m[2]) add(s.id, `${s.id}: entry ${label.entry} is a ${m[2]}, but the proposed kind is ${content?.ext?.rockets?.kind}`);
          if (label.status !== 'observed' && label.status !== 'candidate') {
            add(s.id, `${s.id}: an entry proposal's status is observed or candidate, not ${JSON.stringify(label.status)}`);
          }
        } else if (label.label !== undefined) {
          if (label.label !== 'option' && label.label !== 'adapter-slot') add(s.id, `${s.id}: label ${JSON.stringify(label.label)} is not option or adapter-slot`);
          else if (content?.ext?.rockets?.kind !== label.label) add(s.id, `${s.id}: labelled ${label.label}, but the proposed kind is ${content?.ext?.rockets?.kind}`);
        } else if (label.status !== undefined) {
          add(s.id, `${s.id}: a status without an entry`);
        }
        if (content && (label.entry !== undefined || label.label !== undefined)) vocabulary(s.id, s.id, content.ext?.rockets, content.enforced);
      }

      for (const e of live) {
        const rockets = e.content?.ext?.rockets ?? {};
        const module = moduleOf(e.id);
        // P1
        if (e.status === 'observed' && (e.kind === 'SEC' || e.kind === 'OVR')) {
          add(where(e), `entry ${e.id}: a ${e.kind} is never observed; label it candidate until a decision settles or declines it`);
        }
        if (e.kind === 'OVR') {
          // P2
          if (!isEntry(rockets.relaxes, ['SEC'], module)) {
            add(where(e), `entry ${e.id} relaxes: ${rockets.relaxes} is not a SEC entry of ${module}`);
          } else if (e.status === 'accepted' && e.enforced) {
            const target = index.get(rockets.relaxes);
            const covered = target.subject && (reportOf.get(target.subject)?.passing.length ?? 0) > 0;
            if (!covered) {
              add(where(e), `entry ${e.id}: accepted override, but the SEC it relaxes (${rockets.relaxes}) has no passing cover`);
            }
          }
          // P4 (OVR side)
          if (!options.some((o) => o.module === module && o.path === rockets.option)) {
            add(where(e), `entry ${e.id} option: ${rockets.option} is not an option of ${module}`);
          }
        }
        // P3
        if (e.kind === 'FEAT') {
          for (const id of rockets.boundedBy ?? []) {
            if (!isEntry(id, ['SEC', 'INV'], module)) {
              add(where(e), `entry ${e.id} boundedBy: ${id} is not a SEC or INV entry of ${module}`);
            }
          }
        }
        // P5
        for (const id of [...new Set([...(e.content?.dependsOn ?? []), ...(rockets.dependsOn ?? [])])]) {
          if (moduleOf(id) === module) {
            add(where(e), `entry ${e.id} dependsOn: ${id} is a ${module} id; name it in boundedBy`);
            continue;
          }
          const t = index.get(id);
          if (!t || !ENTRY_KINDS.has(t.kind)) add(where(e), `entry ${e.id} dependsOn: ${id} is not an entry of another module`);
          else if (t.status !== 'accepted' && t.status !== 'observed') {
            add(where(e), `entry ${e.id} dependsOn: ${id} is ${t.status}, not accepted or observed`);
          }
        }
        // P6 (enforcedBy)
        if (rockets.enforcedBy !== undefined) {
          if (typeof rockets.enforcedBy !== 'string' || !rockets.enforcedBy.startsWith('ts:')) {
            add(where(e), `entry ${e.id} enforcedBy: must be a ts: locator`);
          } else if (!locatorExists(rockets.enforcedBy)) {
            add(where(e), `entry ${e.id} enforcedBy: ${rockets.enforcedBy} does not resolve`);
          }
        }
      }

      // P6 (subjects): settled claims and open proposals; a declined proposal is history
      const withSubjects = [
        ...[...view.claims.values()].filter((c) => !c.withdrawn).map((c) => ({ id: c.id, content: c.content })),
        ...openProposals.map((s) => ({ id: s.id, content: s.record.proposal?.content })),
      ];
      for (const { id, content } of withSubjects) {
        for (const locator of content?.subjects ?? []) {
          if (!locatorExists(locator)) add(id, `${id}: subject ${locator} does not resolve`);
        }
      }

      // P4 (option side)
      for (const option of options) {
        if (option.classification === 'unclassified' || !['feature-switch', 'override'].includes(option.classification)) continue;
        const wanted = option.classification === 'override' ? 'OVR' : 'FEAT';
        if (typeof option.entry !== 'string' || !isEntry(option.entry, [wanted], option.module)) {
          add(option.id, `option ${option.module} ${option.path}: ${option.entry} is not a ${wanted} entry of ${option.module}`);
        }
      }
      // P7
      for (const slot of slots) {
        if (!nonEmpty(slot.package) || !nonEmpty(slot.symbol)) continue;
        const { exists, problem } = apiSymbol(slot.package, slot.entryPoint, slot.symbol);
        if (!exists) {
          add(slot.id, `${slot.name}: ${slot.symbol} is not in the API report of ${slot.package} ${slot.entryPoint}${problem ? ` (${problem})` : ''}`);
        }
      }

      // F1-F3: findings
      const fingerprints = new Map();
      for (const s of view.statements.values()) {
        const r = s.record;
        if ((r.stance !== 'notes' && r.stance !== 'opposes') || s.replacedBy) continue;
        const fingerprint = r.ext?.assurance?.fingerprint;
        const kind = r.ext?.rockets?.kind;
        if (fingerprint === undefined && kind === undefined && !FINDING_ID.test(s.id)) continue; // a note outside the findings vocabulary
        const module = moduleOf(s.id);
        if (!FINDING_KINDS.has(kind)) add(s.id, `${s.id}: a finding's kind is one of ${[...FINDING_KINDS].join(', ')}, not ${JSON.stringify(kind)}`);
        for (const key of Object.keys(r.ext?.rockets ?? {})) if (!['kind', 'cites'].includes(key)) add(s.id, `${s.id}: ext.rockets.${key} is not a field of a finding`);
        if (typeof fingerprint !== 'string') {
          add(s.id, `${s.id}: a finding needs a fingerprint (ext.assurance.fingerprint)`);
          continue;
        }
        if (fingerprints.has(fingerprint)) add(s.id, `${s.id}: fingerprint "${fingerprint}" is also ${fingerprints.get(fingerprint)}'s`);
        else fingerprints.set(fingerprint, s.id);
        const cited = CITED.exec(fingerprint);
        const located = cited ? null : LOCATED.exec(fingerprint);
        if (!cited && !located) {
          add(s.id, `${s.id}: "${fingerprint}" is not a fingerprint`);
          continue;
        }
        const assertion = cited ? cited[2] : located[4];
        if (!ASSERTIONS.has(assertion)) add(s.id, `${s.id}: unknown assertion "${assertion}"`);
        if (located && located[1] !== module) add(s.id, `${s.id}: fingerprint module ${located[1]} is not ${module}`);
        if (s.answer) continue; // answered: history
        const cites = r.ext?.rockets?.cites;
        const named = r.about ?? cites;
        if (cites !== undefined) {
          if (r.about !== undefined) add(s.id, `${s.id}: names a claim in about and cites ${cites}; use one`);
          else if (view.claims.has(cites) && !view.claims.get(cites).withdrawn) add(s.id, `${s.id}: cites ${cites}, a settled claim: name it in about`);
          else if (!index.has(cites) || !ENTRY_KINDS.has(index.get(cites).kind)) add(s.id, `${s.id}: cites ${cites}, which is not an entry`);
        }
        if (cited && named !== cited[1]) add(s.id, `${s.id}: its fingerprint names ${cited[1]}, so it is about or cites ${cited[1]}${named ? `, not ${named}` : ''}`);
        if (!cited && named !== undefined && index.has(named)) add(s.id, `${s.id}: it names ${named}, so its fingerprint is "${named}|<assertion>"`);
        if (located) {
          const pkg = packageOfModule(module, view);
          const { exists, problem } = pkg ? apiSymbol(pkg, located[2], located[3]) : { exists: false, problem: `no package for module ${module}` };
          if (!exists) add(s.id, `${s.id}: ${located[3]} is not in the API report of ${located[2]}${problem ? ` (${problem})` : ''}`);
        }
        if (kind === 'reopen-request' && (r.stance !== 'opposes' || !view.claims.has(r.about ?? '') || view.claims.get(r.about).withdrawn)) {
          add(s.id, `${s.id}: a reopen request opposes a settled claim that is not withdrawn`);
        }
      }

      return findings.sort((a, b) => cmp(a.subject ?? '', b.subject ?? '') || cmp(a.reason, b.reason));
    },
  };
}

export default rocketsProfile;
