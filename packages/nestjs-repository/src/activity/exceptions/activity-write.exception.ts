import { RuntimeException } from '@concepta/nestjs-core';

import { type ActivityWriteExceptionOptionsInterface } from './activity-write-exception-options.interface.js';

/**
 * Exception thrown when a write's activity records could not be stored.
 *
 * The write itself reached the adapter first. Inside a transaction the caller
 * opened, this error rolls both back; without one, the write stays stored.
 * Carries the status and fault of a store refusal, such as its row scope's.
 */
export class ActivityWriteException extends RuntimeException {
  declare context: RuntimeException['context'] & {
    entityKey: string;
    entityName?: string;
    storeKey: string;
    storeName?: string;
  };

  constructor(
    entityKey: string,
    storeKey: string,
    options: ActivityWriteExceptionOptionsInterface = {},
  ) {
    const { entityName, storeName, ...runtime } = options;
    super({
      message: 'Cannot record a write to %s in activity store %s',
      messageParams: [entityKey, storeKey],
      fault: 'internal',
      ...runtime,
    });

    this.context = {
      ...this.context,
      entityKey,
      ...(entityName === undefined ? {} : { entityName }),
      storeKey,
      ...(storeName === undefined ? {} : { storeName }),
    };
    this.errorCode = 'ACTIVITY_WRITE_FAILED_ERROR';
  }
}
