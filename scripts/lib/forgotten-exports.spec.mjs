import { covers } from '@tsyche/assurance-ledger/covers';
import { isOpen, loadLedgerDir, readLedger } from '@tsyche/assurance-ledger';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

import {
  classifyForgottenExports,
  exportedNames,
  readApiReports,
} from './forgotten-exports.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

const INDEX = `
export class Widget {
    // Warning: (ae-forgotten-export) The symbol "Hidden" needs to be exported by the entry point index.d.ts
    constructor(hidden: Hidden);
}
export interface WidgetInterface {}
export type Color = 'red';
export { Shape }
export { Inner as Outer }
`;
const SUBPATH = `
// Warning: (ae-forgotten-export) The symbol "WidgetInterface" needs to be exported by the entry point optional-x.d.ts
// Warning: (ae-forgotten-export) The symbol "Nowhere" needs to be exported by the entry point optional-x.d.ts
export function useWidget(widget: WidgetInterface, other: Nowhere): void;
// src/x.ts:1:1 - (ae-forgotten-export) The symbol "WidgetInterface" needs to be exported by the entry point optional-x.d.ts
`;

describe('forgotten exports (SHARED-STD-002)', () => {
  it(
    'reads the names a report exports, re-exports included',
    covers('SHARED-STD-002', () => {
      expect([...exportedNames(INDEX)].sort()).toEqual(['Color', 'Outer', 'Shape', 'Widget', 'WidgetInterface']);
    }),
  );

  it(
    'is not a finding on a subpath for a symbol `.` exports; is one for a symbol no entry point exports, on `.` too',
    covers('SHARED-STD-002', () => {
      expect(classifyForgottenExports({ 'index.api.md': INDEX, 'optional-x.api.md': SUBPATH })).toEqual([
        { report: 'index.api.md', symbol: 'Hidden', finding: true },
        { report: 'optional-x.api.md', symbol: 'Nowhere', finding: true },
        { report: 'optional-x.api.md', symbol: 'WidgetInterface', finding: false },
      ]);
    }),
  );

  it(
    'treats every subpath warning as a finding when the package has no `.` report',
    covers('SHARED-STD-002', () => {
      expect(classifyForgottenExports({ 'optional-x.api.md': SUBPATH }).every((w) => w.finding)).toBe(true);
    }),
  );

  describe('in this repository', () => {
    const packages = readdirSync(join(ROOT, 'packages'))
      .map((name) => join(ROOT, 'packages', name))
      .filter((dir) => existsSync(join(dir, 'assurance', 'api')))
      .map((dir) => ({ dir, pkg: JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) }));

    it(
      'has an open finding in the ledger for every forgotten export that is a finding',
      covers('SHARED-STD-002', async () => {
        const view = await readLedger(loadLedgerDir(join(ROOT, 'assurance')).ledger);
        const open = [...view.statements.values()]
          .filter((s) => isOpen(s) && s.record.stance === 'notes' && typeof s.record.content === 'string')
          .map((s) => s.record.content);
        const unrecorded = packages.flatMap(({ dir, pkg }) =>
          classifyForgottenExports(readApiReports(dir))
            .filter((w) => w.finding)
            .filter((w) => !open.some((text) => text.includes('ae-forgotten-export') && text.includes(w.symbol)))
            .map((w) => `${pkg.name} ${w.report}: ${w.symbol}`),
        );
        expect(packages.length).toBeGreaterThan(0);
        expect(unrecorded).toEqual([]);
      }),
    );

    it(
      'says in the README of every package with a subpath report that the types its exports use come from `.`',
      covers('SHARED-STD-002', () => {
        const missing = packages
          .filter(({ dir }) => Object.keys(readApiReports(dir)).some((name) => name !== 'index.api.md'))
          .filter(({ dir, pkg }) => {
            const readme = readFileSync(join(dir, 'README.md'), 'utf8').replace(/\s+/g, ' ');
            return !new RegExp(`come from \`${pkg.name.replace(/[/@-]/g, '\\$&')}\` itself`).test(readme);
          })
          .map(({ pkg }) => pkg.name);
        expect(missing).toEqual([]);
      }),
    );
  });
});
