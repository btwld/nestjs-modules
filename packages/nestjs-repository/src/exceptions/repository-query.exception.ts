import {
  RuntimeException,
  type RuntimeExceptionOptions,
} from '@concepta/nestjs-core';

/**
 * Exception thrown when a repository call failed for a reason that is not
 * the caller's, such as a driver error or a result the adapter should not
 * have returned. Its message is for logs; an exception filter that sends
 * `safeMessage` responds with a generic one instead. Its context is for logs
 * too: on `RepositoryDatabaseException`, `context.databaseMessage` holds the
 * database's own text as it came, so a filter must not send the context.
 */
export class RepositoryQueryException extends RuntimeException {
  declare context: RuntimeException['context'] & { entityName: string };

  constructor(entityName: string, options?: RuntimeExceptionOptions) {
    super({
      message: 'Error while trying to query the %s repository',
      messageParams: [entityName],
      safeMessage: 'The repository could not complete the request',
      fault: 'internal',
      ...options,
    });

    this.context = { ...this.context, entityName };
    this.errorCode = 'REPOSITORY_QUERY_ERROR';
  }
}
