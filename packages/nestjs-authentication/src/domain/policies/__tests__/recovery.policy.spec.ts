import { covers } from '@tsyche/assurance-ledger/covers';

import {
  RecoveryPolicy,
  type RecoveryPolicySettingsInterface,
} from '../recovery.policy.js';

describe(RecoveryPolicy.name, () => {
  const defaultSettings: RecoveryPolicySettingsInterface = {
    otp: {
      category: 'auth-recovery',
      namespace: 'userOtp',
      type: 'uuid',
      expiresIn: '24h',
    },
  };

  it('should create with all OTP settings', () => {
    const policy = new RecoveryPolicy(defaultSettings);

    expect(policy.otpCategory).toBe('auth-recovery');
    expect(policy.otpNamespace).toBe('userOtp');
    expect(policy.otpType).toBe('uuid');
    expect(policy.otpExpiresIn).toBe('24h');
    expect(policy.otpDuplicateStrategy).toBeUndefined();
    expect(policy.otpRateSeconds).toBe(0);
    expect(policy.otpRateThreshold).toBe(0);
  });

  it(
    'should use provided OTP optional values',
    covers('AUTHN-FEAT-009', () => {
      const policy = new RecoveryPolicy({
        otp: {
          ...defaultSettings.otp,
          duplicateStrategy: 'DEACTIVATE',
          rateSeconds: 60,
          rateThreshold: 5,
        },
      });

      expect(policy.otpDuplicateStrategy).toBe('DEACTIVATE');
      expect(policy.otpRateSeconds).toBe(60);
      expect(policy.otpRateThreshold).toBe(5);
    }),
  );

  // Either value at 0 turns the limit off, so either warns.
  describe('an unlimited rate', () => {
    let emitWarning: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      emitWarning = vi
        .spyOn(process, 'emitWarning')
        .mockImplementation(() => undefined);
    });

    afterEach(() => {
      emitWarning.mockRestore();
    });

    it.for<{ rateSeconds: number; rateThreshold: number }>([
      { rateSeconds: 0, rateThreshold: 5 },
      { rateSeconds: 60, rateThreshold: 0 },
      { rateSeconds: 0, rateThreshold: 0 },
    ])(
      'warns with rateSeconds $rateSeconds and rateThreshold $rateThreshold',
      ({ rateSeconds, rateThreshold }, ctx) =>
        covers('AUTHN-INV-002', (_ctx: unknown) => {
          new RecoveryPolicy({
            otp: { ...defaultSettings.otp, rateSeconds, rateThreshold },
          });

          expect(emitWarning).toHaveBeenCalledWith(
            expect.stringContaining('OTP rate limiting is disabled'),
            expect.anything(),
          );
        })(ctx),
    );

    // An absent value turns the limit off too.
    it.for<{ name: string; left: 'rateSeconds' | 'rateThreshold' }>([
      { name: 'rateSeconds', left: 'rateSeconds' },
      { name: 'rateThreshold', left: 'rateThreshold' },
    ])('warns with $name absent', ({ left }, ctx) =>
      covers('AUTHN-INV-002', (_ctx: unknown) => {
        const otp = {
          ...defaultSettings.otp,
          rateSeconds: 60,
          rateThreshold: 5,
        };
        Reflect.deleteProperty(otp, left);
        new RecoveryPolicy({ otp });

        expect(emitWarning).toHaveBeenCalledWith(
          expect.stringContaining('OTP rate limiting is disabled'),
          expect.anything(),
        );
      })(ctx),
    );

    it(
      'does not warn when both are set',
      covers('AUTHN-INV-002', () => {
        new RecoveryPolicy({
          otp: { ...defaultSettings.otp, rateSeconds: 60, rateThreshold: 5 },
        });

        expect(emitWarning).not.toHaveBeenCalled();
      }),
    );
  });
});
