import { HttpStatus } from '@nestjs/common';

import { RuntimeException } from '@concepta/nestjs-core';

import { type EntityExceptionOptionsInterface } from './entity-exception-options.interface.js';

/**
 * Exception thrown when a write payload, or a read's select, within, filter
 * or sort, names a property that is not one of the entity's own columns.
 *
 * Only the entity's own columns reach the adapter, so nothing an adapter
 * might make of another property can write or read past the repository's
 * checks.
 */
export class UnknownColumnException extends RuntimeException {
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
        'Cannot write %s — not a property of this entity: %s. Send only ' +
        'its own column properties, and relations by their property name',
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
    this.errorCode = 'UNKNOWN_COLUMN_ERROR';
  }
}
