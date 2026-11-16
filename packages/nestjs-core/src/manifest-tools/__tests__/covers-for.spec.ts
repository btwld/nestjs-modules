import { type TestContext } from 'vitest';

import { coversFor } from '../covers-for.js';
import { defineManifest } from '../define-manifest.js';
import { MANIFEST_COVERS_ANNOTATION } from '../manifest-tools.constants.js';

import { fixtureManifest } from '../__fixtures__/manifest.fixture.js';

const covers = coversFor(fixtureManifest);

const evidence = { code: [{ file: 'src/widget.ts', symbol: 'Widget' }] };

/**
 * The real-vitest cases below write their covers into the repo's JUnit
 * output, which the manifest check reads. They use SHARED ids, which no
 * package manifest owns, so they can never be mistaken for covers of one.
 */
const sharedCovers = coversFor(
  defineManifest({
    ...fixtureManifest,
    module: 'SHARED',
    entries: [
      {
        kind: 'SEC',
        id: 'SHARED-SEC-001',
        title: 'Probe',
        statement: 'Probe.',
        evidence,
        status: 'candidate',
      },
      {
        kind: 'INV',
        id: 'SHARED-INV-001',
        title: 'Probe',
        statement: 'Probe.',
        evidence,
        status: 'candidate',
      },
    ],
  }),
);

function recordingContext() {
  const recorded: string[] = [];
  return {
    recorded,
    ctx: {
      annotate: async (message: string, type?: string) => {
        recorded.push(`${type}:${message}`);
      },
    },
  };
}

describe('coversFor', () => {
  describe('in vitest', () => {
    it(
      'records each id on the running test before the body runs',
      sharedCovers(['SHARED-SEC-001', 'SHARED-INV-001'], (ctx: TestContext) => {
        expect(
          ctx.task.annotations.map(({ type, message }) => [type, message]),
        ).toEqual([
          [MANIFEST_COVERS_ANNOTATION, 'SHARED-SEC-001'],
          [MANIFEST_COVERS_ANNOTATION, 'SHARED-INV-001'],
        ]);
      }),
    );

    test.for([1, 2])(
      'records from the second argument under test.for (row %i)',
      sharedCovers('SHARED-SEC-001', (row: number, ctx: TestContext) => {
        expect(row).toBeGreaterThan(0);
        expect(ctx.task.annotations.map(({ message }) => message)).toEqual([
          'SHARED-SEC-001',
        ]);
      }),
    );
  });

  it('runs the body and records nothing when called with no arguments', async () => {
    const body = vi.fn();
    await covers('REPOSITORY-SEC-001', body)();
    expect(body).toHaveBeenCalledWith();
  });

  it('passes the same arguments through to the body', async () => {
    const { ctx, recorded } = recordingContext();
    const body = vi.fn();
    await covers('REPOSITORY-SEC-001', body)('row', ctx);
    expect(body).toHaveBeenCalledWith('row', ctx);
    expect(recorded).toEqual([
      `${MANIFEST_COVERS_ANNOTATION}:REPOSITORY-SEC-001`,
    ]);
  });

  it('records before the body, so a failing body still records', async () => {
    const { ctx, recorded } = recordingContext();
    const failing = covers('REPOSITORY-SEC-001', (_ctx: unknown) => {
      throw new Error('assertion failed');
    });
    await expect(failing(ctx)).rejects.toThrow('assertion failed');
    expect(recorded).toEqual([
      `${MANIFEST_COVERS_ANNOTATION}:REPOSITORY-SEC-001`,
    ]);
  });

  it('throws when given arguments but no test context, as it.each does', async () => {
    const body = vi.fn();
    await expect(covers('REPOSITORY-SEC-001', body)('row', 2)).rejects.toThrow(
      'covers() got no test context: use test.for instead of it.each',
    );
    expect(body).not.toHaveBeenCalled();
  });

  it('has arity 0, so jest never takes it for a done-callback test', () => {
    expect(
      covers('REPOSITORY-SEC-001', (_ctx: TestContext) => undefined),
    ).toHaveLength(0);
  });

  it('throws when defined with an id the manifest does not declare', () => {
    const loose = coversFor({ ...fixtureManifest, entries: [] });
    expect(() =>
      loose(
        // @ts-expect-error -- an empty manifest declares no ids
        'REPOSITORY-SEC-001',
        () => undefined,
      ),
    ).toThrow(
      'covers(): REPOSITORY-SEC-001 not declared in the REPOSITORY manifest',
    );
  });
});
