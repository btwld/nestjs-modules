import { type CrudRequestPolicyInterface } from '../../policies/interfaces/crud-request-policy.interface.js';

import { type CrudModuleSettingsInterface } from './crud-module-settings.interface.js';

export interface CrudModuleOptionsInterface {
  /**
   * Module settings.
   */
  settings?: CrudModuleSettingsInterface;

  /**
   * Decides whether each CRUD request may run, before it is dispatched.
   * A module without one uses the root's. When the root has none either,
   * every request to that module runs. Startup logs a warning when
   * `forRoot()` gives none, even if every other module gives its own, and
   * without `forRoot()`, for each module giving none.
   */
  requestPolicy?: CrudRequestPolicyInterface;
}
