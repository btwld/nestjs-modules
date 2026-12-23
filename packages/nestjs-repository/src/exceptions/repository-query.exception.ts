import { RuntimeException } from '@concepta/nestjs-core';

import { type RepositoryQueryExceptionOptionsInterface } from './repository-query-exception-options.interface.js';

/**
 * Exception thrown when a repository call failed for a reason that is not
 * the caller's, such as a driver error or a result the adapter should not
 * have returned; or when the repository refuses a query the caller gave,
 * such as an unknown relation, an unjoined filter or a bad sort, or a
 * query built wrongly before it names any repository.
 *
 * Its message names the entity key, when there is one, and holds no
 * internal detail, so it is safe to send; a failure's exception filter that
 * sends `safeMessage` responds with a generic one. Its context is for logs
 * only and must never be sent: it holds the entity's class name
 * (`entityName`), the properties a result held that nothing asked for
 * (`properties`), the error it wraps (`originalError`) and, on
 * `RepositoryDatabaseException`, the database's own text
 * (`databaseMessage`).
 */
export class RepositoryQueryException extends RuntimeException {
  declare context: RuntimeException['context'] & {
    entityKey?: string;
    entityName?: string;
    properties?: readonly string[];
  };

  constructor(
    entityKey?: string,
    options: RepositoryQueryExceptionOptionsInterface = {},
  ) {
    const { entityName, properties, ...runtime } = options;
    super({
      ...(entityKey === undefined
        ? { message: 'Error while trying to build a repository query' }
        : {
            message: 'Error while trying to query the %s repository',
            messageParams: [entityKey],
          }),
      safeMessage: 'The repository could not complete the request',
      fault: 'internal',
      ...runtime,
    });

    this.context = {
      ...this.context,
      ...(entityKey === undefined ? {} : { entityKey }),
      ...(entityName === undefined ? {} : { entityName }),
      ...(properties === undefined ? {} : { properties: [...properties] }),
    };
    this.errorCode = 'REPOSITORY_QUERY_ERROR';
  }
}
