/**
 * The gates `pnpm review:check` runs, in order, and the runner that stops at
 * the first one to fail. Check-only: no gate rewrites a file.
 */

/**
 * Each gate: a name, the pnpm script (with its arguments) it runs, and
 * whether its output is shown even when it passes (`echo`).
 * assurance:check echoes: the decisions recorded since the import and the
 * base the change was checked against are for the reviewer.
 */
export const REVIEW_GATES = [
  { name: 'lint', args: ['lint', '--max-warnings=0'] },
  { name: 'lint:md', args: ['lint:md'] },
  { name: 'tsc -b', args: ['exec', 'tsc', '-b'] },
  { name: 'test:all', args: ['test:all'] },
  { name: 'assurance:check', args: ['assurance:check'], echo: true },
  { name: 'assurance:evidence', args: ['assurance:evidence'] },
  { name: 'api:check', args: ['api:check'] },
];

/**
 * Run each gate in order until one fails.
 *
 * @param gates - the gates, in the order to run them
 * @param run - runs one gate; resolves to its exit status and output
 * @param tailLines - how many lines of a failed gate's output to keep
 * @returns `{ passed }`, the names of the gates that passed, and `failed`,
 *   the first gate that failed with the tail of its output, if any
 */
export async function runGates(gates, run, tailLines = 40) {
  const passed = [];
  for (const gate of gates) {
    const { status, output } = await run(gate);
    if (status !== 0) {
      const tail = output.trimEnd().split('\n').slice(-tailLines).join('\n');
      return { passed, failed: { name: gate.name, status, tail } };
    }
    passed.push(gate.name);
  }
  return { passed };
}
