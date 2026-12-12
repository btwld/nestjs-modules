/**
 * The Assurance Ledger's state, as `pnpm assurance:check` reads it: the
 * decisions in ledger order, and where a given head falls.
 *
 * Reads `assurance/` through @tsyche/assurance-ledger (`loadLedgerDir` and
 * `readLedger`). No modules are registered: the checker itself verifies the
 * ledger; this only lists what a reviewer should see.
 */
import { existsSync } from 'fs';
import { join } from 'path';

import { heads, loadLedgerDir, readLedger } from '@tsyche/assurance-ledger';

/**
 * Load the ledger under `rootDir/assurance`.
 *
 * @returns `{ errors, records, decisions, headIndex }`; `errors` holds
 *   loader and read failures
 */
export async function loadLedgerState(rootDir) {
  const dir = join(rootDir, 'assurance');
  if (!existsSync(join(dir, 'ledger.json'))) {
    return emptyState(['assurance/ledger.json is missing']);
  }
  let loaded;
  let view;
  try {
    loaded = loadLedgerDir(dir);
    view = await readLedger(loaded.ledger);
  } catch (error) {
    return emptyState([`assurance: ${error.message}`]);
  }
  return ledgerStateOf(view, [
    ...loaded.issues.map((issue) => `assurance: ${issue.reason}`),
    ...view.failures.map(
      (failure) =>
        `assurance: invariant ${failure.invariant}${failure.record ? ` (${failure.record})` : ''}: ${failure.reason}`,
    ),
  ]);
}

function emptyState(errors) {
  return { errors, records: 0, decisions: [], headIndex: () => -1 };
}

/**
 * The state of a read ledger view (`readLedger()`'s `LedgerView`).
 * Exported for the spec.
 */
export function ledgerStateOf(view, errors = []) {
  return {
    errors,
    /** How many records the ledger has. */
    records: (view.records ?? []).length,
    /**
     * How many records precede the point whose head is `head`, or -1 when
     * no point has it.
     */
    headIndex: (head) =>
      heads({
        assuranceLedger: view.assuranceLedger,
        namespace: view.namespace,
        records: view.records ?? [],
      }).indexOf(head),
    /** Every decision, in ledger order: `{ id, index, title, acceptedBy }`. */
    decisions: [...view.decisions.values()].map(({ id, index, record }) => ({
      id,
      index,
      title: record.title,
      acceptedBy: (record.acceptedBy ?? []).map((a) => a.principal),
    })),
  };
}
