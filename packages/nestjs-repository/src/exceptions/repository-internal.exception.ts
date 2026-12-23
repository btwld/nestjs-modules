import { RuntimeException } from '@concepta/nestjs-core';

import { type EntityExceptionOptionsInterface } from './entity-exception-options.interface.js';

/**
 * Exception thrown when the repository reaches a state it should not: a
 * filter holding a clause it does not recognize, or a transaction asked of
 * a key no factory is registered for.
 *
 * Internal: a filter sends the generic 500 message. Its context, for logs
 * only, holds the entity key when there is one, and the entity's class name
 * (`entityName`).
 */
export class RepositoryInternalException extends RuntimeException {
  declare context: RuntimeException['context'] & {
    entityKey?: string;
    entityName?: string;
  };

  constructor(
    entityKey?: string,
    options: EntityExceptionOptionsInterface = {},
  ) {
    const { entityName, ...runtime } = options;
    super({
      message: 'The repository reached a state it should not',
      fault: 'internal',
      ...runtime,
    });

    this.context = {
      ...this.context,
      ...(entityKey === undefined ? {} : { entityKey }),
      ...(entityName === undefined ? {} : { entityName }),
    };
    this.errorCode = 'REPOSITORY_INTERNAL_ERROR';
  }
}
