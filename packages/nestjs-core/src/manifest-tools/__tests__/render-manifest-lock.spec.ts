import { renderManifestLock } from '../check/render-manifest-lock.js';
import { type ManifestAnyEntryId } from '../interfaces/manifest-id.type.js';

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

  it('renders a FEAT’s boundedBy, sorted, so a changed bound shows', () => {
    const [sec, inv, feat, ovr] = fixtureManifest.entries;
    const manifest = {
      ...fixtureManifest,
      entries: [sec, inv, { ...feat, boundedBy: [sec.id, inv.id] }, ovr],
    };
    expect(renderManifestLock(manifest, fixtureCases, hash)).toContain(
      [
        '- kind: FEAT · status: accepted · decidedIn: REPOSITORY-DEC-001',
        '- boundedBy: REPOSITORY-INV-001, REPOSITORY-SEC-001',
        '- statement: len:62',
      ].join('\n'),
    );
  });

  it('renders an entry’s dependsOn, sorted, so a changed dependency shows', () => {
    const [sec, inv, feat, ovr] = fixtureManifest.entries;
    const dependsOn: ManifestAnyEntryId[] = [
      'CORE-SEC-002',
      'CORE-INV-001',
      'CORE-SEC-002',
    ];
    const manifest = {
      ...fixtureManifest,
      entries: [sec, { ...inv, dependsOn }, feat, ovr],
    };
    expect(renderManifestLock(manifest, fixtureCases, hash)).toContain(
      [
        '- kind: INV · status: observed',
        '- dependsOn: CORE-INV-001, CORE-SEC-002',
        '- statement: len:50',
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
