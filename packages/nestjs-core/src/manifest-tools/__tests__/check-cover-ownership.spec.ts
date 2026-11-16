import { checkCoverOwnership } from '../check/check-cover-ownership.js';

import { passingCase } from '../__fixtures__/manifest.fixture.js';

describe('checkCoverOwnership', () => {
  it('passes covers of a module that has a manifest', () => {
    expect(
      checkCoverOwnership(
        [passingCase('a', 'REPOSITORY-SEC-001', 'REPOSITORY-INV-404')],
        ['REPOSITORY'],
      ),
    ).toEqual([]);
  });

  it('ignores SHARED ids, which no package manifest owns', () => {
    expect(
      checkCoverOwnership([passingCase('a', 'SHARED-SEC-001')], ['REPOSITORY']),
    ).toEqual([]);
  });

  it('fails on a cover of a module with no manifest', () => {
    expect(
      checkCoverOwnership([passingCase('a', 'CRUD-SEC-001')], ['REPOSITORY']),
    ).toEqual([
      'packages/nestjs-repository/src/__tests__/widget.spec.ts > widget > a: covers CRUD-SEC-001, but no package manifest owns CRUD',
    ]);
  });

  it('fails on a malformed id', () => {
    expect(
      checkCoverOwnership([passingCase('a', 'not-an-id')], ['REPOSITORY']),
    ).toEqual([
      'packages/nestjs-repository/src/__tests__/widget.spec.ts > widget > a: covers not-an-id, but no package manifest owns not',
    ]);
  });

  it('fails when no manifest is checked at all', () => {
    expect(
      checkCoverOwnership([passingCase('a', 'REPOSITORY-SEC-001')], []),
    ).toHaveLength(1);
  });

  it('reports each unowned id once', () => {
    expect(
      checkCoverOwnership(
        [passingCase('a', 'CRUD-SEC-001'), passingCase('b', 'CRUD-SEC-001')],
        ['REPOSITORY'],
      ),
    ).toHaveLength(1);
  });

  it('counts failed and skipped tests too, since the id is wrong either way', () => {
    expect(
      checkCoverOwnership(
        [{ ...passingCase('a', 'CRUD-SEC-001'), outcome: 'failed' }],
        ['REPOSITORY'],
      ),
    ).toHaveLength(1);
  });
});
