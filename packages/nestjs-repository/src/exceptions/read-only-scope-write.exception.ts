import {
  RuntimeException,
  type RuntimeExceptionOptions,
} from '@concepta/nestjs-core';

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
    entityName: string;
    operation: string;
  };

  constructor(
    entityName: string,
    operation: string,
    options?: RuntimeExceptionOptions,
  ) {
    super({
      message: 'Cannot %s %s inside a read-only transaction scope',
      messageParams: [operation, entityName],
      fault: 'usage',
      ...options,
    });

    this.context = { ...this.context, entityName, operation };
    this.errorCode = 'READ_ONLY_SCOPE_WRITE_ERROR';
  }
}
