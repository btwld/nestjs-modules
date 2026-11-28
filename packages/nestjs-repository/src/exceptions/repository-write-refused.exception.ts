import { RuntimeException } from '@concepta/nestjs-core';

import { type EntityExceptionOptionsInterface } from './entity-exception-options.interface.js';

/**
 * Exception thrown when the repository refuses a write it cannot carry out
 * as given: the row passed lacks a column the write needs (its primary key,
 * delete date or version), the entity lacks one (a soft-delete or version
 * column), hooks changed how many rows the write names, or a key is
 * incomplete or unusable.
 *
 * Its message names the operation and the entity key. Its context, for
 * logs only, holds the entity key and the entity's class name
 * (`entityName`).
 */
export class RepositoryWriteRefusedException extends RuntimeException {
  declare context: RuntimeException['context'] & {
    entityKey: string;
    entityName?: string;
  };

  constructor(
    entityKey: string,
    options: EntityExceptionOptionsInterface = {},
  ) {
    const { entityName, ...runtime } = options;
    super({
      message: 'Cannot write %s',
      messageParams: [entityKey],
      fault: 'usage',
      ...runtime,
    });

    this.context = {
      ...this.context,
      entityKey,
      ...(entityName === undefined ? {} : { entityName }),
    };
    this.errorCode = 'REPOSITORY_WRITE_REFUSED_ERROR';
  }
}
