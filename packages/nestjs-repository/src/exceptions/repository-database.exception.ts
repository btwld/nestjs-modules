import { type RepositoryDatabaseErrorInterface } from '../repository/interfaces/repository-database-error.interface.js';

import { type RepositoryQueryExceptionOptionsInterface } from './repository-query-exception-options.interface.js';
import { RepositoryQueryException } from './repository-query.exception.js';

/**
 * Exception thrown when the database raised an error during a repository
 * call.
 *
 * Its message is `RepositoryQueryException`'s, naming the entity key only:
 * which database failed, its own error code and its own message are kept in
 * the context (`database`, `code`, `databaseMessage`), for logs and
 * diagnosis, and must never be sent.
 */
export class RepositoryDatabaseException extends RepositoryQueryException {
  declare context: RepositoryQueryException['context'] & {
    database: string;
    code?: string | number;
    databaseMessage: string;
  };

  constructor(
    entityKey: string,
    error: RepositoryDatabaseErrorInterface,
    options?: RepositoryQueryExceptionOptionsInterface,
  ) {
    super(entityKey, options);

    this.context = {
      ...this.context,
      database: error.database,
      code: error.code,
      databaseMessage: error.message,
    };
    this.errorCode = 'REPOSITORY_DATABASE_ERROR';
  }
}
