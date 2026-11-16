import { checkFindings } from '../check/check-findings.js';

import {
  fixtureDecisions,
  fixtureManifest,
} from '../__fixtures__/manifest.fixture.js';

const cited = {
  id: 'REPOSITORY-FND-001',
  fingerprint: 'REPOSITORY-INV-001|doc-claim',
  aliases: [],
  kind: 'stale-doc',
  status: 'open',
  cites: 'REPOSITORY-INV-001',
  summary: 'The README says reads return relations; they return own columns.',
  evidence: ['README.md#reading'],
  mergedFrom: [],
  firstSeen: '2026-11-20',
  resolution: null,
};

const located = {
  ...cited,
  id: 'REPOSITORY-FND-002',
  fingerprint:
    'REPOSITORY|.:RepositoryAdapter#update|throws-code|REPOSITORY_ENTITY_NOT_FOUND_ERROR',
  cites: undefined,
  kind: 'gap',
};

function check(
  findings: unknown[],
  apiSymbolExists: (entryPoint: string, symbol: string) => boolean = () => true,
) {
  return checkFindings({
    findings,
    manifest: fixtureManifest,
    decisions: fixtureDecisions,
    apiSymbolExists,
  });
}

describe('checkFindings', () => {
  it('passes a cited and a located finding', () => {
    expect(check([cited, located])).toEqual([]);
  });

  it('refuses an unknown key', () => {
    expect(check([{ ...cited, reviewer: 'x' }])[0]).toMatch(/^findings\.0/);
  });

  it('refuses a status the ledger no longer has', () => {
    expect(check([{ ...cited, status: 'duplicate' }])).not.toEqual([]);
  });

  it('fails when a cited finding is not fingerprinted by its id', () => {
    expect(
      check([{ ...cited, fingerprint: 'REPOSITORY-SEC-001|doc-claim' }]),
    ).toEqual([
      'finding REPOSITORY-FND-001: cites REPOSITORY-INV-001, so its fingerprint must be "REPOSITORY-INV-001|<assertion>"',
    ]);
  });

  it('fails when an uncited finding is fingerprinted by an id', () => {
    expect(
      check([{ ...located, fingerprint: 'REPOSITORY-INV-001|doc-claim' }]),
    ).toEqual([
      'finding REPOSITORY-FND-002: fingerprint names REPOSITORY-INV-001, but the finding cites nothing',
    ]);
  });

  it('fails when the located symbol is not in the API report', () => {
    expect(check([located], () => false)).toEqual([
      'finding REPOSITORY-FND-002: RepositoryAdapter#update is not in the API report of .',
    ]);
  });

  it('does not look up an alias, whose symbol may be gone', () => {
    const renamed = {
      ...located,
      aliases: ['REPOSITORY|.:OldAdapter#update|throws-code|X'],
    };
    expect(
      check([renamed], (_entryPoint, symbol) => symbol !== 'OldAdapter#update'),
    ).toEqual([]);
  });

  it('fails on an unknown assertion', () => {
    expect(
      check([{ ...cited, fingerprint: 'REPOSITORY-INV-001|breaks' }]),
    ).toEqual(['finding REPOSITORY-FND-001: unknown assertion "breaks"']);
  });

  it('fails on a located fingerprint of another module', () => {
    expect(
      check([{ ...located, fingerprint: 'CRUD|.:CrudModule|refuses|' }]),
    ).toEqual(['finding REPOSITORY-FND-002: module CRUD is not REPOSITORY']);
  });

  it('fails when two findings share a fingerprint, aliases included', () => {
    expect(
      check([cited, { ...located, aliases: [cited.fingerprint] }]),
    ).toEqual([
      'finding REPOSITORY-FND-002: fingerprint "REPOSITORY-INV-001|doc-claim" is used by another finding',
    ]);
  });

  it('fails when the ledger is not sorted by id', () => {
    expect(check([located, cited])).toEqual([
      'finding REPOSITORY-FND-001: ledger is not sorted by id',
    ]);
  });

  it('fails when a finding cites an id the manifest lacks', () => {
    expect(
      check([
        {
          ...cited,
          cites: 'REPOSITORY-INV-404',
          fingerprint: 'REPOSITORY-INV-404|doc-claim',
        },
      ]),
    ).toEqual([
      'finding REPOSITORY-FND-001: cites REPOSITORY-INV-404, which is not in the manifest',
    ]);
  });

  it('fails when a reopen request cites an entry that is not accepted', () => {
    expect(check([{ ...cited, kind: 'reopen-request' }])).toEqual([
      'finding REPOSITORY-FND-001: a reopen request must cite an accepted entry',
    ]);
  });

  it('passes a reopen request citing an accepted entry', () => {
    expect(
      check([
        {
          ...cited,
          kind: 'reopen-request',
          cites: 'REPOSITORY-SEC-001',
          fingerprint: 'REPOSITORY-SEC-001|refuses',
        },
      ]),
    ).toEqual([]);
  });

  it('fails when a settled finding names no accepted record', () => {
    expect(
      check([
        { ...cited, status: 'settled', resolution: 'REPOSITORY-DEC-009' },
      ]),
    ).toEqual([
      'finding REPOSITORY-FND-001: settled by REPOSITORY-DEC-009, which is not an accepted decision record',
    ]);
  });

  it('refuses an open finding with a resolution', () => {
    expect(check([{ ...cited, resolution: 'abee8bb1' }])).not.toEqual([]);
  });
});
