import { type RuntimeExceptionOptions } from '@concepta/nestjs-core';

/** Options of an exception about one entity's rows. */
export interface EntityExceptionOptionsInterface extends RuntimeExceptionOptions {
  /**
   * The entity's class name, kept in the context for logs. A message names
   * the entity key, never the class.
   */
  entityName?: string;
}
