import { type Manifest } from './manifest.type.js';

/** The outcome of `checkManifest()`. */
export interface ManifestCheckResultInterface {
  /** Every failed rule, one message each. Empty means the check passes. */
  errors: string[];
  /** Candidates with no passing cover: reported as untested guarantees, not failures. */
  untested: string[];
  /** The parsed manifest, when it passed the schema. */
  manifest: Manifest | undefined;
}
