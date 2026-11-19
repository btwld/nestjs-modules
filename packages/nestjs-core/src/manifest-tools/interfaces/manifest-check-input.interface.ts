import { type ManifestDecisionRecordInterface } from './manifest-decision-record.interface.js';
import { type ManifestTestCaseInterface } from './manifest-test-case.interface.js';

/**
 * What `checkManifest()` checks a manifest against. The two lookups are
 * supplied by the caller, so this entry point never reads files or loads a
 * compiler.
 */
export interface ManifestCheckInputInterface {
  /** The built manifest, unparsed: the check runs the strict schema itself. */
  manifest: unknown;
  /** The `name` in the package's `package.json`. */
  packageName: string;
  /** Every test case from the unit and e2e runs. */
  cases: ManifestTestCaseInterface[];
  /** The decision records of the module and of `SHARED`. */
  decisions: ManifestDecisionRecordInterface[];
  /** Whether `symbol` (`Name` or `Class#member`) is declared in `file`. */
  codeSymbolExists: (file: string, symbol: string) => boolean;
  /** Whether `symbol` appears in the API report of `entryPoint`. */
  apiSymbolExists: (entryPoint: string, symbol: string) => boolean;
  /**
   * The status of an entry declared in another package's manifest, or
   * `undefined` when no other manifest declares `id`. Resolves `dependsOn`.
   */
  foreignEntryStatus: (id: string) => string | undefined;
}
