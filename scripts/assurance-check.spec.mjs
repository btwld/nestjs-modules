import { spawnSync } from 'child_process';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';

import { decisionDigest, head } from '@tsyche/assurance-ledger';

import {
  assuranceCheck,
  PINNED_IMPORT_HEAD,
  REQUIRED_PINS,
  resolveBase,
} from './assurance-check.mjs';

const REPO = join(import.meta.dirname, '..');
const BASE = 'b'.repeat(40);

let root;

/** A repo that passes: the pinned files copied from this one. */
function passingRepo() {
  root = mkdtempSync(join(tmpdir(), 'assurance-check-'));
  const write = (path, text) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  for (const path of Object.keys(REQUIRED_PINS)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    copyFileSync(join(REPO, path), join(root, path));
  }
  write('assurance/import/IMPORT_HEAD', `${PINNED_IMPORT_HEAD}\n`);
  write('assurance/import/pins.json', JSON.stringify({ files: REQUIRED_PINS }));
}

/** The checker: passing, or failing with `failures` for one kind of run. */
const checker =
  ({ failBase = [], failImport = [] } = {}) =>
  (_root, how) => {
    const failures = how.baseRev ? failBase : failImport;
    return {
      status: failures.length ? 1 : 0,
      stdout: JSON.stringify({
        pass: failures.length === 0,
        inputs: { head: PINNED_IMPORT_HEAD },
        failures,
        mirrors: [],
      }),
      stderr: '',
    };
  };

const state = {
  errors: [],
  records: 1,
  decisions: [
    { id: 'WIDGET-DEC-001', index: 0, title: 'One', acceptedBy: ['marshall'] },
  ],
  headIndex: () => 1,
};

/**
 * git with `refs` resolvable (name -> sha), HEAD's merge base with any of
 * them being BASE, and a ledger at BASE when `ledgerAtBase`.
 */
const git =
  ({ refs = { 'origin/feature/version-8': BASE }, ledgerAtBase = true, gitError = false } = {}) =>
  (_root, args) => {
    const ok = (stdout = '') => ({ status: 0, stdout, stderr: '' });
    const no = { status: 1, stdout: '', stderr: 'no' };
    if (args[0] === 'rev-parse') {
      const ref = args[args.length - 1].replace(/\^\{commit\}$/, '');
      return ref in refs ? ok(`${refs[ref]}\n`) : no;
    }
    if (args[0] === 'merge-base') return args[2] in refs ? ok(`${BASE}\n`) : no;
    if (args[0] === 'ls-tree') {
      if (gitError) return { status: 128, stdout: '', stderr: 'fatal: bad object' };
      return ok(ledgerAtBase ? 'assurance/ledger.json\n' : '');
    }
    return no;
  };

function check(overrides = {}) {
  return assuranceCheck({
    root,
    env: {},
    git: git(),
    runChecker: checker(),
    loadState: async () => state,
    ...overrides,
  });
}

describe('assuranceCheck', () => {
  beforeEach(passingRepo);
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it('passes a repo that keeps every guard, checking against the import head and the base', async () => {
    const runs = [];
    const result = await check({
      runChecker: (r, how) => {
        runs.push(how);
        return checker()(r, how);
      },
    });
    expect(result.errors).toEqual([]);
    expect(runs).toEqual([{ expectedHead: PINNED_IMPORT_HEAD }, { baseRev: BASE }]);
    expect(result.lines[0]).toMatch(/^assurance:check: ledger passes, .*base bbbbbbbbbbbb \(merge-base of HEAD and origin\/feature\/version-8\): records on it unchanged$/);
    expect(result.lines).toContain('assurance:check: no decisions since the import');
  });

  it('fails when a record on the base was edited, removed or moved', async () => {
    const failBase = [{ invariant: 1, record: 'WIDGET-DEC-001', reason: 'base record 1 (WIDGET-DEC-001) was altered' }];
    const { errors, lines } = await check({ runChecker: checker({ failBase }) });
    expect(lines[0]).toMatch(/^assurance:check: ledger FAILS, .*: FAILS$/);
    expect(errors).toEqual([
      `the ledger check against base ${BASE.slice(0, 12)} failed (exit 1)`,
      '  invariant 1 (WIDGET-DEC-001): base record 1 (WIDGET-DEC-001) was altered',
    ]);
  });

  it('fails when an imported record was edited', async () => {
    const failImport = [{ invariant: 1, reason: 'no point has the expected head' }];
    expect((await check({ runChecker: checker({ failImport }) })).errors).toEqual([
      'the ledger check against the import head failed (exit 1)',
      '  invariant 1: no point has the expected head',
    ]);
  });

  it('checks against the import head only when the base has no ledger yet', async () => {
    const runs = [];
    const result = await check({
      git: git({ ledgerAtBase: false }),
      runChecker: (r, how) => {
        runs.push(how);
        return checker()(r, how);
      },
    });
    expect(result.errors).toEqual([]);
    expect(runs).toEqual([{ expectedHead: PINNED_IMPORT_HEAD }]);
    expect(result.lines[0]).toMatch(/has no ledger yet; checked against the import head only$/);
  });

  it('fails when the base cannot be resolved', async () => {
    const { errors } = await check({ git: git({ refs: {} }) });
    expect(errors).toEqual([
      'could not resolve the base to check the change against: no target branch (origin/feature/version-8, feature/version-8) to take the base from; fetch it, or set ASSURANCE_TARGET or ASSURANCE_BASE_REV',
    ]);
  });

  it('fails on a git error reading the base, rather than taking it for a base with no ledger', async () => {
    const { errors, lines } = await check({ git: git({ gitError: true }) });
    expect(errors).toEqual([`could not read the base ${BASE.slice(0, 12)}: git ls-tree failed: fatal: bad object`]);
    expect(lines[0]).toMatch(/ledger FAILS/);
  });

  it('fails when the base has no ledger and records follow the import head, unless allowed unanchored', async () => {
    const beyond = { ...state, records: 3, headIndex: () => 1 };
    const opts = { git: git({ ledgerAtBase: false }), loadState: async () => beyond };
    const refused = await check(opts);
    expect(refused.errors).toEqual([
      `the base ${BASE.slice(0, 12)} has no ledger, and this ledger has 2 record(s) after the import head that no base anchors; for the first merge only, review them and rerun with ASSURANCE_ALLOW_UNANCHORED=1`,
    ]);
    expect(refused.lines[0]).toMatch(/ledger FAILS/);
    const allowed = await check({ ...opts, env: { ASSURANCE_ALLOW_UNANCHORED: '1' } });
    expect(allowed.errors).toEqual([]);
    expect(allowed.lines[0]).toMatch(/2 record\(s\) after it allowed unanchored \(ASSURANCE_ALLOW_UNANCHORED=1\)$/);
  });

  it('fails on a pinned file that differs from its pin', async () => {
    writeFileSync(join(root, 'assurance/config.mjs'), '// changed\n');
    const { errors } = await check({ env: { ASSURANCE_ACK_BINDINGS: '1' } });
    expect(errors).toEqual([
      'assurance/config.mjs differs from its pin; review the change, then update the pin here and in assurance/import/pins.json',
    ]);
  });

  it('fails on an unpinned script under scripts/assurance', async () => {
    writeFileSync(join(root, 'scripts/assurance/extra.mjs'), '// new\n');
    expect((await check()).errors).toEqual([
      'scripts/assurance/extra.mjs has no pin; pin it here and in assurance/import/pins.json',
    ]);
  });

  it('fails when pins.json disagrees with the pins in the script', async () => {
    writeFileSync(
      join(root, 'assurance/import/pins.json'),
      JSON.stringify({ files: { ...REQUIRED_PINS, 'assurance/config.mjs': '0'.repeat(64) } }),
    );
    expect((await check()).errors[0]).toMatch(
      /^assurance\/import\/pins\.json pins assurance\/config\.mjs to 0+, but/,
    );
  });

  it('fails when pins.json lacks a required pin', async () => {
    writeFileSync(join(root, 'assurance/import/pins.json'), JSON.stringify({ files: {} }));
    expect((await check()).errors).toEqual(
      Object.keys(REQUIRED_PINS).map((path) => `assurance/import/pins.json has no pin for ${path}`),
    );
  });

  it('fails when IMPORT_HEAD disagrees with the pinned head, or is missing', async () => {
    writeFileSync(join(root, 'assurance/import/IMPORT_HEAD'), `sha256:${'1'.repeat(64)}\n`);
    expect((await check()).errors).toEqual([
      `assurance/import/IMPORT_HEAD holds sha256:${'1'.repeat(64)}, but scripts/assurance-check.mjs pins ${PINNED_IMPORT_HEAD}`,
    ]);
    rmSync(join(root, 'assurance/import/IMPORT_HEAD'));
    expect((await check()).errors).toEqual(['assurance/import/IMPORT_HEAD is missing']);
  });

  it('fails clearly when the checker cannot run', async () => {
    const missing = () => ({ bin: '/nowhere/assurance-ledger', error: new Error('spawn ENOENT') });
    expect((await check({ runChecker: missing })).errors[0]).toEqual(
      'could not run the checker /nowhere/assurance-ledger: spawn ENOENT (is @tsyche/assurance-ledger installed?)',
    );
  });

  it('does not claim there are no new decisions when the import head is not found', async () => {
    const lost = { ...state, headIndex: () => -1 };
    const { lines } = await check({ loadState: async () => lost });
    expect(lines).not.toContain('assurance:check: no decisions since the import');
  });

  it('lists the decisions since the import', async () => {
    const later = { ...state, headIndex: () => 0 };
    expect((await check({ loadState: async () => later })).lines).toContain(
      '  WIDGET-DEC-001  One  (accepted by marshall)',
    );
  });
});

describe('resolveBase', () => {
  const C = 'c'.repeat(40);

  it('takes ASSURANCE_BASE_REV first, and refuses one that is not a commit', () => {
    const g = git({ refs: { 'origin/feature/version-8': BASE, pinned: C } });
    expect(resolveBase({ root: '/r', env: { ASSURANCE_BASE_REV: 'pinned' }, git: g })).toEqual({ base: C, how: 'ASSURANCE_BASE_REV=pinned' });
    expect(resolveBase({ root: '/r', env: { ASSURANCE_BASE_REV: 'nope' }, git: g })).toEqual({ error: 'ASSURANCE_BASE_REV=nope is not a commit' });
  });

  it('takes the merge base with ASSURANCE_TARGET, else origin/feature/version-8, else feature/version-8', () => {
    expect(resolveBase({ root: '/r', env: { ASSURANCE_TARGET: 'release' }, git: git({ refs: { release: C } }) })).toEqual({ base: BASE, how: 'merge-base of HEAD and release' });
    expect(resolveBase({ root: '/r', env: {}, git: git({ refs: { 'feature/version-8': C } }) })).toEqual({ base: BASE, how: 'merge-base of HEAD and feature/version-8' });
    expect(resolveBase({ root: '/r', env: {}, git: git({ refs: { main: C } }) }).error).toMatch(/no target branch/);
    expect(resolveBase({ root: '/r', env: { ASSURANCE_TARGET: 'release' }, git: git({ refs: { main: C } }) }).error).toMatch(/no target branch \(release\)/);
  });
});

describe('assuranceCheck against a real git history (--base-rev end to end)', () => {
  const TARGET = 'feature/version-8';
  let repo;
  let importHead;
  const sh = (...args) => {
    const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: repo, encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
    return r.stdout.trim();
  };
  const write = (path, value) => {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), typeof value === 'string' ? value : `${JSON.stringify(value, null, 2)}\n`);
  };
  const accepted = (record) => ({ ...record, acceptedBy: [{ principal: 'marshall', digest: decisionDigest(record) }] });
  const std = (id, text) => ({ claim: id, content: { text, consequence: 1, enforced: false, ext: { rockets: { kind: 'STD' } } } });
  const run = () => assuranceCheck({ root: repo, env: { ASSURANCE_TARGET: TARGET }, importHead });

  beforeAll(() => {
    repo = mkdtempSync(join(tmpdir(), 'assurance-base-rev-'));
    for (const path of Object.keys(REQUIRED_PINS)) {
      mkdirSync(dirname(join(repo, path)), { recursive: true });
      copyFileSync(join(REPO, path), join(repo, path));
    }
    symlinkSync(join(REPO, 'node_modules'), join(repo, 'node_modules'));
    const ledger = { assuranceLedger: '0.1', namespace: 'scratch' };
    const records = [
      accepted({ type: 'decision', id: 'SCRATCH-GENESIS', sets: { roster: { add: [{ id: 'marshall', kind: 'human' }] } } }),
      accepted({ type: 'decision', id: 'SCRATCH-DEC-001', settles: [std('SCRATCH-STD-001', 'One.')] }),
    ];
    write('assurance/ledger.json', ledger);
    records.forEach((r, i) => write(`assurance/ledger/000${i + 1}-scratch-r.alr.json`, r));
    importHead = head({ ...ledger, records });
    write('assurance/import/IMPORT_HEAD', `${importHead}\n`);
    write('assurance/import/pins.json', { files: REQUIRED_PINS });
    write('.gitignore', 'node_modules\n');
    sh('init', '-q', '-b', TARGET);
    sh('add', '-A');
    sh('commit', '-qm', 'import');
    // a decision appended on a branch and merged
    sh('checkout', '-qb', 'append');
    write('assurance/ledger/0003-scratch-r.alr.json', accepted({ type: 'decision', id: 'SCRATCH-DEC-002', settles: [std('SCRATCH-STD-002', 'Two.')] }));
    sh('add', '-A');
    sh('commit', '-qm', 'append');
    sh('checkout', '-q', TARGET);
    sh('merge', '-q', '--no-ff', 'append', '-m', 'merge');
  });
  afterAll(() => rmSync(repo, { recursive: true, force: true }));
  afterEach(() => sh('checkout', '-qf', TARGET));

  it('passes a change that only appends', async () => {
    sh('checkout', '-qb', 'legit');
    write('assurance/ledger/0004-scratch-r.alr.json', accepted({ type: 'decision', id: 'SCRATCH-DEC-003', settles: [std('SCRATCH-STD-003', 'Three.')] }));
    sh('add', '-A');
    sh('commit', '-qm', 'legit');
    const { errors, lines } = await run();
    expect(errors).toEqual([]);
    expect(lines[0]).toMatch(/ledger passes.*records on it unchanged$/);
  }, 60000);

  it('fails a change that edits a merged record, even with its acceptance digest recomputed', async () => {
    sh('checkout', '-qb', 'edit');
    write('assurance/ledger/0003-scratch-r.alr.json', accepted({ type: 'decision', id: 'SCRATCH-DEC-002', settles: [std('SCRATCH-STD-002', 'Two, reworded.')] }));
    sh('commit', '-qam', 'edit');
    const { errors, lines } = await run();
    expect(errors.join('\n')).toMatch(/base record 2 \(SCRATCH-DEC-002\) was altered/);
    expect(lines[0]).toMatch(/ledger FAILS/);
  }, 60000);

  it('fails a change that removes a merged record', async () => {
    sh('checkout', '-qb', 'remove');
    sh('rm', '-q', 'assurance/ledger/0003-scratch-r.alr.json');
    sh('commit', '-qm', 'remove');
    expect((await run()).errors.join('\n')).toMatch(/base record 2 \(SCRATCH-DEC-002\) is missing/);
  }, 60000);

  it('fails a change that inserts a record before a merged one', async () => {
    sh('checkout', '-qb', 'insert');
    sh('mv', 'assurance/ledger/0003-scratch-r.alr.json', 'assurance/ledger/0004-scratch-r.alr.json');
    write('assurance/ledger/0003-scratch-n.alr.json', { type: 'statement', id: 'SCRATCH-FND-001', by: 'marshall', stance: 'notes', content: 'Inserted.' });
    sh('add', '-A');
    sh('commit', '-qm', 'insert');
    expect((await run()).errors.join('\n')).toMatch(/not in their original order, or new records were inserted among them/);
  }, 60000);
});
