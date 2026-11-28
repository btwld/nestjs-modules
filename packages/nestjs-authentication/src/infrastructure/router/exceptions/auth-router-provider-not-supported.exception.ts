import { HttpStatus } from '@nestjs/common';

import { type RuntimeExceptionOptions } from '@concepta/nestjs-core';

import { AuthRouterException } from './auth-router.exception.js';

const NOT_SUPPORTED = 'The Auth Router provider is not supported.';

/**
 * Refuses a provider with no registered guard. Either message may be sent,
 * so neither names the provider; it is kept in `context.provider`.
 */
export class AuthRouterProviderNotSupportedException extends AuthRouterException {
  constructor(provider: string, options?: RuntimeExceptionOptions) {
    super({
      message: NOT_SUPPORTED,
      safeMessage: NOT_SUPPORTED,
      httpStatus: HttpStatus.BAD_REQUEST,
      fault: 'client',
      ...options,
    });

    this.errorCode = 'AUTH_ROUTER_PROVIDER_NOT_SUPPORTED_ERROR';
    this.context.provider = provider;
  }
}
