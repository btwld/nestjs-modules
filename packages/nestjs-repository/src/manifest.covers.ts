import { coversFor } from '@concepta/nestjs-core/manifest-tools';

import { manifest } from './manifest.js';

/**
 * Tag a test with the repository manifest entries it covers. Internal to the
 * package (its specs and the conformance suite); not an export.
 *
 * @example
 * ```ts
 * it('refuses …', covers('REPOSITORY-SEC-001', async () => { … }));
 * ```
 */
export const covers = coversFor(manifest);
