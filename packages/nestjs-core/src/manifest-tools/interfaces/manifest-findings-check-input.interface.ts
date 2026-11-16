import { type ManifestDecisionRecordInterface } from './manifest-decision-record.interface.js';
import { type Manifest } from './manifest.type.js';

/** What `checkFindings()` checks a findings ledger against. */
export interface ManifestFindingsCheckInputInterface {
  /** The ledger, unparsed: the check runs the strict schema itself. */
  findings: unknown;
  /** The module's manifest, already checked. */
  manifest: Manifest;
  decisions: ManifestDecisionRecordInterface[];
  /** Whether `symbol` appears in the API report of `entryPoint`. */
  apiSymbolExists: (entryPoint: string, symbol: string) => boolean;
}
