import { HttpStatus } from '@nestjs/common';

import {
  RuntimeException,
  type RuntimeExceptionOptions,
} from '@concepta/nestjs-core';

/**
 * Exception thrown when `resolveCorrectionChain` finds a correction it has
 * already followed: a record correcting itself, or records correcting each
 * other.
 *
 * Every record on a cycle is corrected by another, so none of them is in
 * effect. Returning the record reached so far would present a superseded
 * record as the one in effect.
 */
export class CorrectionChainCycleException extends RuntimeException {
  declare context: RuntimeException['context'] & {
    recordId: string;
    repeatedId: string;
  };

  constructor(
    recordId: string,
    repeatedId: string,
    options?: RuntimeExceptionOptions,
  ) {
    super({
      message:
        'The corrections of record "%s" form a cycle: record "%s" is ' +
        'corrected again',
      messageParams: [recordId, repeatedId],
      httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
      fault: 'internal',
      ...options,
    });

    this.context = { ...this.context, recordId, repeatedId };
    this.errorCode = 'CORRECTION_CHAIN_CYCLE_ERROR';
  }
}
