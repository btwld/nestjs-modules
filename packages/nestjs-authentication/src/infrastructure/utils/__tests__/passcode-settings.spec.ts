import { covers } from '@tsyche/assurance-ledger/covers';

import { CqrsModule } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';

import { mockPasswordPortSettings } from '../../../__tests__/fixtures/ports/mock-password-port.provider.js';
import { mockUserPortSettings } from '../../../__tests__/fixtures/ports/mock-user-port.provider.js';
import {
  stubOtpPortSettings,
  stubRecoveryNotificationPortSettings,
  stubVerifyNotificationPortSettings,
} from '../../../__tests__/fixtures/ports/stub-unused-ports.fixture.js';
import { AuthenticationModule } from '../../../authentication.module.js';
import { RecoveryPolicy } from '../../../domain/policies/recovery.policy.js';
import { VerifyPolicy } from '../../../domain/policies/verify.policy.js';
import { type AuthenticationMfaSettingsInterface } from '../../config/interfaces/authentication-settings.interface.js';

// Each passcode field the app gives replaces only that default.
describe('passcode settings', () => {
  const policiesFor = async (mfa: AuthenticationMfaSettingsInterface) => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        CqrsModule,
        AuthenticationModule.forRoot({
          appGuard: false,
          settings: {
            jwt: {
              access: {
                secret: 'a'.repeat(32),
                signOptions: { expiresIn: '1h' },
              },
              refresh: {
                secret: 'b'.repeat(32),
                signOptions: { expiresIn: '7d' },
              },
            },
            mfa,
          },
          ports: {
            user: mockUserPortSettings,
            password: mockPasswordPortSettings,
            otp: stubOtpPortSettings,
            recoveryNotification: stubRecoveryNotificationPortSettings,
            verifyNotification: stubVerifyNotificationPortSettings,
          },
        }),
      ],
    }).compile();
    return {
      recovery: moduleRef.get(RecoveryPolicy),
      verify: moduleRef.get(VerifyPolicy),
    };
  };

  it(
    'keeps every default the app does not give',
    covers('AUTHN-INV-022', async () => {
      const { recovery, verify } = await policiesFor({
        recovery: { otp: { expiresIn: '15m' } },
        verify: { otp: { rateSeconds: 30 } },
      });

      expect({
        category: recovery.otpCategory,
        namespace: recovery.otpNamespace,
        type: recovery.otpType,
        expiresIn: recovery.otpExpiresIn,
        duplicateStrategy: recovery.otpDuplicateStrategy,
        rateSeconds: recovery.otpRateSeconds,
        rateThreshold: recovery.otpRateThreshold,
      }).toEqual({
        category: 'auth-recovery',
        namespace: 'userOtp',
        type: 'uuid',
        expiresIn: '15m',
        duplicateStrategy: 'DEACTIVATE',
        rateSeconds: 60,
        rateThreshold: 5,
      });
      expect({
        expiresIn: verify.otpExpiresIn,
        rateSeconds: verify.otpRateSeconds,
        rateThreshold: verify.otpRateThreshold,
      }).toEqual({ expiresIn: '24h', rateSeconds: 30, rateThreshold: 5 });
    }),
  );

  it(
    'keeps the rate limit when the app gives a whole passcode object without it',
    covers('AUTHN-INV-022', async () => {
      const { recovery } = await policiesFor({
        recovery: {
          otp: {
            category: 'app-recovery',
            namespace: 'appOtp',
            type: 'uuid',
            expiresIn: '1h',
          },
        },
      });

      expect([recovery.otpRateSeconds, recovery.otpRateThreshold]).toEqual([
        60, 5,
      ]);
    }),
  );
});
