import {
  RuntimeException,
  type RuntimeExceptionOptions,
} from '@concepta/nestjs-core';

/**
 * Exception thrown when a `run()` call joins an existing transaction scope
 * with a `readOnly` option that conflicts with the scope it's joining.
 *
 * `readOnly` is decided once, by whichever `run()` created the scope —
 * every later participant just joins it. Silently ignoring a conflicting
 * `readOnly` would either refuse the writes of a caller that expected them
 * to persist, or let writes run in a scope a `runReadOnly()` call opened,
 * in each case without any error to explain why. Inside a read-only scope a
 * repository write throws `ReadOnlyScopeWriteException`.
 */
export class TransactionReadOnlyConflictException extends RuntimeException {
  constructor(options?: RuntimeExceptionOptions) {
    super({
      message:
        'run() was called with a readOnly option that conflicts with the transaction scope it joined',
      fault: 'usage',
      ...options,
    });

    this.errorCode = 'TRANSACTION_READ_ONLY_CONFLICT_ERROR';
  }
}
