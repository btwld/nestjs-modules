import { type CrudRequestPolicyInterface } from '../../policies/interfaces/crud-request-policy.interface.js';

import { type CrudModuleSettingsInterface } from './crud-module-settings.interface.js';

export interface CrudModuleOptionsInterface {
  /**
   * Module settings.
   */
  settings?: CrudModuleSettingsInterface;

  /**
   * Decides whether each CRUD request may run, before it is dispatched.
   * A module without one uses the root's. With none given anywhere, every
   * request runs and startup logs a warning.
   */
  requestPolicy?: CrudRequestPolicyInterface;
}
