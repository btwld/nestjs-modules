import {
  type RuntimeException,
  type RuntimeExceptionOptions,
} from '@concepta/nestjs-core';

import { CrudException } from './crud.exception.js';

/**
 * A query or command failed with an error that is not an HTTP exception: a
 * 500. It names the entity by its key; its safe message, the one a response
 * sends, is generic. The error it wraps, kept for logs, is its
 * `originalError`.
 */
export class CrudQueryException extends CrudException {
  declare context: RuntimeException['context'] & {
    entityKey: string;
  };

  /**
   * @param entityKey - the entity key of the route that failed
   * @param options - exception options, `originalError` among them
   */
  constructor(entityKey: string, options?: RuntimeExceptionOptions) {
    super({
      message: "Error while trying to query the '%s' entity",
      messageParams: [entityKey],
      safeMessage: 'Internal Server Error',
      fault: 'internal',
      ...options,
    });

    this.context = {
      ...this.context,
      entityKey,
    };

    this.errorCode = 'CRUD_QUERY_ERROR';
  }
}
