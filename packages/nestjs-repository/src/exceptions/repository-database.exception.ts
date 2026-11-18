import { type RuntimeExceptionOptions } from '@concepta/nestjs-core';

import { type RepositoryDatabaseErrorInterface } from '../repository/interfaces/repository-database-error.interface.js';

import { RepositoryQueryException } from './repository-query.exception.js';

/**
 * Exception thrown when the database raised an error during a repository
 * call, carrying what the adapter reported about it in its context: the
 * database, its own error code and its own message, for logs and diagnosis.
 * The database's message is kept out of this exception's message, and is
 * held as it came in `context.databaseMessage`. An exception filter that
 * sends `safeMessage`, and not the context, responds with only
 * `RepositoryQueryException`'s generic message.
 */
export class RepositoryDatabaseException extends RepositoryQueryException {
  declare context: RepositoryQueryException['context'] & {
    database: string;
    code?: string | number;
    databaseMessage: string;
  };

  constructor(
    entityName: string,
    error: RepositoryDatabaseErrorInterface,
    options?: RuntimeExceptionOptions,
  ) {
    super(entityName, {
      message: 'The %s database failed a query on the %s repository',
      messageParams: [error.database, entityName],
      ...options,
    });

    this.context = {
      ...this.context,
      database: error.database,
      code: error.code,
      databaseMessage: error.message,
    };
    this.errorCode = 'REPOSITORY_DATABASE_ERROR';
  }
}
