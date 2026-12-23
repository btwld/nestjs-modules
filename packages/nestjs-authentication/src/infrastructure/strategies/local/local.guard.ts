import { Injectable } from '@nestjs/common';

import { AuthGuard } from '../../auth.guard.js';

import { LOCAL_STRATEGY_NAME } from './local.constants.js';

/** The base `LocalGuard` extends: an `AuthGuard` for the local strategy. */
export const LocalGuardBase = AuthGuard(LOCAL_STRATEGY_NAME, {
  canDisable: false,
});

@Injectable()
export class LocalGuard extends LocalGuardBase {}
