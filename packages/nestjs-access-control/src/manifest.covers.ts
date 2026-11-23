import { coversFor } from '@concepta/nestjs-core/manifest-tools';

import { manifest } from './manifest.js';

/**
 * Tag a test with the access-control manifest entries it covers. Internal to
 * the package (its specs); not an export.
 *
 * @example
 * ```ts
 * it('refuses …', covers('ACCESS-SEC-001', async () => { … }));
 * ```
 */
export const covers = coversFor(manifest);
