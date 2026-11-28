import { HttpStatus } from '@nestjs/common';

import { type RuntimeExceptionOptions } from '@concepta/nestjs-core';

import { AuthRouterException } from './auth-router.exception.js';

const FAILED = 'Auth Router authentication failed.';

/**
 * A provider guard's unexpected failure. Either message may be sent, so
 * neither names the provider or holds the guard's own error; they are kept
 * in `context.provider` and `context.error`.
 */
export class AuthRouterAuthenticationFailedException extends AuthRouterException {
  constructor(
    provider: string,
    errorMessage: string,
    options?: RuntimeExceptionOptions,
  ) {
    super({
      message: FAILED,
      safeMessage: FAILED,
      httpStatus: HttpStatus.UNAUTHORIZED,
      fault: 'client',
      ...options,
    });

    this.errorCode = 'AUTH_ROUTER_AUTHENTICATION_FAILED_ERROR';
    this.context.provider = provider;
    this.context.error = errorMessage;
  }
}
