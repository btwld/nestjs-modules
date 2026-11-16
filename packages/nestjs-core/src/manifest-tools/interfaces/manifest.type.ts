import { type z } from 'zod';

import {
  type codeRefSchema,
  type manifestEntrySchema,
  type manifestSchema,
} from '../schemas/manifest.schema.js';

/** A module manifest, as `defineManifest()` accepts it. */
export type Manifest = z.infer<typeof manifestSchema>;

/** One `SEC`, `INV`, `FEAT` or `OVR` entry. */
export type ManifestEntry = z.infer<typeof manifestEntrySchema>;

/** A `{ file, symbol }` reference into a package's source. */
export type ManifestCodeRef = z.infer<typeof codeRefSchema>;

/** The id union of a manifest's entries. */
export type ManifestEntryId<M extends Manifest> = M['entries'][number]['id'];
