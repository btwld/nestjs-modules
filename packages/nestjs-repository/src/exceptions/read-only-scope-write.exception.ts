import { RuntimeException } from '@concepta/nestjs-core';

import { type EntityExceptionOptionsInterface } from './entity-exception-options.interface.js';

/**
 * Exception thrown when a repository write is called inside a read-only
 * transaction scope (`runReadOnly()`, or `@Transactional({ readOnly: true })`).
 *
 * The write is refused before anything runs, whether or not a transaction
 * exists to roll back: with no transaction factory registered, nothing else
 * would keep it out of the database.
 */
export class ReadOnlyScopeWriteException extends RuntimeException {
  declare context: RuntimeException['context'] & {
    entityKey: string;
    entityName?: string;
    operation: string;
  };

  constructor(
    entityKey: string,
    operation: string,
    options: EntityExceptionOptionsInterface = {},
  ) {
    const { entityName, ...runtime } = options;
    super({
      message: 'Cannot %s %s inside a read-only transaction scope',
      messageParams: [operation, entityKey],
      fault: 'usage',
      ...runtime,
    });

    this.context = {
      ...this.context,
      entityKey,
      ...(entityName === undefined ? {} : { entityName }),
      operation,
    };
    this.errorCode = 'READ_ONLY_SCOPE_WRITE_ERROR';
  }
}
