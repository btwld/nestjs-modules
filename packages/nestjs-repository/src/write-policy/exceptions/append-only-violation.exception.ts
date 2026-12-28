import { HttpStatus } from '@nestjs/common';

import { RuntimeException } from '@concepta/nestjs-core';

import { type EntityExceptionOptionsInterface } from '../../exceptions/entity-exception-options.interface.js';

/**
 * Exception thrown when an operation would change a row on an entity declared
 * `append-only`.
 *
 * There is deliberately no escape hatch. An escape hatch is the failure mode
 * the declaration exists to prevent: the value of "this row never changes" is that a reader
 * can rely on it without auditing every call site. Data migration and
 * backfill run outside the repository layer, the same place writes through
 * the ORM's own repository do.
 *
 * To correct an append-only record, append a new one that references it.
 */
export class AppendOnlyViolationException extends RuntimeException {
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
      message:
        'Cannot %s %s: it is declared append-only, so a stored row can never ' +
        'change. Append a new record that references the original instead',
      messageParams: [operation, entityKey],
      httpStatus: HttpStatus.CONFLICT,
      fault: 'usage',
      ...runtime,
    });

    this.context = {
      ...this.context,
      entityKey,
      ...(entityName === undefined ? {} : { entityName }),
      operation,
    };
    this.errorCode = 'APPEND_ONLY_VIOLATION_ERROR';
  }
}
