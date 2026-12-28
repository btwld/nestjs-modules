import { HttpStatus } from '@nestjs/common';

import { RuntimeException } from '@concepta/nestjs-core';

import { type EntityExceptionOptionsInterface } from './entity-exception-options.interface.js';

/**
 * Exception thrown when an update/replace targets a stale version of an
 * entity — the row was modified by another request since it was read.
 */
export class OptimisticLockException extends RuntimeException {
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
        'Update conflict on %s: the record was modified by another request',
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
    this.errorCode = 'OPTIMISTIC_LOCK_CONFLICT_ERROR';
  }
}
