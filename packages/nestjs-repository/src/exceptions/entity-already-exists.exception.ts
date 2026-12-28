import { HttpStatus } from '@nestjs/common';

import { RuntimeException } from '@concepta/nestjs-core';

import { type EntityExceptionOptionsInterface } from './entity-exception-options.interface.js';

/**
 * Exception thrown when `create` or `createMany` is given a primary key that
 * already names a row, or a `createMany` names one primary key twice.
 *
 * A create naming a stored row is refused. Without this guard an adapter that
 * implements create as a save-by-primary-key would silently overwrite the row
 * that key names — and no permission check above the repository can see that
 * happen, because it looks like an insert on the way in. The check and the
 * write are atomic only as the caller's transaction makes them. Use `upsert`
 * for insert-or-update.
 */
export class EntityAlreadyExistsException extends RuntimeException {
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
        'Cannot create %s: a record with that primary key already exists — ' +
        'use upsert() to insert or update',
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
    this.errorCode = 'ENTITY_ALREADY_EXISTS_ERROR';
  }
}
