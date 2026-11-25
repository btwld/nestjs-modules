import { type AccessGrants } from '../../../domain/interfaces/access-grants.type.js';

export interface AccessControlSettingsInterface {
  /**
   * Rules keyed by actor, `role:<name>` or `system:<name>`, used by the
   * default grants provider, so only without a `grantsProvider`; a
   * feature's own grants are used over the root's grants provider.
   * Validated at startup when used. Left out, nothing is granted.
   */
  grants?: AccessGrants;
}
