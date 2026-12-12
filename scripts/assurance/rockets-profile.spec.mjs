import { decisionDigest, readLedger } from '@tsyche/assurance-ledger';
import { checkEvidence } from '@tsyche/assurance-ledger/evidence';

import { entryIndex, rocketsProfile } from './rockets-profile.mjs';

// --- A small ledger, built from records ----------------------------------

const decision = (id, fields) => {
  const record = { type: 'decision', id, ...fields };
  return { ...record, acceptedBy: [{ principal: 'marshall', digest: decisionDigest(record) }] };
};

const content = (kind, extra = {}, rest = {}) => ({
  text: `${kind} text`,
  consequence: 2,
  subjects: ['ts:packages/widgets/src/widget.ts#Widget'],
  ...rest,
  ext: { rockets: { kind, title: `${kind} title`, ...extra } },
});

const settle = (claim, c) => ({ claim, content: c });

const proposal = (entry, status, c) => ({
  type: 'statement',
  id: `${entry}.proposal`,
  by: 'marshall',
  stance: 'proposes',
  proposal: { content: c, reason: 'The code does this today.' },
  ext: { rockets: { entry, ...(status === undefined ? {} : { status }) } },
});

const option = (n, fields) => ({
  type: 'statement',
  id: `WIDGET-OPT-00${n}.proposal`,
  by: 'marshall',
  stance: 'proposes',
  proposal: {
    content: {
      text: `option ${fields.path}`,
      consequence: 1,
      enforced: false,
      ext: { rockets: { kind: 'option', module: 'WIDGET', package: '@scratch/widgets', absentMeans: 'nothing', ...fields } },
    },
    reason: 'An application sets it.',
  },
  ext: { rockets: { label: 'option' } },
});

const slot = (fields = {}) => ({
  type: 'statement',
  id: 'WIDGET-SLOT-001.proposal',
  by: 'marshall',
  stance: 'proposes',
  proposal: {
    content: {
      text: 'slot',
      consequence: 1,
      enforced: false,
      subjects: ['ts:packages/widgets/src/adapter.ts#WidgetAdapterInterface'],
      ext: {
        rockets: {
          kind: 'adapter-slot',
          module: 'WIDGET',
          package: '@scratch/widgets',
          name: 'widget adapter',
          symbol: 'WidgetAdapterInterface',
          entryPoint: '.',
          conformance: './conformance',
          implementations: ['@scratch/widgets-x'],
          ...fields,
        },
      },
    },
    reason: 'Adapters fill it.',
  },
  ext: { rockets: { label: 'adapter-slot' } },
});

const finding = (id, fingerprint, fields = {}) => ({
  type: 'statement',
  id,
  by: 'unknown',
  stance: 'notes',
  content: `${id} content`,
  ...fields,
  ext: { rockets: { kind: 'gap', ...fields.rockets }, assurance: { fingerprint } },
  ...(fields.rockets ? { rockets: undefined } : {}),
});
const clean = (record) => JSON.parse(JSON.stringify(record));

const genesis = decision('WIDGET-GENESIS', {
  sets: { roster: { add: [{ id: 'marshall', kind: 'human' }] } },
});

/** Records for a ledger where every rule holds. */
function goodRecords() {
  return [
    genesis,
    decision('WIDGET-DEC-001', {
      settles: [
        settle('WIDGET-SEC-001', content('SEC')),
        settle('WIDGET-INV-001', content('INV')),
        settle('WIDGET-FEAT-001', content('FEAT', { commitment: 'will', boundedBy: ['WIDGET-SEC-001', 'WIDGET-INV-001'] })),
        settle('WIDGET-FEAT-002', content('FEAT', { commitment: 'wont' }, { enforced: false })),
        settle('WIDGET-FEAT-003', content('FEAT', { commitment: 'wont', enforcedBy: 'ts:packages/widgets/src/widget.ts#Widget.refuse' })),
        settle('WIDGET-OVR-001', content('OVR', { relaxes: 'WIDGET-SEC-001', option: 'forRoot.loose' })),
      ],
    }),
    proposal('WIDGET-INV-002', 'observed', content('INV')),
    proposal('WIDGET-SEC-002', 'candidate', content('SEC')),
    option(1, { path: 'forRoot.loose', classification: 'override', entry: 'WIDGET-OVR-001' }),
    option(2, { path: 'forRoot.feature', classification: 'feature-switch', entry: 'WIDGET-FEAT-001' }),
    option(3, { path: 'forRoot.other', classification: 'unclassified' }),
    slot(),
    clean(finding('WIDGET-FND-001', 'WIDGET-SEC-002|untested', { rockets: { kind: 'untested-guarantee', cites: 'WIDGET-SEC-002' } })),
    clean(finding('WIDGET-FND-002', 'WIDGET-SEC-001|refuses', { about: 'WIDGET-SEC-001' })),
    clean(finding('WIDGET-FND-003', 'WIDGET|.:Widget#save|returns|row')),
    clean(finding('WIDGET-FND-004', 'WIDGET-FEAT-099|untested')),
    decision('WIDGET-DEC-002', { answers: [{ statement: 'WIDGET-FND-004', outcome: 'accepted', reason: 'Removed.' }] }),
  ];
}

const view = (records) => readLedger({ assuranceLedger: '0.1', namespace: 'widgets', records });

const passing = (...covers) => ({ file: 'a.spec.ts', name: covers.join(' '), covers, outcome: 'passed' });

/** Every entry of goodRecords() that needs a cover, covered once. */
const allCovered = () => ({
  runId: 'r',
  time: '2026-12-11T00:00:00.000Z',
  cases: [
    passing('WIDGET-SEC-001'),
    passing('WIDGET-INV-001'),
    passing('WIDGET-FEAT-001'),
    passing('WIDGET-FEAT-003'),
    passing('WIDGET-OVR-001'),
    passing('WIDGET-INV-002'),
  ],
});

const profile = (overrides = {}) =>
  rocketsProfile({
    root: '/nowhere',
    locatorExists: () => true,
    apiSymbol: () => ({ exists: true }),
    packageOfModule: () => '@scratch/widgets',
    ...overrides,
  });

const reasons = (result) => result.findings.map((f) => `${f.kind}${f.subject ? ` [${f.subject}]` : ''}: ${f.reason}`);

async function evidence(records, run = allCovered(), p = profile()) {
  return checkEvidence(await view(records), run, { profiles: [p] });
}

const replace = (records, id, fn) => records.map((r) => (r.id === id ? fn(structuredClone(r)) : r));
const resettle = (records, claim, fn) =>
  replace(records, 'WIDGET-DEC-001', (d) => {
    const settles = d.settles.map((s) => (s.claim === claim ? { ...s, content: fn(s.content) } : s));
    return decision('WIDGET-DEC-001', { settles });
  });
const rockets = (fn) => (c) => ({ ...c, ext: { rockets: fn({ ...c.ext.rockets }) } });
const withProposed = (fn) => (s) => {
  fn(s.proposal.content.ext.rockets, s);
  return s;
};

describe('rocketsProfile', () => {
  it('passes a ledger where every rule holds', async () => {
    const result = await evidence(goodRecords());
    expect(reasons(result)).toEqual([]);
    expect(result.pass).toBe(true);
  });

  it('indexes claims and entry proposals with their status', async () => {
    const index = entryIndex(await view(goodRecords()));
    expect(index.get('WIDGET-SEC-001')).toMatchObject({ status: 'accepted', kind: 'SEC', subject: 'WIDGET-SEC-001' });
    expect(index.get('WIDGET-INV-002')).toMatchObject({ status: 'observed', subject: 'WIDGET-INV-002.proposal' });
    expect(index.get('WIDGET-SEC-002')).toMatchObject({ status: 'candidate' });
  });

  describe('covers', () => {
    it('R1: requires a passing cover on an observed proposal', async () => {
      const run = allCovered();
      run.cases = run.cases.filter((c) => !c.covers.includes('WIDGET-INV-002'));
      expect(reasons(await evidence(goodRecords(), run))).toEqual([
        'uncovered [WIDGET-INV-002.proposal]: proposal WIDGET-INV-002.proposal requires a passing cover and has none',
      ]);
    });

    it('R1: requires one when the status is missing, and reports the missing status', async () => {
      const records = replace(goodRecords(), 'WIDGET-INV-002.proposal', (s) => {
        delete s.ext.rockets.status;
        return s;
      });
      const run = allCovered();
      run.cases = run.cases.filter((c) => !c.covers.includes('WIDGET-INV-002'));
      expect(reasons(await evidence(records, run))).toEqual([
        'uncovered [WIDGET-INV-002.proposal]: proposal WIDGET-INV-002.proposal requires a passing cover and has none',
        'profile [WIDGET-INV-002.proposal]: WIDGET-INV-002.proposal: an entry proposal\'s status is observed or candidate, not undefined',
      ]);
    });

    it('R1: requires a cover of an observed wont too, as the manifest check did', async () => {
      const records = [...goodRecords(), proposal('WIDGET-FEAT-004', 'observed', content('FEAT', { commitment: 'wont' }, { enforced: false }))];
      expect(reasons(await evidence(records))).toEqual([
        'uncovered [WIDGET-FEAT-004.proposal]: proposal WIDGET-FEAT-004.proposal requires a passing cover and has none',
      ]);
      const run = allCovered();
      run.cases.push(passing('WIDGET-FEAT-004'));
      expect(reasons(await evidence(records, run))).toEqual([]);
    });

    it('requires nothing of a candidate, and counts a cover of its entry id for it', async () => {
      const run = allCovered();
      run.cases.push(passing('WIDGET-SEC-002'));
      const result = await evidence(goodRecords(), run);
      expect(result.pass).toBe(true);
      expect(result.subjects.find((s) => s.id === 'WIDGET-SEC-002.proposal')).toMatchObject({ required: false, status: 'covered' });
    });

    it('holds a settled wont to the default: not enforced needs nothing, enforced by a refusal needs a cover', async () => {
      const run = allCovered();
      run.cases = run.cases.filter((c) => !c.covers.includes('WIDGET-FEAT-003'));
      const result = await evidence(goodRecords(), run);
      expect(result.subjects.find((s) => s.id === 'WIDGET-FEAT-002')).toMatchObject({ required: false, status: 'untested' });
      expect(reasons(result)).toEqual(['uncovered [WIDGET-FEAT-003]: claim WIDGET-FEAT-003 requires a passing cover and has none']);
    });
  });

  describe('vocabulary', () => {
    it('V1: refuses an unknown kind, a claim id of another kind, a missing title and an unknown field', async () => {
      let records = resettle(goodRecords(), 'WIDGET-SEC-001', rockets((r) => ({ ...r, kind: 'SECURITY' })));
      records = resettle(records, 'WIDGET-INV-001', rockets((r) => ({ ...r, kind: 'SEC' })));
      records = resettle(records, 'WIDGET-FEAT-001', rockets((r) => ({ ...r, title: ' ', colour: 'red' })));
      const reported = reasons(await evidence(records));
      expect(reported).toEqual(
        expect.arrayContaining([
          'profile [WIDGET-SEC-001]: WIDGET-SEC-001: ext.rockets.kind is "SECURITY", not one of SEC, INV, FEAT, OVR, STD, option, adapter-slot',
          'profile [WIDGET-INV-001]: WIDGET-INV-001: a SEC claim\'s id is <MODULE>-SEC-NNN',
          'profile [WIDGET-FEAT-001]: WIDGET-FEAT-001: a FEAT needs a title',
          'profile [WIDGET-FEAT-001]: WIDGET-FEAT-001: ext.rockets.colour is not a field of a FEAT',
        ]),
      );
    });

    it('V1: refuses a proposal whose entry, status or label does not fit its content', async () => {
      let records = replace(goodRecords(), 'WIDGET-INV-002.proposal', (s) => {
        s.ext.rockets.status = 'rejected';
        return s;
      });
      records = replace(records, 'WIDGET-SEC-002.proposal', (s) => {
        s.ext.rockets.entry = 'WIDGET-INV-009';
        return s;
      });
      records = replace(records, 'WIDGET-OPT-003.proposal', (s) => {
        s.ext.rockets.label = 'adapter-slot';
        return s;
      });
      records = replace(records, 'WIDGET-SLOT-001.proposal', (s) => {
        s.ext.rockets.entry = 'WIDGET-INV-010';
        return s;
      });
      const reported = reasons(await evidence(records));
      expect(reported).toEqual(
        expect.arrayContaining([
          'profile [WIDGET-INV-002.proposal]: WIDGET-INV-002.proposal: an entry proposal\'s status is observed or candidate, not "rejected"',
          'profile [WIDGET-SEC-002.proposal]: WIDGET-SEC-002.proposal: entry WIDGET-INV-009 is a INV, but the proposed kind is SEC',
          'profile [WIDGET-OPT-003.proposal]: WIDGET-OPT-003.proposal: labelled adapter-slot, but the proposed kind is option',
          'profile [WIDGET-SLOT-001.proposal]: WIDGET-SLOT-001.proposal: a proposal stands for an entry or carries a label, not both',
        ]),
      );
    });

    it('V1: refuses a proposal of a Rockets kind, or with an entry id, that carries no entry, status or label', async () => {
      let records = replace(goodRecords(), 'WIDGET-INV-002.proposal', (s) => {
        delete s.ext;
        return s;
      });
      records = replace(records, 'WIDGET-OPT-003.proposal', (s) => {
        delete s.ext;
        s.proposal.content = { text: 'x', consequence: 1, enforced: false };
        return s;
      });
      records = [...records, { ...proposal('WIDGET-STD-009', 'observed', { text: 'plain', consequence: 1, enforced: false }), id: 'WIDGET-PLAIN.proposal', ext: undefined }];
      const reported = reasons(await evidence(JSON.parse(JSON.stringify(records))));
      expect(reported).toEqual(
        expect.arrayContaining([
          'profile [WIDGET-INV-002.proposal]: WIDGET-INV-002.proposal: a proposal of a Rockets kind needs ext.rockets.entry and status, or ext.rockets.label',
          'profile [WIDGET-OPT-003.proposal]: WIDGET-OPT-003.proposal: a proposal of a Rockets kind needs ext.rockets.entry and status, or ext.rockets.label',
        ]),
      );
      expect(reported.some((r) => r.includes('WIDGET-PLAIN'))).toBe(false);
    });

    it('V2: refuses a FEAT without a commitment, an enforced wont without enforcedBy, and enforcedBy on a will', async () => {
      let records = resettle(goodRecords(), 'WIDGET-FEAT-001', rockets((r) => ({ ...r, commitment: 'maybe' })));
      records = resettle(records, 'WIDGET-FEAT-002', (c) => ({ ...c, enforced: true }));
      records = resettle(records, 'WIDGET-FEAT-003', (c) => ({ ...c, enforced: false }));
      const reported = reasons(await evidence(records));
      expect(reported).toEqual(
        expect.arrayContaining([
          'profile [WIDGET-FEAT-001]: WIDGET-FEAT-001: a FEAT\'s commitment is will or wont, not "maybe"',
          'profile [WIDGET-FEAT-002]: WIDGET-FEAT-002: a wont FEAT is enforced exactly when it names enforcedBy (enforced: true)',
          'profile [WIDGET-FEAT-003]: WIDGET-FEAT-003: a wont FEAT is enforced exactly when it names enforcedBy (enforced: false)',
        ]),
      );
      const will = resettle(goodRecords(), 'WIDGET-FEAT-001', rockets((r) => ({ ...r, enforcedBy: 'ts:packages/widgets/src/widget.ts#Widget' })));
      expect(reasons(await evidence(will))).toContain('profile [WIDGET-FEAT-001]: WIDGET-FEAT-001: enforcedBy is only for a wont FEAT');
    });

    it('V3: refuses an option or a slot with a field missing or invalid, or of another module', async () => {
      let records = replace(goodRecords(), 'WIDGET-OPT-001.proposal', withProposed((r) => {
        delete r.absentMeans;
        r.classification = 'switch';
      }));
      records = replace(records, 'WIDGET-OPT-003.proposal', withProposed((r) => {
        r.entry = 'WIDGET-FEAT-001';
      }));
      records = replace(records, 'WIDGET-SLOT-001.proposal', withProposed((r) => {
        r.entryPoint = 'optional/x';
        r.implementations = [];
        r.module = 'OTHER';
      }));
      const reported = reasons(await evidence(records));
      expect(reported).toEqual(
        expect.arrayContaining([
          'profile [WIDGET-OPT-001.proposal]: WIDGET-OPT-001.proposal: an option needs absentMeans',
          'profile [WIDGET-OPT-001.proposal]: WIDGET-OPT-001.proposal: an option\'s classification is unclassified, feature-switch or override, not "switch"',
          'profile [WIDGET-OPT-003.proposal]: WIDGET-OPT-003.proposal: an option names an entry exactly when it is classified',
          'profile [WIDGET-SLOT-001.proposal]: WIDGET-SLOT-001.proposal: an adapter slot\'s entryPoint is . or ./<path>, not "optional/x"',
          'profile [WIDGET-SLOT-001.proposal]: WIDGET-SLOT-001.proposal: an adapter slot names at least one implementing package',
          'profile [WIDGET-SLOT-001.proposal]: WIDGET-SLOT-001.proposal: its id is not of module OTHER',
        ]),
      );
    });
  });

  describe('checks', () => {
    it('P1: refuses an observed SEC or OVR', async () => {
      const records = [...goodRecords(), proposal('WIDGET-SEC-003', 'observed', content('SEC'))];
      const run = allCovered();
      run.cases.push(passing('WIDGET-SEC-003'));
      expect(reasons(await evidence(records, run))).toEqual([
        'profile [WIDGET-SEC-003.proposal]: entry WIDGET-SEC-003: a SEC is never observed; label it candidate until a decision settles or declines it',
      ]);
    });

    it('P2: refuses an accepted OVR whose relaxed SEC has no passing cover', async () => {
      const run = allCovered();
      run.cases = run.cases.filter((c) => !c.covers.includes('WIDGET-SEC-001'));
      expect(reasons(await evidence(goodRecords(), run))).toContain(
        'profile [WIDGET-OVR-001]: entry WIDGET-OVR-001: accepted override, but the SEC it relaxes (WIDGET-SEC-001) has no passing cover',
      );
    });

    it('P2: refuses an OVR that relaxes anything but a SEC of its module', async () => {
      const records = resettle(goodRecords(), 'WIDGET-OVR-001', rockets((r) => ({ ...r, relaxes: 'WIDGET-INV-001' })));
      expect(reasons(await evidence(records))).toEqual([
        'profile [WIDGET-OVR-001]: entry WIDGET-OVR-001 relaxes: WIDGET-INV-001 is not a SEC entry of WIDGET',
      ]);
    });

    it('P3: refuses a boundedBy that names no SEC or INV of the module', async () => {
      const records = resettle(goodRecords(), 'WIDGET-FEAT-001', rockets((r) => ({ ...r, boundedBy: ['WIDGET-SEC-001', 'WIDGET-FEAT-002', 'OTHER-SEC-001', 'WIDGET-SEC-404'] })));
      expect(reasons(await evidence(records))).toEqual([
        'profile [WIDGET-FEAT-001]: entry WIDGET-FEAT-001 boundedBy: OTHER-SEC-001 is not a SEC or INV entry of WIDGET',
        'profile [WIDGET-FEAT-001]: entry WIDGET-FEAT-001 boundedBy: WIDGET-FEAT-002 is not a SEC or INV entry of WIDGET',
        'profile [WIDGET-FEAT-001]: entry WIDGET-FEAT-001 boundedBy: WIDGET-SEC-404 is not a SEC or INV entry of WIDGET',
      ]);
    });

    it('P4: refuses an OVR with no option, and an option naming the wrong kind of entry', async () => {
      let records = resettle(goodRecords(), 'WIDGET-OVR-001', rockets((r) => ({ ...r, option: 'forRoot.missing' })));
      records = replace(records, 'WIDGET-OPT-002.proposal', withProposed((r) => {
        r.entry = 'WIDGET-SEC-001';
      }));
      expect(reasons(await evidence(records))).toEqual([
        'profile [WIDGET-OPT-002.proposal]: option WIDGET forRoot.feature: WIDGET-SEC-001 is not a FEAT entry of WIDGET',
        'profile [WIDGET-OVR-001]: entry WIDGET-OVR-001 option: forRoot.missing is not an option of WIDGET',
      ]);
    });

    it('P5: refuses a dependsOn on its own module, an unknown entry, or a candidate', async () => {
      const records = [
        ...goodRecords(),
        proposal('OTHER-SEC-001', 'candidate', content('SEC')),
        proposal('OTHER-INV-001', 'observed', content('INV', { dependsOn: ['OTHER-INV-009', 'OTHER-SEC-002'] }, { dependsOn: ['WIDGET-INV-001', 'OTHER-SEC-001', 'NOWHERE-INV-001', 'WIDGET-INV-002'] })),
      ];
      const run = allCovered();
      run.cases.push(passing('OTHER-INV-001'));
      expect(reasons(await evidence(records, run))).toEqual([
        'profile [OTHER-INV-001.proposal]: entry OTHER-INV-001 dependsOn: NOWHERE-INV-001 is not an entry of another module',
        'profile [OTHER-INV-001.proposal]: entry OTHER-INV-001 dependsOn: OTHER-INV-009 is a OTHER id; name it in boundedBy',
        'profile [OTHER-INV-001.proposal]: entry OTHER-INV-001 dependsOn: OTHER-SEC-001 is a OTHER id; name it in boundedBy',
        'profile [OTHER-INV-001.proposal]: entry OTHER-INV-001 dependsOn: OTHER-SEC-002 is a OTHER id; name it in boundedBy',
      ]);
      const crossCandidate = [
        ...goodRecords(),
        proposal('OTHER-INV-001', 'observed', content('INV', {}, { dependsOn: ['WIDGET-SEC-002', 'WIDGET-INV-002', 'WIDGET-SEC-001'] })),
      ];
      expect(reasons(await evidence(crossCandidate, run))).toEqual([
        'profile [OTHER-INV-001.proposal]: entry OTHER-INV-001 dependsOn: WIDGET-SEC-002 is candidate, not accepted or observed',
      ]);
    });

    it('P6: does not hold a declined proposal to its subjects', async () => {
      const declined = proposal('WIDGET-INV-003', 'observed', { ...content('INV'), subjects: ['ts:packages/widgets/src/gone.ts#Gone'] });
      const records = [
        ...goodRecords(),
        declined,
        decision('WIDGET-DEC-003', { answers: [{ statement: 'WIDGET-INV-003.proposal', outcome: 'declined', reason: 'Gone.' }] }),
      ];
      const p = profile({ locatorExists: (locator) => !locator.includes('gone.ts') });
      expect(reasons(await evidence(records, allCovered(), p))).toEqual([]);
    });

    it('P6: refuses an enforcedBy that is not a locator', async () => {
      const records = resettle(goodRecords(), 'WIDGET-FEAT-003', rockets((r) => ({ ...r, enforcedBy: { file: 'src/widget.ts', symbol: 'Widget#refuse' } })));
      expect(reasons(await evidence(records))).toEqual([
        'profile [WIDGET-FEAT-003]: entry WIDGET-FEAT-003 enforcedBy: must be a ts: locator',
      ]);
    });

    it('P6: refuses a subject or enforcedBy that does not resolve, on claims, open proposals and the adapter slot', async () => {
      let records = resettle(goodRecords(), 'WIDGET-INV-001', (c) => ({ ...c, subjects: ['ts:packages/widgets/src/gone.ts#Gone'] }));
      records = resettle(records, 'WIDGET-FEAT-003', rockets((r) => ({ ...r, enforcedBy: 'ts:packages/widgets/src/gone.ts#Gone.refuse' })));
      records = replace(records, 'WIDGET-SLOT-001.proposal', (s) => {
        s.proposal.content.subjects = ['ts:packages/widgets/src/gone.ts#WidgetAdapterInterface'];
        return s;
      });
      const p = profile({ locatorExists: (locator) => !locator.includes('gone.ts') });
      expect(reasons(await evidence(records, allCovered(), p))).toEqual([
        'profile [WIDGET-FEAT-003]: entry WIDGET-FEAT-003 enforcedBy: ts:packages/widgets/src/gone.ts#Gone.refuse does not resolve',
        'profile [WIDGET-INV-001]: WIDGET-INV-001: subject ts:packages/widgets/src/gone.ts#Gone does not resolve',
        'profile [WIDGET-SLOT-001.proposal]: WIDGET-SLOT-001.proposal: subject ts:packages/widgets/src/gone.ts#WidgetAdapterInterface does not resolve',
      ]);
    });

    it('P6: an unknown locator scheme does not resolve', async () => {
      const { locatorResolver } = await import('./rockets-profile.mjs');
      const exists = locatorResolver('/nowhere');
      expect(exists('jira:WIDGET-1')).toBe(false);
      expect(exists('doc:README.md#x')).toBe(false);
    });

    it('P7: refuses an adapter slot whose symbol is not in its API report', async () => {
      const seen = [];
      const p = profile({
        apiSymbol: (...args) => {
          seen.push(args);
          return { exists: !args[2].startsWith('WidgetAdapter') };
        },
      });
      expect(reasons(await evidence(goodRecords(), allCovered(), p))).toEqual([
        'profile [WIDGET-SLOT-001.proposal]: widget adapter: WidgetAdapterInterface is not in the API report of @scratch/widgets .',
      ]);
      expect(seen).toContainEqual(['@scratch/widgets', '.', 'WidgetAdapterInterface']);
    });
  });

  describe('findings', () => {
    it('F1: refuses an unknown kind, a malformed fingerprint, an unknown assertion and another module', async () => {
      const records = [
        ...goodRecords(),
        clean(finding('WIDGET-FND-010', 'WIDGET|.:Widget|maybe|x', { rockets: { kind: 'nit' } })),
        clean(finding('WIDGET-FND-011', 'widget sec 1 untested')),
        clean(finding('WIDGET-FND-012', 'OTHER|.:Widget|returns|x')),
      ];
      expect(reasons(await evidence(records))).toEqual([
        'profile [WIDGET-FND-010]: WIDGET-FND-010: a finding\'s kind is one of stale-doc, contradiction, untested-guarantee, gap, api-change, reopen-request, not "nit"',
        'profile [WIDGET-FND-010]: WIDGET-FND-010: unknown assertion "maybe"',
        'profile [WIDGET-FND-011]: WIDGET-FND-011: "widget sec 1 untested" is not a fingerprint',
        'profile [WIDGET-FND-012]: WIDGET-FND-012: fingerprint module OTHER is not WIDGET',
      ]);
    });

    it('F1: refuses a FND id that has no kind or fingerprint', async () => {
      const records = [...goodRecords(), { type: 'statement', id: 'WIDGET-FND-014', by: 'unknown', stance: 'notes', content: 'bare' }];
      expect(reasons(await evidence(records))).toEqual([
        'profile [WIDGET-FND-014]: WIDGET-FND-014: a finding needs a fingerprint (ext.assurance.fingerprint)',
        'profile [WIDGET-FND-014]: WIDGET-FND-014: a finding\'s kind is one of stale-doc, contradiction, untested-guarantee, gap, api-change, reopen-request, not undefined',
      ]);
    });

    it('F2: refuses two findings with one fingerprint', async () => {
      const records = [...goodRecords(), clean(finding('WIDGET-FND-013', 'WIDGET|.:Widget#save|returns|row'))];
      expect(reasons(await evidence(records))).toEqual([
        'profile [WIDGET-FND-013]: WIDGET-FND-013: fingerprint "WIDGET|.:Widget#save|returns|row" is also WIDGET-FND-003\'s',
      ]);
    });

    it('F3: refuses an open finding whose fingerprint, about and cites disagree', async () => {
      const records = [
        ...goodRecords(),
        clean(finding('WIDGET-FND-020', 'WIDGET-SEC-001|refuses', { about: 'WIDGET-INV-001' })),
        clean(finding('WIDGET-FND-021', 'WIDGET-INV-002|untested', { rockets: { kind: 'gap', cites: 'WIDGET-SEC-001' } })),
        clean(finding('WIDGET-FND-022', 'WIDGET-NOPE-001|untested', { rockets: { kind: 'gap', cites: 'WIDGET-NOPE-001' } })),
        clean(finding('WIDGET-FND-023', 'WIDGET|.:Widget#load|returns|row', { about: 'WIDGET-SEC-001' })),
      ];
      const reported = reasons(await evidence(records));
      expect(reported).toEqual(
        expect.arrayContaining([
          'profile [WIDGET-FND-020]: WIDGET-FND-020: its fingerprint names WIDGET-SEC-001, so it is about or cites WIDGET-SEC-001, not WIDGET-INV-001',
          'profile [WIDGET-FND-021]: WIDGET-FND-021: cites WIDGET-SEC-001, a settled claim: name it in about',
          'profile [WIDGET-FND-022]: WIDGET-FND-022: "WIDGET-NOPE-001|untested" is not a fingerprint',
          'profile [WIDGET-FND-023]: WIDGET-FND-023: it names WIDGET-SEC-001, so its fingerprint is "WIDGET-SEC-001|<assertion>"',
        ]),
      );
    });

    it('F3: refuses a located fingerprint whose symbol is not in the API report, and a reopen request that opposes nothing settled', async () => {
      const records = [
        ...goodRecords(),
        clean(finding('WIDGET-FND-030', 'WIDGET|./optional/x:Gone#save|returns|row')),
        clean(finding('WIDGET-FND-031', 'WIDGET-SEC-002|refuses', { rockets: { kind: 'reopen-request', cites: 'WIDGET-SEC-002' } })),
      ];
      const p = profile({ apiSymbol: (pkg, entryPoint, symbol) => ({ exists: symbol !== 'Gone#save' }) });
      expect(reasons(await evidence(records, allCovered(), p))).toEqual([
        'profile [WIDGET-FND-030]: WIDGET-FND-030: Gone#save is not in the API report of ./optional/x',
        'profile [WIDGET-FND-031]: WIDGET-FND-031: a reopen request opposes a settled claim that is not withdrawn',
      ]);
    });

    it('F3: refuses a reopen request that opposes a withdrawn claim', async () => {
      const records = [
        ...goodRecords(),
        decision('WIDGET-DEC-003', { settles: [{ claim: 'WIDGET-INV-001', withdraw: true, supersedes: 'WIDGET-DEC-001', because: 'Gone.' }] }),
        clean(finding('WIDGET-FND-032', 'WIDGET-INV-001|refuses', { stance: 'opposes', about: 'WIDGET-INV-001', rockets: { kind: 'reopen-request' } })),
      ];
      const run = allCovered();
      run.cases = run.cases.filter((c) => !c.covers.includes('WIDGET-INV-001'));
      expect(reasons(await evidence(records, run))).toContain(
        'profile [WIDGET-FND-032]: WIDGET-FND-032: a reopen request opposes a settled claim that is not withdrawn',
      );
    });

    it('F3: holds an answered finding only to its grammar', async () => {
      // WIDGET-FND-004's fingerprint names WIDGET-FEAT-099, which is no entry: it is answered, so it passes
      const result = await evidence(goodRecords());
      expect(reasons(result)).toEqual([]);
      const open = goodRecords().filter((r) => r.id !== 'WIDGET-DEC-002');
      expect(reasons(await evidence(open))).toEqual([
        'profile [WIDGET-FND-004]: WIDGET-FND-004: its fingerprint names WIDGET-FEAT-099, so it is about or cites WIDGET-FEAT-099',
      ]);
    });
  });
});
