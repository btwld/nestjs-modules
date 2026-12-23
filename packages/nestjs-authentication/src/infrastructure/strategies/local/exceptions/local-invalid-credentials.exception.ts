import { type RuntimeExceptionOptions } from '@concepta/nestjs-core';

import { LocalUnauthorizedException } from './local-unauthorized.exception.js';

const MESSAGE =
  'The provided username or password is incorrect. Please try again.';

/**
 * A local sign-in refused for its credentials. Its message and safe message
 * are the same and name neither the cause nor the username, since either may
 * be sent; a subclass keeps the username in the context.
 */
export class LocalInvalidCredentialsException extends LocalUnauthorizedException {
  constructor(options?: Omit<RuntimeExceptionOptions, 'httpStatus'>) {
    super({
      message: MESSAGE,
      safeMessage: MESSAGE,
      fault: 'client',
      ...options,
    });

    this.errorCode = 'AUTH_LOCAL_INVALID_CREDENTIALS_ERROR';
  }
}
