import { type Provider } from '@nestjs/common';

import { RecoveryPolicy } from '../../domain/policies/recovery.policy.js';
import {
  authenticationDefaultConfig,
  type AuthenticationModuleDefaultsInterface,
} from '../config/authentication-default.config.js';
import { type AuthenticationOptionsInterface } from '../config/interfaces/authentication-options.interface.js';

export function createRecoveryPolicyProvider(
  rawOptionsToken: symbol,
): Provider {
  return {
    provide: RecoveryPolicy,
    inject: [rawOptionsToken, authenticationDefaultConfig.KEY],
    useFactory: (
      options: AuthenticationOptionsInterface,
      defaults: AuthenticationModuleDefaultsInterface,
    ) => {
      const given = options.settings?.mfa?.recovery ?? {};
      // each passcode field given replaces only that default
      return new RecoveryPolicy({
        ...defaults.mfa.recovery,
        ...given,
        otp: { ...defaults.mfa.recovery.otp, ...given.otp },
      });
    },
  };
}
