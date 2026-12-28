import { HttpStatus } from '@nestjs/common';

import { RuntimeException } from '@concepta/nestjs-core';

import { type EntityExceptionOptionsInterface } from './entity-exception-options.interface.js';

/**
 * Exception thrown when a cascade relation in a write payload holds something
 * other than the related rows: a list of objects for a to-many relation, an
 * object or `null` for a to-one.
 */
export class CascadeWriteException extends RuntimeException {
  declare context: RuntimeException['context'] & {
    entityKey: string;
    entityName?: string;
    relation: string;
  };

  constructor(
    entityKey: string,
    relation: string,
    expected: string,
    options: EntityExceptionOptionsInterface = {},
  ) {
    const { entityName, ...runtime } = options;
    super({
      message: 'Cannot write %s.%s — expected %s',
      messageParams: [entityKey, relation, expected],
      httpStatus: HttpStatus.BAD_REQUEST,
      fault: 'client',
      ...runtime,
    });

    this.context = {
      ...this.context,
      entityKey,
      ...(entityName === undefined ? {} : { entityName }),
      relation,
    };
    this.errorCode = 'CASCADE_WRITE_REFUSED_ERROR';
  }
}
