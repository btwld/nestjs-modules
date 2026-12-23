import { type EntityExceptionOptionsInterface } from './entity-exception-options.interface.js';

/** Options of a `RepositoryQueryException`. */
export interface RepositoryQueryExceptionOptionsInterface extends EntityExceptionOptionsInterface {
  /**
   * The properties a result held that nothing asked for, kept in the
   * context for logs. A message never names them.
   */
  properties?: readonly string[];
}
