import { readCoversRun } from '../check/read-covers-run.js';

const unitCase = {
  file: 'packages/a/src/__tests__/a.spec.ts',
  name: 'a > works',
  covers: ['REPOSITORY-SEC-001'],
  outcome: 'passed',
};
const e2eCase = {
  file: 'packages/a/src/__tests__/a.e2e-spec.ts',
  name: 'a > serves',
  covers: [],
  outcome: 'failed',
};

function run(
  projects: Record<string, { runId: string; cases: unknown[] }>,
  runId = 'run-1',
) {
  return { runId, projects };
}

describe('readCoversRun', () => {
  it('reads every project’s cases, in the order the projects are asked for', () => {
    expect(
      readCoversRun(
        run({
          e2e: { runId: 'run-1', cases: [e2eCase] },
          unit: { runId: 'run-1', cases: [unitCase] },
        }),
        ['unit', 'e2e'],
      ),
    ).toEqual({ cases: [unitCase, e2eCase], errors: [] });
  });

  it('refuses a file missing a project, so no cover silently vanishes', () => {
    expect(
      readCoversRun(run({ unit: { runId: 'run-1', cases: [unitCase] } }), [
        'unit',
        'e2e',
      ]),
    ).toEqual({
      cases: [],
      errors: ['covers file: no e2e run; run pnpm test:manifest'],
    });
  });

  it('refuses a project left from another run', () => {
    expect(
      readCoversRun(
        run({
          unit: { runId: 'run-1', cases: [unitCase] },
          e2e: { runId: 'run-0', cases: [e2eCase] },
        }),
        ['unit', 'e2e'],
      ),
    ).toEqual({
      cases: [],
      errors: [
        'covers file: e2e is from run run-0, not run-1; run pnpm test:manifest',
      ],
    });
  });

  it('refuses a file that is not a covers file', () => {
    const result = readCoversRun({ testsuites: [] }, ['unit']);

    expect(result.cases).toEqual([]);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toMatch(/^covers file: not a covers file: /);
  });
});
