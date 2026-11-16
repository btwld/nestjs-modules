import { type z } from 'zod';

import { type findingSchema } from '../schemas/finding.schema.js';

/** One finding in a package's findings ledger. */
export type ManifestFinding = z.infer<typeof findingSchema>;
