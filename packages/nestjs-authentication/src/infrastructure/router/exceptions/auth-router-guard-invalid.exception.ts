import { type RuntimeExceptionOptions } from '@concepta/nestjs-core';

import { AuthRouterException } from './auth-router.exception.js';

const GUARD_INVALID =
  'An Auth Router provider guard is not configured correctly.';

/**
 * Refuses a registered provider whose guard has no `canActivate`. Either
 * message may be sent, so neither names the provider; it is kept in
 * `context.provider`.
 */
export class AuthRouterGuardInvalidException extends AuthRouterException {
  constructor(provider: string, options?: RuntimeExceptionOptions) {
    super({
      message: GUARD_INVALID,
      safeMessage: GUARD_INVALID,
      fault: 'usage',
      ...options,
    });

    this.errorCode = 'AUTH_ROUTER_GUARD_INVALID_ERROR';
    this.context.provider = provider;
  }
}
