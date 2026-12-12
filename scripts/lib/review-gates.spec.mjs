import { REVIEW_GATES, runGates } from './review-gates.mjs';

const GATES = [
  { name: 'first', args: ['first'] },
  { name: 'second', args: ['second'] },
  { name: 'third', args: ['third'] },
];

/** A runner failing the named gate, recording every gate it is asked to run. */
function runner(failing, output = 'ok\n') {
  const ran = [];
  const run = async (gate) => {
    ran.push(gate.name);
    return gate.name === failing
      ? { status: 1, output }
      : { status: 0, output: 'ok\n' };
  };
  return { ran, run };
}

describe('runGates', () => {
  it('runs every gate in order when each passes', async () => {
    const { ran, run } = runner(undefined);

    await expect(runGates(GATES, run)).resolves.toEqual({
      passed: ['first', 'second', 'third'],
    });
    expect(ran).toEqual(['first', 'second', 'third']);
  });

  it('stops at the first gate that fails, running none after it', async () => {
    const { ran, run } = runner('second', 'error: broken\n');

    await expect(runGates(GATES, run)).resolves.toEqual({
      passed: ['first'],
      failed: { name: 'second', status: 1, tail: 'error: broken' },
    });
    expect(ran).toEqual(['first', 'second']);
  });

  it('keeps only the tail of a failed gate’s output', async () => {
    const lines = Array.from({ length: 10 }, (_, i) => `line ${i}`);
    const { run } = runner('first', `${lines.join('\n')}\n`);

    const { failed } = await runGates(GATES, run, 3);

    expect(failed?.tail).toEqual('line 7\nline 8\nline 9');
  });
});

describe('REVIEW_GATES', () => {
  it('runs lint, lint:md, tsc, test:all, assurance:check, assurance:evidence and api:check, in that order', () => {
    expect(REVIEW_GATES.map(({ name }) => name)).toEqual([
      'lint',
      'lint:md',
      'tsc -b',
      'test:all',
      'assurance:check',
      'assurance:evidence',
      'api:check',
    ]);
  });

  it('shows the output of assurance:check alone when it passes', () => {
    expect(
      REVIEW_GATES.filter((gate) => gate.echo).map(({ name }) => name),
    ).toEqual(['assurance:check']);
  });

  it('fails lint on a warning', () => {
    expect(REVIEW_GATES[0]?.args).toContain('--max-warnings=0');
  });

  it('only checks: no gate fixes or updates a file', () => {
    const args = REVIEW_GATES.flatMap((gate) => gate.args);

    expect(args.filter((arg) => /update|fix/.test(arg))).toEqual([]);
  });
});
