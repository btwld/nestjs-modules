import { HttpStatus } from '@nestjs/common';

import { RuntimeException } from '@concepta/nestjs-core';

import { type EntityExceptionOptionsInterface } from './entity-exception-options.interface.js';

/**
 * Exception thrown when a write names a row that is no longer stored, such as
 * an `update` of a row another caller deleted after it was read.
 *
 * Thrown by a repository adapter, which is the one to find the row missing.
 */
export class EntityNotFoundException extends RuntimeException {
  declare context: RuntimeException['context'] & {
    entityKey: string;
    entityName?: string;
    operation: string;
  };

  constructor(
    entityKey: string,
    operation: string,
    options: EntityExceptionOptionsInterface = {},
  ) {
    const { entityName, ...runtime } = options;
    super({
      message: 'Cannot %s %s: the record no longer exists',
      messageParams: [operation, entityKey],
      httpStatus: HttpStatus.NOT_FOUND,
      fault: 'client',
      ...runtime,
    });

    this.context = {
      ...this.context,
      entityKey,
      ...(entityName === undefined ? {} : { entityName }),
      operation,
    };
    this.errorCode = 'ENTITY_NOT_FOUND_ERROR';
  }
}
