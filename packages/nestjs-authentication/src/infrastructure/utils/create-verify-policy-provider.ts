import { type Provider } from '@nestjs/common';

import { VerifyPolicy } from '../../domain/policies/verify.policy.js';
import {
  authenticationDefaultConfig,
  type AuthenticationModuleDefaultsInterface,
} from '../config/authentication-default.config.js';
import { type AuthenticationOptionsInterface } from '../config/interfaces/authentication-options.interface.js';

export function createVerifyPolicyProvider(rawOptionsToken: symbol): Provider {
  return {
    provide: VerifyPolicy,
    inject: [rawOptionsToken, authenticationDefaultConfig.KEY],
    useFactory: (
      options: AuthenticationOptionsInterface,
      defaults: AuthenticationModuleDefaultsInterface,
    ) => {
      const given = options.settings?.mfa?.verify ?? {};
      // each passcode field given replaces only that default
      return new VerifyPolicy({
        ...defaults.mfa.verify,
        ...given,
        otp: { ...defaults.mfa.verify.otp, ...given.otp },
      });
    },
  };
}
