import { type RuntimeExceptionOptions } from '@concepta/nestjs-core';

import { LocalInvalidCredentialsException } from '../../infrastructure/strategies/local/exceptions/local-invalid-credentials.exception.js';

/**
 * A local sign-in refused for a username the user port did not find. It
 * sends the shared credentials code; the cause is its class, for logs only.
 */
export class LocalUsernameNotFoundException extends LocalInvalidCredentialsException {
  constructor(userName: string, options?: RuntimeExceptionOptions) {
    super(options);

    this.context.username = userName;
  }
}
