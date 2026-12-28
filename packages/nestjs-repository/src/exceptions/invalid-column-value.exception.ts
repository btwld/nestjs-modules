import { HttpStatus } from '@nestjs/common';

import { RuntimeException } from '@concepta/nestjs-core';

import { type EntityExceptionOptionsInterface } from './entity-exception-options.interface.js';

/**
 * Exception thrown when a write payload gives a column a value an adapter
 * could act on rather than store: a function, which it may run as raw SQL, or
 * an object in a key column, which it may read as the related row.
 */
export class InvalidColumnValueException extends RuntimeException {
  declare context: RuntimeException['context'] & {
    entityKey: string;
    entityName?: string;
    properties: string[];
  };

  constructor(
    entityKey: string,
    properties: string[],
    options: EntityExceptionOptionsInterface = {},
  ) {
    const { entityName, ...runtime } = options;
    super({
      message:
        'Cannot write %s: %s must be a plain value — never a function, and ' +
        'for a key column never an object',
      messageParams: [entityKey, properties.join(', ')],
      httpStatus: HttpStatus.BAD_REQUEST,
      fault: 'client',
      ...runtime,
    });

    this.context = {
      ...this.context,
      entityKey,
      ...(entityName === undefined ? {} : { entityName }),
      properties,
    };
    this.errorCode = 'INVALID_COLUMN_VALUE_ERROR';
  }
}
