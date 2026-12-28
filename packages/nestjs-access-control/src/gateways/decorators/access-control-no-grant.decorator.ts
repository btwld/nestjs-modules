import { SetMetadata } from '@nestjs/common';

import { ACCESS_CONTROL_MODULE_NO_GRANT_METADATA } from '../../access-control.constants.js';

/**
 * Marks a route, or every route of a controller, as having no grant on
 * purpose: every caller who gets past authentication may call it, such as
 * a sign-in route or a signed-in user's own profile.
 *
 * The mark checks nothing and opens nothing: it tells the `requireAcl`
 * route audit rule that the missing grant is on purpose. A grant on the
 * route or its controller is still checked.
 *
 * @example
 * ```ts
 * @Post('login')
 * @AuthPublic()
 * @UseGuards(LocalGuard)
 * @AccessControlNoGrant()
 * login() {}
 * ```
 */
export const AccessControlNoGrant = (): ReturnType<typeof SetMetadata> =>
  SetMetadata(ACCESS_CONTROL_MODULE_NO_GRANT_METADATA, true);
