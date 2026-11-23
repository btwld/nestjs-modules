import { type RuntimeExceptionOptions } from '@concepta/nestjs-core';

/** Options of a `RepositoryQueryException`. */
export interface RepositoryQueryExceptionOptionsInterface extends RuntimeExceptionOptions {
  /**
   * The entity's class name, kept in the context for logs. A message names
   * the entity key, never the class.
   */
  entityName?: string;
  /**
   * The properties a result held that nothing asked for, kept in the
   * context for logs. A message never names them.
   */
  properties?: readonly string[];
}
