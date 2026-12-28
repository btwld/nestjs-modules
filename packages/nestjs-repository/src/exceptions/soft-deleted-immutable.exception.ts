import { HttpStatus } from '@nestjs/common';

import { RuntimeException } from '@concepta/nestjs-core';

import { type EntityExceptionOptionsInterface } from './entity-exception-options.interface.js';

/**
 * Exception thrown when an update, replace, or upsert targets a row that is
 * currently soft-deleted — soft-deleted rows are immutable everywhere except
 * through `restore()`.
 */
export class SoftDeletedImmutableException extends RuntimeException {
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
      message:
        'Cannot mutate %s: the record is soft-deleted — restore it first',
      messageParams: [entityKey],
      httpStatus: HttpStatus.CONFLICT,
      fault: 'client',
      ...runtime,
    });

    this.context = {
      ...this.context,
      entityKey,
      ...(entityName === undefined ? {} : { entityName }),
    };
    this.errorCode = 'SOFT_DELETED_IMMUTABLE_ERROR';
  }
}
