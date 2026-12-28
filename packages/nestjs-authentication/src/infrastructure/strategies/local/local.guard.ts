import { Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { GuardsPolicy } from '../../../domain/policies/guards.policy.js';
import { AuthGuard } from '../../auth.guard.js';

import { LocalUnauthorizedException } from './exceptions/local-unauthorized.exception.js';
import { LOCAL_STRATEGY_NAME } from './local.constants.js';

/** The base `LocalGuard` extends: an `AuthGuard` for the local strategy. */
export const LocalGuardBase = AuthGuard(LOCAL_STRATEGY_NAME, {
  canDisable: false,
});

@Injectable()
export class LocalGuard extends LocalGuardBase {
  constructor(guardsPolicy: GuardsPolicy, reflector: Reflector) {
    super(guardsPolicy, reflector);
  }

  /**
   * The user the strategy signed in. A refusal the strategy throws is sent
   * as it is; a sign-in that fails without one, such as a body missing its
   * username or password, which is refused before the strategy runs, is a
   * `LocalUnauthorizedException` (401).
   */
  handleRequest<T>(err: Error | undefined, user: T, info?: unknown) {
    if (err) {
      throw err;
    }
    if (!user) {
      throw new LocalUnauthorizedException({
        fault: 'client',
        originalError: info,
      });
    }
    return user;
  }
}
