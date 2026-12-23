import { type RuntimeExceptionOptions } from '@concepta/nestjs-core';

import { AuthenticationException } from '../../domain/exceptions/authentication.exception.js';

/**
 * Refuses, at startup, sign-in strategies configured in more than one
 * registration of the module. Passport keeps one strategy per name for the
 * process, so a second registration's strategy would verify the first's
 * guards.
 */
export class AuthenticationStrategyRegistrationException extends AuthenticationException {
  constructor(
    options?: Omit<RuntimeExceptionOptions, 'message' | 'messageParams'>,
  ) {
    super({
      message:
        'Sign-in strategies are configured in more than one registration of the authentication module. Configure them in one.',
      fault: 'usage',
      ...options,
    });
    this.errorCode = 'AUTHENTICATION_STRATEGY_REGISTRATION_ERROR';
  }
}
