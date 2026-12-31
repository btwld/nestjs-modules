import { type RepositoryDatabaseErrorInterface } from '../repository/interfaces/repository-database-error.interface.js';

import { RepositoryDatabaseException } from './repository-database.exception.js';
import { type RepositoryQueryExceptionOptionsInterface } from './repository-query-exception-options.interface.js';

/**
 * Exception thrown when the database refused to commit a run's
 * transaction, for example over a reference it checks at commit. None of
 * the run's writes were kept.
 *
 * Its message says only that the commit was refused: which database
 * refused it and why are in the context (`database`, `code`,
 * `databaseMessage`), as for any `RepositoryDatabaseException`, for logs
 * only.
 */
export class TransactionCommitException extends RepositoryDatabaseException {
  constructor(
    error: RepositoryDatabaseErrorInterface,
    options?: RepositoryQueryExceptionOptionsInterface,
  ) {
    super('', error, {
      message: 'The database refused to commit the transaction',
      messageParams: [],
      ...options,
    });

    this.errorCode = 'TRANSACTION_COMMIT_REFUSED_ERROR';
  }
}
