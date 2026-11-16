import { renderManifestLock } from '../check/render-manifest-lock.js';

import {
  fixtureCases,
  fixtureManifest,
  passingCase,
} from '../__fixtures__/manifest.fixture.js';

const hash = (text: string) => `len:${text.length}`;

describe('renderManifestLock', () => {
  it('renders one section per entry, sorted by id', () => {
    expect(renderManifestLock(fixtureManifest, fixtureCases, hash)).toEqual(
      [
        '# @concepta/nestjs-repository manifest lock',
        '',
        'Generated from the manifest and the test results. Do not edit.',
        '',
        '## REPOSITORY-FEAT-001',
        '',
        '- kind: FEAT · status: accepted · decidedIn: REPOSITORY-DEC-001',
        '- statement: len:62',
        '- covers: none',
        '',
        '## REPOSITORY-INV-001',
        '',
        '- kind: INV · status: observed',
        '- statement: len:50',
        '- covers:',
        '  - packages/nestjs-repository/src/__tests__/widget.spec.ts › widget > returns own columns',
        '',
        '## REPOSITORY-OVR-001',
        '',
        '- kind: OVR · status: accepted · decidedIn: REPOSITORY-DEC-001',
        '- statement: len:53',
        '- covers:',
        '  - packages/nestjs-repository/src/__tests__/widget.spec.ts › widget > returns unjoined relations when opted in',
        '',
        '## REPOSITORY-SEC-001',
        '',
        '- kind: SEC · status: accepted · decidedIn: REPOSITORY-DEC-001',
        '- statement: len:54',
        '- covers:',
        '  - packages/nestjs-repository/src/__tests__/widget.spec.ts › widget > refuses unknown columns',
        '',
      ].join('\n'),
    );
  });

  it('lists only passing covers, deduplicated and sorted', () => {
    const cases = [
      passingCase('b', 'REPOSITORY-INV-001'),
      passingCase('a', 'REPOSITORY-INV-001'),
      passingCase('a', 'REPOSITORY-INV-001'),
      { ...passingCase('c', 'REPOSITORY-INV-001'), outcome: 'failed' as const },
    ];
    const lock = renderManifestLock(fixtureManifest, cases, hash);
    expect(lock).toContain(
      [
        '- covers:',
        '  - packages/nestjs-repository/src/__tests__/widget.spec.ts › widget > a',
        '  - packages/nestjs-repository/src/__tests__/widget.spec.ts › widget > b',
        '',
      ].join('\n'),
    );
    expect(lock).not.toContain('widget > c');
  });

  it('changes when a statement is reworded', () => {
    const [sec, ...rest] = fixtureManifest.entries;
    const reworded = {
      ...fixtureManifest,
      entries: [{ ...sec, statement: `${sec.statement} Always.` }, ...rest],
    };
    expect(renderManifestLock(reworded, fixtureCases, hash)).not.toEqual(
      renderManifestLock(fixtureManifest, fixtureCases, hash),
    );
  });
});
