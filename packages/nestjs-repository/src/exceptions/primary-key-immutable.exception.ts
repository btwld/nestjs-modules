import { HttpStatus } from '@nestjs/common';

import { RuntimeException } from '@concepta/nestjs-core';

import { type EntityExceptionOptionsInterface } from './entity-exception-options.interface.js';

/**
 * Exception thrown when `update` or `replace` is given data that would change
 * the primary key of the entity it was called on, or when a row scope
 * resolver changes the primary key an `upsert` or a delete names.
 *
 * Both take the row to write as their first argument; `data` supplies field
 * values, not a target. A primary key in `data` would otherwise decide the row
 * instead, so the write would land somewhere the caller never named while the
 * entity they passed was left untouched. Delete and create to move a record to
 * a new key.
 */
export class PrimaryKeyImmutableException extends RuntimeException {
  declare context: RuntimeException['context'] & {
    entityKey: string;
    entityName?: string;
    columns: string[];
  };

  constructor(
    entityKey: string,
    columns: string[],
    options: EntityExceptionOptionsInterface = {},
  ) {
    const { entityName, ...runtime } = options;
    super({
      message:
        'Cannot change the primary key of %s via update or replace ' +
        '(column(s): %s) — the entity argument names the row to write',
      messageParams: [entityKey, columns.join(', ')],
      httpStatus: HttpStatus.BAD_REQUEST,
      fault: 'client',
      ...runtime,
    });

    this.context = {
      ...this.context,
      entityKey,
      ...(entityName === undefined ? {} : { entityName }),
      columns,
    };
    this.errorCode = 'PRIMARY_KEY_IMMUTABLE_ERROR';
  }
}
