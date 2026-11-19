import { checkManifest } from '../check/check-manifest.js';

import {
  fixtureCases,
  fixtureDecisions,
  fixtureInput,
  fixtureManifest,
  passingCase,
} from '../__fixtures__/manifest.fixture.js';

const [sec, inv, feat, ovr] = fixtureManifest.entries;

function errorsWith(manifest: unknown) {
  return checkManifest(fixtureInput({ manifest })).errors;
}

describe('checkManifest', () => {
  it('passes the fixture', () => {
    expect(checkManifest(fixtureInput())).toEqual({
      errors: [],
      untested: [],
      manifest: fixtureManifest,
    });
  });

  describe('the schema', () => {
    it('reports schema issues with their path, and checks nothing else', () => {
      const result = checkManifest(
        fixtureInput({ manifest: { ...fixtureManifest, extra: 1 } }),
      );
      expect(result.manifest).toBeUndefined();
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toMatch(/^manifest: /);
    });
  });

  describe('ids', () => {
    it('fails when the package name does not match', () => {
      expect(
        checkManifest(fixtureInput({ packageName: '@concepta/nestjs-crud' }))
          .errors,
      ).toEqual([
        'manifest.package is @concepta/nestjs-repository, but the package is @concepta/nestjs-crud',
      ]);
    });

    it('fails on an entry id of another module', () => {
      expect(
        errorsWith({
          ...fixtureManifest,
          entries: [sec, { ...inv, id: 'CRUD-INV-001' }, feat, ovr],
        }),
      ).toContain('entry CRUD-INV-001: CRUD-INV-001 is not a REPOSITORY id');
    });

    it('fails on a duplicate id', () => {
      expect(
        errorsWith({ ...fixtureManifest, entries: [sec, inv, inv, feat, ovr] }),
      ).toContain('entry REPOSITORY-INV-001: duplicate id');
    });

    it('fails on an entry reusing a retired id', () => {
      expect(
        errorsWith({
          ...fixtureManifest,
          entries: [sec, inv, { ...inv, id: 'REPOSITORY-INV-002' }, feat, ovr],
        }),
      ).toContain('entry REPOSITORY-INV-002: reuses a retired id');
    });
  });

  describe('decision references', () => {
    it('fails when decidedIn has no record', () => {
      expect(checkManifest(fixtureInput({ decisions: [] })).errors).toContain(
        'entry REPOSITORY-SEC-001 decidedIn: decision REPOSITORY-DEC-001 has no record',
      );
    });

    it('fails when decidedIn names a record that is not accepted', () => {
      expect(
        checkManifest(
          fixtureInput({
            decisions: [{ ...fixtureDecisions[0], status: 'proposed' }],
          }),
        ).errors,
      ).toContain(
        'entry REPOSITORY-SEC-001 decidedIn: REPOSITORY-DEC-001 is proposed, not accepted',
      );
    });

    it('accepts a SHARED decision', () => {
      expect(
        checkManifest(
          fixtureInput({
            manifest: {
              ...fixtureManifest,
              entries: [
                { ...sec, decidedIn: 'SHARED-DEC-001' },
                inv,
                feat,
                ovr,
              ],
            },
            decisions: [
              ...fixtureDecisions,
              { ...fixtureDecisions[0], id: 'SHARED-DEC-001', affects: [] },
            ],
          }),
        ).errors,
      ).toEqual([]);
    });

    it("fails on another module's decision", () => {
      expect(
        errorsWith({
          ...fixtureManifest,
          entries: [{ ...sec, decidedIn: 'CRUD-DEC-001' }, inv, feat, ovr],
        }),
      ).toContain(
        'entry REPOSITORY-SEC-001 decidedIn: CRUD-DEC-001 is neither a REPOSITORY nor a SHARED decision',
      );
    });

    it('fails when a record affects an id the manifest lacks', () => {
      expect(
        checkManifest(
          fixtureInput({
            decisions: [
              { ...fixtureDecisions[0], affects: ['REPOSITORY-SEC-404'] },
            ],
          }),
        ).errors,
      ).toEqual([
        'decision REPOSITORY-DEC-001 affects: REPOSITORY-SEC-404 is not in the manifest',
      ]);
    });

    it('ignores affects ids of other modules', () => {
      expect(
        checkManifest(
          fixtureInput({
            decisions: [{ ...fixtureDecisions[0], affects: ['CRUD-SEC-001'] }],
          }),
        ).errors,
      ).toEqual([]);
    });

    it('fails when two records declare one id', () => {
      expect(
        checkManifest(
          fixtureInput({
            decisions: [...fixtureDecisions, ...fixtureDecisions],
          }),
        ).errors,
      ).toEqual([
        'decision REPOSITORY-DEC-001: declared in more than one record (packages/nestjs-repository/assurance/decisions/001-baseline.md)',
      ]);
    });
  });

  describe('code and API references', () => {
    it('fails when a code reference does not exist', () => {
      expect(
        checkManifest(
          fixtureInput({
            codeSymbolExists: (_file, symbol) => symbol !== 'Widget#save',
          }),
        ).errors,
      ).toContain(
        'entry REPOSITORY-SEC-001 evidence: Widget#save not found in src/widget.ts',
      );
    });

    it('fails when the refusal an enforcedBy names does not exist', () => {
      expect(
        checkManifest(
          fixtureInput({
            manifest: {
              ...fixtureManifest,
              entries: [
                sec,
                inv,
                {
                  ...feat,
                  enforcedBy: { file: 'src/widget.ts', symbol: 'Widget#join' },
                },
                ovr,
              ],
            },
            codeSymbolExists: (_file, symbol) => symbol !== 'Widget#join',
          }),
        ).errors,
      ).toContain(
        'entry REPOSITORY-FEAT-001 enforcedBy: Widget#join not found in src/widget.ts',
      );
    });

    it('fails when an adapter slot symbol is not in its API report', () => {
      expect(
        checkManifest(fixtureInput({ apiSymbolExists: () => false })).errors,
      ).toEqual([
        'repository adapter: RepositoryAdapterInterface is not in the API report of .',
      ]);
    });

    it("fails on enforcedBy for a 'will' commitment", () => {
      expect(
        errorsWith({
          ...fixtureManifest,
          entries: [
            sec,
            inv,
            {
              ...feat,
              commitment: 'will',
              enforcedBy: { file: 'src/a.ts', symbol: 'A' },
            },
            ovr,
          ],
        }),
      ).toContain(
        "entry REPOSITORY-FEAT-001: enforcedBy is only for a 'wont' commitment",
      );
    });

    describe('a FEAT bounded by SEC and INV entries', () => {
      const bounded = (boundedBy: string[]) => ({
        ...fixtureManifest,
        entries: [sec, inv, { ...feat, boundedBy }, ovr],
      });

      it('passes when boundedBy names SEC and INV entries of the manifest', () => {
        expect(errorsWith(bounded([sec.id, inv.id]))).toEqual([]);
      });

      it('fails when boundedBy names an entry the manifest lacks', () => {
        expect(errorsWith(bounded(['REPOSITORY-SEC-009']))).toEqual([
          'entry REPOSITORY-FEAT-001 boundedBy: REPOSITORY-SEC-009 is not a SEC or INV entry in the manifest',
        ]);
      });

      it('fails when boundedBy names another module’s entry', () => {
        expect(errorsWith(bounded(['CRUD-SEC-001']))).toContain(
          'entry REPOSITORY-FEAT-001 boundedBy: CRUD-SEC-001 is not a REPOSITORY id',
        );
      });

      it.for([
        ['a FEAT', 'REPOSITORY-FEAT-001'],
        ['an OVR', 'REPOSITORY-OVR-001'],
      ])('rejects %s id in boundedBy', ([_kind, id]) => {
        const result = checkManifest(fixtureInput({ manifest: bounded([id]) }));
        expect(result.manifest).toBeUndefined();
        expect(result.errors[0]).toMatch(
          /^manifest\.entries\.2\.boundedBy\.0: /,
        );
      });

      it('rejects an empty boundedBy', () => {
        const result = checkManifest(fixtureInput({ manifest: bounded([]) }));
        expect(result.manifest).toBeUndefined();
        expect(result.errors[0]).toMatch(/^manifest\.entries\.2\.boundedBy: /);
      });
    });

    describe('an entry that depends on another package’s entries', () => {
      const depending = (dependsOn: string[]) => ({
        ...fixtureManifest,
        entries: [sec, { ...inv, dependsOn }, feat, ovr],
      });
      const statuses: Record<string, string> = {
        'CORE-SEC-001': 'accepted',
        'CORE-INV-001': 'observed',
        'CORE-SEC-002': 'candidate',
        'CORE-SEC-003': 'rejected',
      };
      const errorsDepending = (dependsOn: string[]) =>
        checkManifest(
          fixtureInput({
            manifest: depending(dependsOn),
            foreignEntryStatus: (id) => statuses[id],
          }),
        ).errors;

      it('passes when dependsOn names accepted and observed entries of another manifest', () => {
        expect(errorsDepending(['CORE-SEC-001', 'CORE-INV-001'])).toEqual([]);
      });

      it('fails when dependsOn names an entry no other manifest declares', () => {
        expect(errorsDepending(['CORE-SEC-009'])).toEqual([
          'entry REPOSITORY-INV-001 dependsOn: CORE-SEC-009 is not an entry of another manifest',
        ]);
      });

      it.for([
        ['a candidate', 'CORE-SEC-002', 'candidate'],
        ['a rejected', 'CORE-SEC-003', 'rejected'],
      ])('fails when dependsOn names %s entry', ([_kind, id, status]) => {
        expect(errorsDepending([id])).toEqual([
          `entry REPOSITORY-INV-001 dependsOn: ${id} is ${status}, not accepted or observed`,
        ]);
      });

      it('fails when dependsOn names an entry of its own manifest', () => {
        expect(errorsDepending([sec.id])).toEqual([
          'entry REPOSITORY-INV-001 dependsOn: REPOSITORY-SEC-001 is a REPOSITORY id; name it in boundedBy',
        ]);
      });

      it('rejects an empty dependsOn', () => {
        const result = checkManifest(fixtureInput({ manifest: depending([]) }));
        expect(result.manifest).toBeUndefined();
        expect(result.errors[0]).toMatch(/^manifest\.entries\.1\.dependsOn: /);
      });
    });

    it('fails when an OVR relaxes a SEC the manifest lacks', () => {
      expect(
        errorsWith({
          ...fixtureManifest,
          entries: [sec, inv, feat, { ...ovr, relaxes: 'REPOSITORY-SEC-002' }],
        }),
      ).toContain(
        'entry REPOSITORY-OVR-001 relaxes: REPOSITORY-SEC-002 is not a SEC entry in the manifest',
      );
    });

    it('fails when an OVR option is not an expectations option', () => {
      expect(
        errorsWith({
          ...fixtureManifest,
          entries: [sec, inv, feat, { ...ovr, option: 'forRoot.other' }],
        }),
      ).toContain(
        'entry REPOSITORY-OVR-001 option: forRoot.other is not an expectations option',
      );
    });

    it('fails when an override option names an OVR the manifest lacks', () => {
      expect(
        errorsWith({ ...fixtureManifest, entries: [sec, inv, feat] }),
      ).toContain(
        'expectation forRoot.entities[].allowEagerRelations: REPOSITORY-OVR-001 is not a OVR entry in the manifest',
      );
    });
  });

  describe('covers', () => {
    it('fails when an accepted entry has no passing cover', () => {
      expect(
        checkManifest(fixtureInput({ cases: fixtureCases.slice(1) })).errors,
      ).toEqual([
        'entry REPOSITORY-SEC-001: accepted but no passing cover',
        'entry REPOSITORY-OVR-001: accepted override, but the SEC it relaxes (REPOSITORY-SEC-001) has no passing cover',
      ]);
    });

    it('fails when an observed entry has no passing cover', () => {
      expect(
        checkManifest(
          fixtureInput({ cases: [fixtureCases[0], fixtureCases[2]] }),
        ).errors,
      ).toEqual(['entry REPOSITORY-INV-001: observed but no passing cover']);
    });

    it('fails when an accepted override has no cover of its own', () => {
      expect(
        checkManifest(fixtureInput({ cases: fixtureCases.slice(0, 2) })).errors,
      ).toEqual(['entry REPOSITORY-OVR-001: accepted but no passing cover']);
    });

    it.each(['failed', 'skipped'] as const)(
      'does not count a %s test as a cover',
      (outcome) => {
        expect(
          checkManifest(
            fixtureInput({
              cases: [
                { ...fixtureCases[0], outcome },
                ...fixtureCases.slice(1),
              ],
            }),
          ).errors,
        ).toContain('entry REPOSITORY-SEC-001: accepted but no passing cover');
      },
    );

    it.each(['failed', 'skipped'] as const)(
      'leaves an observed entry uncovered when only a %s test covers it',
      (outcome) => {
        expect(
          checkManifest(
            fixtureInput({
              cases: [
                ...fixtureCases.slice(0, 1),
                {
                  ...passingCase('returns own columns', 'REPOSITORY-INV-001'),
                  outcome,
                },
                ...fixtureCases.slice(2),
              ],
            }),
          ).errors,
        ).toEqual(['entry REPOSITORY-INV-001: observed but no passing cover']);
      },
    );

    it("needs no cover for an accepted 'wont' FEAT with no refusal", () => {
      expect(checkManifest(fixtureInput()).errors).toEqual([]);
    });

    it("needs a cover for an accepted 'wont' FEAT enforced by a refusal", () => {
      const enforced = {
        ...feat,
        enforcedBy: { file: 'src/widget.ts', symbol: 'Widget#join' },
      };
      const manifest = {
        ...fixtureManifest,
        entries: [sec, inv, enforced, ovr],
      };
      expect(errorsWith(manifest)).toEqual([
        'entry REPOSITORY-FEAT-001: accepted but no passing cover',
      ]);
      expect(
        checkManifest(
          fixtureInput({
            manifest,
            cases: [
              ...fixtureCases,
              passingCase('refuses joins', 'REPOSITORY-FEAT-001'),
            ],
          }),
        ).errors,
      ).toEqual([]);
    });

    it('lists an uncovered candidate as untested, not as an error', () => {
      const candidate = {
        ...inv,
        id: 'REPOSITORY-INV-003',
        status: 'candidate',
      };
      const result = checkManifest(
        fixtureInput({
          manifest: {
            ...fixtureManifest,
            entries: [sec, inv, feat, ovr, candidate],
          },
        }),
      );
      expect(result.errors).toEqual([]);
      expect(result.untested).toEqual(['REPOSITORY-INV-003']);
    });

    it('fails once per id when a test covers an id that is not active', () => {
      expect(
        checkManifest(
          fixtureInput({
            cases: [
              ...fixtureCases,
              passingCase('old', 'REPOSITORY-INV-002'),
              passingCase('older', 'REPOSITORY-INV-002'),
            ],
          }),
        ).errors,
      ).toEqual([
        'packages/nestjs-repository/src/__tests__/widget.spec.ts > widget > old: covers REPOSITORY-INV-002, which is not an active entry',
      ]);
    });

    it("ignores covers of other modules' ids", () => {
      expect(
        checkManifest(
          fixtureInput({
            cases: [...fixtureCases, passingCase('crud', 'CRUD-SEC-001')],
          }),
        ).errors,
      ).toEqual([]);
    });
  });
});
