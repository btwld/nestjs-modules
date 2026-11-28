import { type RuntimeExceptionOptions } from '@concepta/nestjs-core';

import { LocalInvalidCredentialsException } from '../../infrastructure/strategies/local/exceptions/local-invalid-credentials.exception.js';

/**
 * A local sign-in refused because the user is not active. It sends the shared
 * credentials code; the cause is its class, for logs only.
 */
export class LocalUserInactiveException extends LocalInvalidCredentialsException {
  constructor(userName: string, options?: RuntimeExceptionOptions) {
    super(options);

    this.context.username = userName;
  }
}
