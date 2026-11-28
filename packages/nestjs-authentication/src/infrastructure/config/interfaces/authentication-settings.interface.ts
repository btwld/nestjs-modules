import { type GuardsPolicySettingsInterface } from '../../../domain/policies/guards.policy.js';
import { type JwtStrategyPolicySettingsInterface } from '../../../domain/policies/jwt-strategy.policy.js';
import { type JwtPolicySettingsInterface } from '../../../domain/policies/jwt.policy.js';
import { type LocalStrategyPolicySettingsInterface } from '../../../domain/policies/local-strategy.policy.js';
import { type RecoveryPolicySettingsInterface } from '../../../domain/policies/recovery.policy.js';
import { type RefreshStrategyPolicySettingsInterface } from '../../../domain/policies/refresh-strategy.policy.js';
import { type VerifyPolicySettingsInterface } from '../../../domain/policies/verify.policy.js';

export interface AuthenticationStrategiesSettingsInterface {
  jwt?: JwtStrategyPolicySettingsInterface;
  local?: LocalStrategyPolicySettingsInterface;
  refresh?: RefreshStrategyPolicySettingsInterface;
}

/**
 * A passcode feature's settings. Each `otp` field given replaces only that
 * default; the rest keep theirs.
 */
export interface AuthenticationMfaFeatureSettingsInterface {
  otp?: Partial<
    RecoveryPolicySettingsInterface['otp'] &
      VerifyPolicySettingsInterface['otp']
  >;
}

export interface AuthenticationMfaSettingsInterface {
  recovery?: AuthenticationMfaFeatureSettingsInterface;
  verify?: AuthenticationMfaFeatureSettingsInterface;
}

export interface AuthenticationSettingsInterface {
  /**
   * JWT token signing settings (access/refresh secrets, expiry, etc.)
   */
  jwt?: JwtPolicySettingsInterface;

  /**
   * Passport strategy settings (jwt, local, refresh).
   * Presence of a strategy key activates that strategy.
   */
  strategies?: AuthenticationStrategiesSettingsInterface;

  /**
   * Multi-factor authentication settings (recovery, verify).
   * Presence of a key activates that MFA feature.
   */
  mfa?: AuthenticationMfaSettingsInterface;

  /**
   * Guard enablement and disable callback settings.
   */
  guards?: GuardsPolicySettingsInterface;
}
