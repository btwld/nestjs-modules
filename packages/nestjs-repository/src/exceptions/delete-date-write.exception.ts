import { HttpStatus } from '@nestjs/common';

import { RuntimeException } from '@concepta/nestjs-core';

import { type EntityExceptionOptionsInterface } from './entity-exception-options.interface.js';

/**
 * Exception thrown when the data of a write other than `softDelete` sets the
 * delete date to a value.
 *
 * Soft delete is its own action: setting the delete date through `create`,
 * `update`, `replace` or `upsert` would soft delete the row without its
 * cascade, its row-scope operation or its activity record. `null` is a value
 * those writes may still send; `restore` is how a soft-deleted row is brought
 * back.
 */
export class DeleteDateWriteException extends RuntimeException {
  declare context: RuntimeException['context'] & {
    entityKey: string;
    entityName?: string;
    column: string;
  };

  constructor(
    entityKey: string,
    column: string,
    options: EntityExceptionOptionsInterface = {},
  ) {
    const { entityName, ...runtime } = options;
    super({
      message: 'Cannot write %s.%s — soft delete the row with softDelete()',
      messageParams: [entityKey, column],
      httpStatus: HttpStatus.BAD_REQUEST,
      fault: 'client',
      ...runtime,
    });

    this.context = {
      ...this.context,
      entityKey,
      ...(entityName === undefined ? {} : { entityName }),
      column,
    };
    this.errorCode = 'DELETE_DATE_WRITE_REFUSED_ERROR';
  }
}
