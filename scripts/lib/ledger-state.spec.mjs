import { mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { decisionDigest, head, readLedger } from '@tsyche/assurance-ledger';

import { PINNED_IMPORT_HEAD } from '../assurance-check.mjs';

import { ledgerStateOf, loadLedgerState } from './ledger-state.mjs';

const decision = (id, fields) => {
  const record = { type: 'decision', id, ...fields };
  return { ...record, acceptedBy: [{ principal: 'marshall', digest: decisionDigest(record) }] };
};

const records = [
  decision('WIDGET-GENESIS', { title: 'One', sets: { roster: { add: [{ id: 'marshall', kind: 'human' }] } } }),
  { type: 'statement', id: 'WIDGET-FND-001', by: 'marshall', stance: 'notes', content: 'A note.' },
  decision('WIDGET-DEC-001', {
    title: 'Two',
    settles: [{ claim: 'WIDGET-STD-001', content: { text: 'A standard.', consequence: 1, enforced: false } }],
  }),
];
const ledger = { assuranceLedger: '0.1', namespace: 'widgets', records };

describe('ledgerStateOf', () => {
  it('lists the decisions in ledger order', async () => {
    const state = ledgerStateOf(await readLedger(ledger));
    expect(state.errors).toEqual([]);
    expect(state.decisions).toEqual([
      { id: 'WIDGET-GENESIS', index: 0, title: 'One', acceptedBy: ['marshall'] },
      { id: 'WIDGET-DEC-001', index: 2, title: 'Two', acceptedBy: ['marshall'] },
    ]);
  });

  it('finds how many records precede a head, or -1', async () => {
    const state = ledgerStateOf(await readLedger(ledger));
    expect(state.headIndex(head({ ...ledger, records: records.slice(0, 2) }))).toBe(2);
    expect(state.headIndex(head(ledger))).toBe(3);
    expect(state.headIndex(`sha256:${'0'.repeat(64)}`)).toBe(-1);
  });
});

describe('loadLedgerState', () => {
  let root;
  beforeEach(() => (root = mkdtempSync(join(tmpdir(), 'ledger-state-'))));
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it('reports a missing ledger and lists nothing', async () => {
    const state = await loadLedgerState(root);
    expect(state.errors).toEqual(['assurance/ledger.json is missing']);
    expect(state.decisions).toEqual([]);
    expect(state.headIndex(PINNED_IMPORT_HEAD)).toBe(-1);
  });

  it('reads this repository’s ledger without failures', async () => {
    const state = await loadLedgerState(join(import.meta.dirname, '..', '..'));
    expect(state.errors).toEqual([]);
    expect(state.decisions.length).toBeGreaterThan(0);
    // the import head is the head after the last imported record
    expect(state.headIndex(PINNED_IMPORT_HEAD)).toBe(459);
  });
});
