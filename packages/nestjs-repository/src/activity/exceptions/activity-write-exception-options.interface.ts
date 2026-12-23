import { type EntityExceptionOptionsInterface } from '../../exceptions/entity-exception-options.interface.js';

/** Options of an `ActivityWriteException`. */
export interface ActivityWriteExceptionOptionsInterface extends EntityExceptionOptionsInterface {
  /**
   * The activity store's class name, kept in the context for logs. A
   * message names the store's key, never its class.
   */
  storeName?: string;
}
