import { manifestSchema } from '../schemas/manifest.schema.js';

import { fixtureManifest } from '../__fixtures__/manifest.fixture.js';

const [sec, inv, feat, ovr] = fixtureManifest.entries;

function parsesWith(entries: unknown[]) {
  return manifestSchema.safeParse({ ...fixtureManifest, entries }).success;
}

describe('manifestSchema', () => {
  it('accepts a valid manifest', () => {
    expect(manifestSchema.safeParse(fixtureManifest).success).toBe(true);
  });

  it('refuses an unknown key on the manifest', () => {
    expect(
      manifestSchema.safeParse({ ...fixtureManifest, extra: true }).success,
    ).toBe(false);
  });

  it('refuses an unknown key on an entry', () => {
    expect(parsesWith([{ ...inv, tests: ['x'] }])).toBe(false);
  });

  it('refuses an unknown key inside the evidence', () => {
    expect(
      parsesWith([{ ...inv, evidence: { ...inv.evidence, lines: [10] } }]),
    ).toBe(false);
  });

  it.each([
    ['two digits', 'REPOSITORY-INV-01'],
    ['four digits', 'REPOSITORY-INV-0001'],
    ['an unknown module', 'WIDGET-INV-001'],
    ['the wrong kind', 'REPOSITORY-SEC-009'],
  ])('refuses an INV id with %s', (_label, id) => {
    expect(parsesWith([{ ...inv, id }])).toBe(false);
  });

  it('refuses an observed SEC entry', () => {
    const { decidedIn: _decidedIn, ...rest } = sec;
    expect(parsesWith([{ ...rest, status: 'observed' }])).toBe(false);
  });

  it('refuses an accepted entry without decidedIn', () => {
    const { decidedIn: _decidedIn, ...rest } = sec;
    expect(parsesWith([rest])).toBe(false);
  });

  it('refuses decidedIn on a candidate', () => {
    expect(parsesWith([{ ...sec, status: 'candidate' }])).toBe(false);
  });

  it('refuses an entry with no code evidence', () => {
    expect(parsesWith([{ ...inv, evidence: { code: [] } }])).toBe(false);
  });

  it('refuses a code reference outside src/', () => {
    expect(
      parsesWith([
        { ...inv, evidence: { code: [{ file: 'README.md', symbol: 'X' }] } },
      ]),
    ).toBe(false);
  });

  it('refuses a FEAT without a commitment', () => {
    const { commitment: _commitment, ...rest } = feat;
    expect(parsesWith([rest])).toBe(false);
  });

  it('refuses an OVR without the SEC it relaxes', () => {
    const { relaxes: _relaxes, ...rest } = ovr;
    expect(parsesWith([rest])).toBe(false);
  });

  it('refuses an OVR relaxing a non-SEC id', () => {
    expect(parsesWith([{ ...ovr, relaxes: 'REPOSITORY-INV-001' }])).toBe(false);
  });

  it('refuses a short baseline SHA', () => {
    expect(
      manifestSchema.safeParse({ ...fixtureManifest, baseline: '8793322c' })
        .success,
    ).toBe(false);
  });

  it('refuses an override option naming a FEAT id', () => {
    expect(
      manifestSchema.safeParse({
        ...fixtureManifest,
        expectations: {
          options: [
            {
              ...fixtureManifest.expectations.options[0],
              entry: 'REPOSITORY-FEAT-001',
            },
          ],
        },
      }).success,
    ).toBe(false);
  });
});
