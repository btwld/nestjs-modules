/**
 * `@concepta/nestjs-authentication/manifest`
 *
 * The authentication module's manifest: its security invariants, behavioural
 * invariants, feature commitments and registered overrides, each linked to
 * the tests that cover it, plus the options an app declares and the code an
 * app supplies. Read by tooling; checked against the code, the decision
 * records and the test results.
 */
import { defineManifest } from '@concepta/nestjs-core/manifest-tools';

const LOCAL_SERVICE = {
  file: 'src/application/services/local/local.service.ts',
  symbol: 'LocalService#validateUser',
};
const LOCAL_STRATEGY = {
  file: 'src/infrastructure/strategies/local/local.strategy.ts',
  symbol: 'LocalStrategy#validate',
};
const LOCAL_GUARD = {
  file: 'src/infrastructure/strategies/local/local.guard.ts',
  symbol: 'LocalGuard',
};
const VALIDATE_TOKEN = {
  file: 'src/application/queries/handlers/validate-token.handler.ts',
  symbol: 'ValidateTokenHandler#execute',
};
const VALIDATE_ACCESS = {
  file: 'src/application/queries/handlers/validate-and-verify-access-token.handler.ts',
  symbol: 'ValidateAndVerifyAccessTokenHandler#execute',
};
const VALIDATE_REFRESH = {
  file: 'src/application/queries/handlers/validate-and-verify-refresh-token.handler.ts',
  symbol: 'ValidateAndVerifyRefreshTokenHandler#execute',
};
const ISSUE_RESPONSE = {
  file: 'src/application/commands/handlers/issue-authenticated-response.handler.ts',
  symbol: 'IssueAuthenticatedResponseHandler#execute',
};
const JWT_POLICY = {
  file: 'src/domain/policies/jwt.policy.ts',
  symbol: 'JwtPolicy',
};
const JWT_SERVICE = {
  file: 'src/infrastructure/jwt/jwt.service.ts',
  symbol: 'JwtService',
};
const JWT_STRATEGY = {
  file: 'src/infrastructure/strategies/jwt/jwt.strategy.ts',
  symbol: 'JwtStrategy#validate',
};
const JWT_GUARD = {
  file: 'src/infrastructure/strategies/jwt/jwt.guard.ts',
  symbol: 'JwtGuard',
};
const REFRESH_STRATEGY = {
  file: 'src/infrastructure/strategies/refresh/refresh.strategy.ts',
  symbol: 'RefreshStrategy#validate',
};
const REFRESH_GUARD = {
  file: 'src/infrastructure/strategies/refresh/refresh.guard.ts',
  symbol: 'RefreshGuard',
};
const RECOVERY = 'src/application/services/recovery/recovery.service.ts';
const VERIFY = 'src/application/services/verify/verify.service.ts';
const AUTH_GUARD = {
  file: 'src/infrastructure/auth.guard.ts',
  symbol: 'AuthGuard',
};
const AUTH_PUBLIC = {
  file: 'src/infrastructure/decorators/auth-public.decorator.ts',
  symbol: 'AuthPublic',
};
const ROUTER = {
  file: 'src/infrastructure/router/auth-router.guard.ts',
  symbol: 'AuthRouterGuard',
};
const AUDIT = {
  file: 'src/infrastructure/route-audit/require-auth-route-audit.rule.ts',
  symbol: 'RequireAuthRouteAuditRule#audit',
};
const UTILS = 'src/infrastructure/utils';

export const manifest = defineManifest({
  schemaVersion: 1,
  module: 'AUTHN',
  package: '@concepta/nestjs-authentication',
  baseline: 'b504a43455facfe7e3871df7babd21d39ee3069e',
  asvsVersion: '5.0.0',
  entries: [
    // Local sign-in
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-001',
      status: 'candidate',
      title: 'The login body is checked before any lookup',
      statement:
        'A local sign-in body is checked against loginSchema, keyed by the ' +
        'configured username and password fields, before any user is looked ' +
        'up; a body that fails it is refused with a 400 and ' +
        'AUTH_LOCAL_INVALID_LOGIN_DATA_ERROR.',
      evidence: { code: [LOCAL_STRATEGY] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-002',
      status: 'candidate',
      title: 'A missing credential is refused before validation',
      statement:
        'A local sign-in missing its username or password, or with either ' +
        'empty, is refused with a 401 before the strategy validates it.',
      evidence: { code: [LOCAL_GUARD, LOCAL_STRATEGY] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-003',
      status: 'candidate',
      title: 'An unknown username is refused',
      statement:
        'A local sign-in naming a username the user port does not find is ' +
        'refused with a 401 and the shared credentials message, before any ' +
        'password is checked.',
      evidence: { code: [LOCAL_SERVICE, LOCAL_STRATEGY] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-004',
      status: 'candidate',
      title: 'An inactive user is refused',
      statement:
        'A local sign-in for a user whose active is not true is refused ' +
        'with a 401, without the password port being asked.',
      evidence: { code: [LOCAL_SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-005',
      status: 'candidate',
      title: 'A wrong password is refused',
      statement:
        'A local sign-in whose password the password port does not validate ' +
        'is refused with a 401 and the shared credentials message.',
      evidence: { code: [LOCAL_SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-006',
      status: 'candidate',
      title: 'A sign-in signs in the user found',
      statement:
        'A successful local sign-in signs in exactly the user the user port ' +
        'returned for the submitted username.',
      evidence: { code: [LOCAL_SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-007',
      status: 'candidate',
      title: 'A sign-in error that is not a refusal is a 500',
      statement:
        'An error from validating local credentials that is not a ' +
        'credentials refusal fails the sign-in with LocalException, a 500 ' +
        'whose wire message is generic.',
      evidence: { code: [LOCAL_STRATEGY] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-008',
      status: 'candidate',
      title: 'A sign-in that finds no user is refused',
      statement:
        'When validating local credentials returns no user, the sign-in is ' +
        'refused with LocalInvalidCredentialsException, a 401.',
      evidence: { code: [LOCAL_STRATEGY] },
    },
    // Tokens
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-009',
      status: 'candidate',
      title: 'Token validation needs a user port',
      statement:
        'Without a user port, the token validation queries refuse with ' +
        'AuthenticationUserPortRequiredException before verifying anything.',
      evidence: { code: [VALIDATE_TOKEN, VALIDATE_ACCESS, VALIDATE_REFRESH] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-010',
      status: 'candidate',
      title: 'Each token type is verified by its own method',
      statement:
        'ValidateAndVerifyAccessTokenQuery verifies through the JWT port’s ' +
        'access verification and the refresh query through its refresh ' +
        'verification; a failed verification fails the query.',
      evidence: { code: [VALIDATE_ACCESS, VALIDATE_REFRESH] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-011',
      status: 'candidate',
      title: 'An access token needs an active user',
      statement:
        'A verified access token whose subject the user port does not find, ' +
        'or whose user’s active is not true, is refused with ' +
        'AuthenticationAccessTokenException, a 401.',
      evidence: { code: [VALIDATE_ACCESS] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-012',
      status: 'candidate',
      title: 'A refresh token needs an active user',
      statement:
        'A verified refresh token whose subject the user port does not find, ' +
        'or whose user’s active is not true, is refused with ' +
        'AuthenticationRefreshTokenException, a 401.',
      evidence: { code: [VALIDATE_REFRESH] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-013',
      status: 'candidate',
      title: 'Token validation answers false for a bad payload',
      statement:
        'ValidateTokenQuery answers false, without throwing, for a payload ' +
        'whose sub is not a string, whose user is not found, or whose ' +
        'user’s active is not true.',
      evidence: { code: [VALIDATE_TOKEN] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-014',
      status: 'candidate',
      title: 'What an issued token holds',
      statement:
        'An issued token holds the subject given, a fresh random id, the ' +
        'issue time and an expiry from the JWT policy, and is signed with ' +
        'the access or the refresh key by its type.',
      evidence: { code: [ISSUE_RESPONSE, JWT_SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-015',
      status: 'candidate',
      title: 'Token expiry is computed one way',
      statement:
        'A token’s expiry is its expiresIn after issue: a number is seconds, ' +
        'a string is a duration; without one, an access token lasts an hour ' +
        'and a refresh token a day.',
      evidence: { code: [JWT_POLICY] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-016',
      status: 'candidate',
      title: 'An access token is verified with the access key only',
      statement:
        'An access token is verified only with the access key settings; a ' +
        'token signed with any other key is refused, the refresh key ' +
        'included when the two keys differ.',
      evidence: { code: [JWT_SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-017',
      status: 'candidate',
      title: 'A refresh token is verified with the refresh key only',
      statement:
        'A refresh token is verified only with the refresh key settings.',
      evidence: { code: [JWT_SERVICE, REFRESH_STRATEGY] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-018',
      status: 'candidate',
      title: 'An expired token is refused',
      statement: 'A token past its expiry is refused.',
      evidence: { code: [JWT_SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-019',
      status: 'candidate',
      title: 'A bearer token signs in only an active user',
      statement:
        'The JWT strategy looks the token’s subject up through the user port ' +
        'with the call’s context, and refuses unless the user is found and ' +
        'active is true, so turning a user off takes effect on their next ' +
        'call.',
      evidence: { code: [JWT_STRATEGY] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-020',
      status: 'candidate',
      title: 'A failing lookup is a 401 on a guarded route',
      statement:
        'On a route the JWT guard protects, a user lookup that fails is ' +
        'refused with a 401, not a 500.',
      evidence: { code: [JWT_STRATEGY, JWT_GUARD] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-021',
      status: 'candidate',
      title: 'Every JWT refusal looks the same',
      statement:
        'Every refusal by the JWT guard, whatever its cause, is ' +
        'JwtUnauthorizedException: a 401 with AUTH_JWT_UNAUTHORIZED_ERROR ' +
        'and one message.',
      evidence: { code: [JWT_GUARD, JWT_STRATEGY] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-022',
      status: 'candidate',
      title: 'Every refresh refusal looks the same',
      statement:
        'Every refusal by the refresh guard, whatever its cause, is ' +
        'RefreshUnauthorizedException: a 401 with ' +
        'AUTH_REFRESH_NOT_AUTHORIZED_ERROR and one message.',
      evidence: { code: [REFRESH_GUARD] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-023',
      status: 'candidate',
      title: 'A refresh signs in only an active user',
      statement:
        'The refresh strategy refuses a token whose user is not found or ' +
        'whose active is not true.',
      evidence: { code: [REFRESH_STRATEGY] },
    },
    // Recovery and verification
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-024',
      status: 'candidate',
      title: 'An unknown email gets nothing',
      statement:
        'A login recovery, password recovery or verification request for an ' +
        'email no user has sends nothing and creates no passcode.',
      evidence: {
        code: [
          { file: RECOVERY, symbol: 'RecoveryService#recoverLogin' },
          { file: RECOVERY, symbol: 'RecoveryService#recoverPassword' },
          { file: VERIFY, symbol: 'VerifyService#send' },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-025',
      status: 'candidate',
      title: 'A passcode is made for the user found, and sent to their email',
      statement:
        'A password recovery or verification request creates its passcode ' +
        'for the user the email names, with the feature’s passcode settings, ' +
        'and sends it only to that email.',
      evidence: {
        code: [
          { file: RECOVERY, symbol: 'RecoveryService#recoverPassword' },
          { file: VERIFY, symbol: 'VerifyService#send' },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-026',
      status: 'candidate',
      title: 'A recovered password is set only for the passcode’s user',
      statement:
        'A password update through recovery sets the password only for the ' +
        'user the passcode was made for, and only when the passcode ' +
        'validates and that user exists; otherwise it answers null.',
      evidence: {
        code: [{ file: RECOVERY, symbol: 'RecoveryService#updatePassword' }],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-027',
      status: 'candidate',
      title: 'A recovered password is notified and its passcodes cleared',
      statement:
        'After a password update through recovery, the user is notified and ' +
        'their recovery passcodes are cleared.',
      evidence: {
        code: [{ file: RECOVERY, symbol: 'RecoveryService#updatePassword' }],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-028',
      status: 'candidate',
      title: 'A passcode is checked within its own feature',
      statement:
        'A recovery or verification passcode is checked only within its ' +
        'feature’s own category and namespace.',
      evidence: {
        code: [
          { file: RECOVERY, symbol: 'RecoveryService#validatePasscode' },
          { file: VERIFY, symbol: 'VerifyService#validatePasscode' },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-029',
      status: 'candidate',
      title: 'An invalid confirmation code is refused',
      statement:
        'Confirming a user with a passcode that does not validate, or whose ' +
        'update finds no user, is refused with VerifyOtpInvalidException, a ' +
        '400.',
      evidence: {
        code: [{ file: VERIFY, symbol: 'VerifyService#confirmUser' }],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-030',
      status: 'candidate',
      title: 'Confirming activates only the passcode’s user',
      statement:
        'Confirming a user sets active to true only for the user the ' +
        'passcode was made for, then clears their verification passcodes.',
      evidence: {
        code: [{ file: VERIFY, symbol: 'VerifyService#confirmUser' }],
      },
    },
    // Guards and marks
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-031',
      status: 'candidate',
      title: 'A guard that can’t be disabled always authenticates',
      statement:
        'A guard built without canDisable always authenticates: no public ' +
        'mark, enable: false or disable callback opens it.',
      evidence: { code: [AUTH_GUARD, LOCAL_GUARD, REFRESH_GUARD] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-032',
      status: 'candidate',
      title: 'A public route is let through as nobody',
      statement:
        'A guard built with canDisable lets a route marked @AuthPublic() ' +
        'through without authenticating, and signs nobody in even when a ' +
        'valid token is sent.',
      evidence: { code: [AUTH_GUARD, AUTH_PUBLIC] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-033',
      status: 'candidate',
      title: 'A controller’s public mark opens its routes',
      statement:
        'An @AuthPublic() on a controller opens each of its routes to a ' +
        'guard built with canDisable; a route’s own mark wins over its ' +
        'controller’s.',
      evidence: { code: [AUTH_GUARD] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-034',
      status: 'candidate',
      title: 'Turning guards off opens every disableable guard',
      statement:
        'With settings.guards.enable false, every guard built with ' +
        'canDisable lets every call through unauthenticated, on any ' +
        'transport.',
      evidence: { code: [AUTH_GUARD] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-035',
      status: 'candidate',
      title: 'The disable callback opens a guard per call',
      statement:
        'A settings.guards.disable callback returning true for a call lets ' +
        'it through a guard built with canDisable, after the public-mark ' +
        'check, signing nobody in.',
      evidence: { code: [AUTH_GUARD] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-036',
      status: 'candidate',
      title: 'An optional route signs in a caller who can be',
      statement:
        'On a route marked @AuthPublic({ optional: true }), a guard built ' +
        'with canDisable signs in a caller whose credentials check out, lets ' +
        'a caller refused with a 401 through as nobody, and fails the call ' +
        'on any other error.',
      evidence: { code: [AUTH_GUARD] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-037',
      status: 'candidate',
      title: 'A route’s plain public mark overrides its controller’s optional',
      statement:
        'A route’s own plain @AuthPublic() turns off its controller’s ' +
        'optional authentication.',
      evidence: { code: [AUTH_GUARD, AUTH_PUBLIC] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-038',
      status: 'candidate',
      title: 'A guard refuses a call that is not HTTP',
      statement:
        'Off HTTP, a guard built with AuthGuard() refuses the call with ' +
        'AuthTransportUnsupportedException, a 401, before reading anything; ' +
        'a guard built with canDisable that the call’s marks or settings ' +
        'open lets it through as nobody.',
      evidence: {
        code: [
          AUTH_GUARD,
          {
            file: 'src/infrastructure/exceptions/auth-transport-unsupported.exception.ts',
            symbol: 'AuthTransportUnsupportedException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-039',
      status: 'candidate',
      title: 'A guard reading its own transport authenticates it',
      statement:
        'A guard class that overrides getRequest authenticates the request ' +
        'it returns, and defines no AuthUserCtx off HTTP.',
      evidence: { code: [AUTH_GUARD] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-040',
      status: 'candidate',
      title: 'The router refuses a call that is not HTTP',
      statement:
        'AuthRouterGuard refuses a call that is not HTTP with ' +
        'AuthTransportUnsupportedException before reading its query or ' +
        'asking any provider guard.',
      evidence: { code: [ROUTER] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-041',
      status: 'candidate',
      title: 'The signed-in user is recorded once',
      statement:
        'The first guard to authenticate an HTTP call defines AuthUserCtx ' +
        'as the user it signed in, immutably, so every later check sees ' +
        'that user.',
      evidence: { code: [AUTH_GUARD] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-042',
      status: 'candidate',
      title: 'A call signs in one user',
      statement:
        'A second guard that authenticates a different user, or where ' +
        'either user has no id, refuses the call with ' +
        'AuthUserConflictException, a 401, an optional route included.',
      evidence: {
        code: [
          AUTH_GUARD,
          {
            file: 'src/infrastructure/exceptions/auth-user-conflict.exception.ts',
            symbol: 'AuthUserConflictException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-043',
      status: 'candidate',
      title: '@AuthUser() reads the recorded user',
      statement:
        '@AuthUser() returns the user AuthUserCtx records, never the ' +
        'request’s own user property, and refuses where there is no app ' +
        'context.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/auth-user.decorator.ts',
            symbol: 'AuthUser',
          },
        ],
      },
    },
    // Router
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-044',
      status: 'candidate',
      title: 'The router needs a provider',
      statement:
        'AuthRouterGuard reads only string query values; a call whose ' +
        'provider is missing or blank, in the query or in the state with a ' +
        'code, is refused with a 400 and AUTH_ROUTER_PROVIDER_MISSING_ERROR.',
      evidence: { code: [ROUTER] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-045',
      status: 'candidate',
      title: 'The router refuses an unregistered provider',
      statement:
        'A provider with no registered guard is refused with a 400 and ' +
        'AUTH_ROUTER_PROVIDER_NOT_SUPPORTED_ERROR; providers match by exact ' +
        'name.',
      evidence: { code: [ROUTER] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-046',
      status: 'candidate',
      title: 'The router passes the provider guard’s answer on',
      statement:
        'AuthRouterGuard returns the provider guard’s answer, a false being ' +
        'a 403, passes an HTTP exception it throws through unchanged, and ' +
        'turns any other error into a 500.',
      evidence: { code: [ROUTER] },
    },
    // Startup and wiring
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-047',
      status: 'candidate',
      title: 'The JWT strategy needs JWT settings',
      statement:
        'Startup fails with AuthenticationFeatureConfigException when ' +
        'settings.strategies.jwt is set without settings.jwt.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-jwt-strategy-provider.ts`,
            symbol: 'createJwtStrategyProvider',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-048',
      status: 'candidate',
      title: 'The JWT strategy needs a user port',
      statement:
        'Startup fails with AuthenticationFeatureConfigException when ' +
        'settings.strategies.jwt is set without ports.user.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-jwt-strategy-provider.ts`,
            symbol: 'createJwtStrategyProvider',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-049',
      status: 'candidate',
      title: 'The refresh strategy needs JWT settings',
      statement:
        'Startup fails with AuthenticationFeatureConfigException when ' +
        'settings.strategies.refresh is set without settings.jwt.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-refresh-strategy-provider.ts`,
            symbol: 'createRefreshStrategyProvider',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-050',
      status: 'candidate',
      title: 'The refresh strategy needs a user port',
      statement:
        'Startup fails with AuthenticationFeatureConfigException when ' +
        'settings.strategies.refresh is set without ports.user.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-refresh-strategy-provider.ts`,
            symbol: 'createRefreshStrategyProvider',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-051',
      status: 'candidate',
      title: 'Local sign-in needs its ports',
      statement:
        'Startup fails with AuthenticationFeatureConfigException when ' +
        'settings.strategies.local is set without the user or the password ' +
        'port.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-local-validate-user-service-provider.ts`,
            symbol: 'createLocalValidateUserServiceProvider',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-052',
      status: 'candidate',
      title: 'Recovery needs its ports',
      statement:
        'Startup fails with AuthenticationFeatureConfigException when ' +
        'settings.mfa.recovery is set without the OTP, user, password or ' +
        'recovery notification port.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-recovery-service-provider.ts`,
            symbol: 'createRecoveryServiceProvider',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-053',
      status: 'candidate',
      title: 'Verification needs its ports',
      statement:
        'Startup fails with AuthenticationFeatureConfigException when ' +
        'settings.mfa.verify is set without the OTP, user or verification ' +
        'notification port.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-verify-service-provider.ts`,
            symbol: 'createVerifyServiceProvider',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-054',
      status: 'candidate',
      title: 'The JWT guard guards every route by default',
      statement:
        'With settings.strategies.jwt set and no appGuard, JwtGuard is the ' +
        'application-wide guard, so every route is authenticated unless it ' +
        'is opened.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-jwt-app-guard-provider.ts`,
            symbol: 'createJwtAppGuardProvider',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-055',
      status: 'candidate',
      title: 'Guards are on by default',
      statement:
        'Without settings.guards, guards are enabled and no disable ' +
        'callback opens one.',
      evidence: {
        code: [
          {
            file: 'src/domain/policies/guards.policy.ts',
            symbol: 'GuardsPolicy',
          },
        ],
      },
    },
    // Route audit
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-056',
      status: 'candidate',
      title: 'The audit reports guards turned off',
      statement:
        'requireAuth reports one application-wide violation when ' +
        'settings.guards.enable is false.',
      evidence: { code: [AUDIT] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-057',
      status: 'candidate',
      title: 'The audit passes routes behind a global authentication guard',
      statement:
        'requireAuth passes every route when an application-wide guard is ' +
        'an authentication guard or of the appGuard’s class.',
      evidence: { code: [AUDIT] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-058',
      status: 'candidate',
      title: 'The audit flags a route no authentication guard runs on',
      statement:
        'Without an application-wide authentication guard, requireAuth ' +
        'flags each non-public route with no authentication guard on it or ' +
        'its controller.',
      evidence: { code: [AUDIT] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-059',
      status: 'candidate',
      title:
        'The audit reports an application with no authenticated route once',
      statement:
        'When no non-public route is authenticated, requireAuth reports one ' +
        'application-wide violation instead of one per route.',
      evidence: { code: [AUDIT] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-060',
      status: 'candidate',
      title: 'A plain-object appGuard counts only itself',
      statement:
        'A plain-object appGuard does not make every plain-object ' +
        'application-wide guard count as authenticating.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/route-audit/require-auth-route-audit.rule.ts',
            symbol: 'RequireAuthRouteAuditRule',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-061',
      status: 'candidate',
      title: 'A public route is exempt from the audit',
      statement:
        'requireAuth exempts a route carrying core’s public-route mark, ' +
        'which @AuthPublic() sets.',
      evidence: { code: [AUDIT, AUTH_PUBLIC] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-062',
      status: 'candidate',
      title: 'An application with an unauthenticated route doesn’t start',
      statement:
        'With the route audit on, an application whose non-public route no ' +
        'authentication guard runs on fails to start.',
      evidence: { code: [AUDIT] },
    },
    // Behavioural invariants
    {
      kind: 'INV',
      id: 'AUTHN-INV-001',
      status: 'observed',
      title: 'Unsafe JWT settings are warned about, not refused',
      statement:
        'JwtPolicy warns when a secret is shorter than 32 characters, when ' +
        'the access and refresh secrets are the same, and when an expiresIn ' +
        'is missing, and refuses none of them.',
      evidence: { code: [JWT_POLICY] },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-002',
      status: 'candidate',
      title: 'An unlimited passcode rate is warned about',
      statement:
        'OtpPolicy warns when both rateSeconds and rateThreshold are 0 or ' +
        'absent, and refuses nothing.',
      evidence: {
        code: [
          { file: 'src/domain/policies/otp.policy.ts', symbol: 'OtpPolicy' },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-003',
      status: 'observed',
      title: 'A failed notification never fails the flow',
      statement:
        'A notification the recovery or verification port fails to send ' +
        'publishes NotificationSendFailedEvent and fails nothing, a failure ' +
        'to publish included.',
      evidence: {
        code: [
          {
            file: 'src/domain/ports/recovery-notification.port.ts',
            symbol: 'RecoveryNotificationPort',
          },
          {
            file: 'src/domain/ports/verify-notification.port.ts',
            symbol: 'VerifyNotificationPort',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-004',
      status: 'observed',
      title: 'Each port sends its configured message',
      statement:
        'Each port dispatches exactly the command or query it is configured ' +
        'with, passing the context and its arguments in order.',
      evidence: {
        code: [{ file: 'src/domain/ports/jwt.port.ts', symbol: 'JwtPort' }],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-005',
      status: 'observed',
      title: 'Local sign-in field defaults',
      statement:
        'Without settings, local sign-in reads the username and password ' +
        'fields.',
      evidence: {
        code: [
          {
            file: 'src/domain/policies/local-strategy.policy.ts',
            symbol: 'LocalStrategyPolicy',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-006',
      status: 'observed',
      title: 'A token pair’s events share one context',
      statement:
        'Issuing an access and refresh pair publishes their TokenIssuedEvents ' +
        'with one shared event context, after both are signed.',
      evidence: { code: [ISSUE_RESPONSE] },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-007',
      status: 'observed',
      title: 'A token is revoked once',
      statement:
        'Revoking a Token twice throws TokenAlreadyRevokedException; a token ' +
        'is active while neither expired nor revoked.',
      evidence: {
        code: [
          { file: 'src/domain/aggregates/token.aggregate.ts', symbol: 'Token' },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-008',
      status: 'observed',
      title: 'No user is recorded when none was signed in',
      statement:
        'An authentication that lets a call through without setting the ' +
        'request’s user defines no AuthUserCtx.',
      evidence: { code: [AUTH_GUARD] },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-009',
      status: 'observed',
      title: 'The user overlay records the request’s user once',
      statement:
        'AuthUserContextOverlay defines AuthUserCtx from the request’s user ' +
        'on HTTP calls, immutably, and only when nothing has defined it.',
      evidence: {
        code: [
          {
            file: 'src/gateways/auth-user-context.overlay.ts',
            symbol: 'AuthUserContextOverlay',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-010',
      status: 'candidate',
      title: 'How the JWT Passport strategy fails',
      statement:
        'JwtPassportStrategy fails a request with no token with a 401, and ' +
        'turns a verification that throws into JwtVerifyException.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/passport/jwt-passport.strategy.ts',
            symbol: 'JwtPassportStrategy',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-011',
      status: 'observed',
      title: 'Each strategy verifies its own token type',
      statement:
        'The verify callback for access tokens calls only the access ' +
        'verification, and the one for refresh tokens only the refresh ' +
        'verification.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/passport/utils/create-verify-token-callback.util.ts',
            symbol: 'createVerifyTokenCallback',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-012',
      status: 'observed',
      title: 'A misconfigured router is a 500',
      statement:
        'AuthRouterGuard fails with a 500 when its guards record is missing, ' +
        'or a registered guard has no canActivate.',
      evidence: { code: [ROUTER] },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-013',
      status: 'observed',
      title: 'What @AuthPublic() marks',
      statement:
        '@AuthPublic() sets core’s public-route mark, the mark that opens a ' +
        'guard built with canDisable, and whether authentication is optional.',
      evidence: { code: [AUTH_PUBLIC] },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-014',
      status: 'observed',
      title: 'isAuthPublic reads every target',
      statement:
        'isAuthPublic is true when any target it is given carries ' +
        '@AuthPublic().',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/is-auth-public.util.ts',
            symbol: 'isAuthPublic',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-015',
      status: 'observed',
      title: 'What counts as an authentication guard',
      statement:
        'Every guard AuthGuard() builds, AuthRouterGuard and every guard ' +
        'marked @AuthenticationGuard() counts as an authentication guard, ' +
        'subclasses included.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/authentication-guard.util.ts',
            symbol: 'isAuthenticationGuard',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-016',
      status: 'candidate',
      title: 'Local sign-in without a login schema fails closed',
      statement: 'With no loginSchema, every local sign-in fails with a 500.',
      evidence: { code: [LOCAL_STRATEGY] },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-017',
      status: 'candidate',
      title: 'A feature that isn’t configured isn’t built',
      statement:
        'A strategy or service whose settings key is absent is not built: ' +
        'its provider resolves to null.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-jwt-strategy-provider.ts`,
            symbol: 'createJwtStrategyProvider',
          },
          {
            file: `${UTILS}/create-recovery-service-provider.ts`,
            symbol: 'createRecoveryServiceProvider',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-018',
      status: 'observed',
      title: 'appGuard: false registers no application-wide guard',
      statement:
        'With appGuard false, no application-wide guard is registered.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-jwt-app-guard-provider.ts`,
            symbol: 'createJwtAppGuardProvider',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-019',
      status: 'observed',
      title: 'An appGuard instance is used as given',
      statement:
        'An appGuard instance is registered as the application-wide guard ' +
        'as it is, with nothing injected into it.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-jwt-app-guard-provider.ts`,
            symbol: 'createJwtAppGuardProvider',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-020',
      status: 'observed',
      title: 'appGuard needs the JWT strategy',
      statement:
        'Without settings.strategies.jwt, appGuard is ignored and no ' +
        'application-wide guard is registered.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-jwt-app-guard-provider.ts`,
            symbol: 'createJwtAppGuardProvider',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-021',
      status: 'observed',
      title: 'A missing feature setting is a usage fault',
      statement:
        'AuthenticationFeatureConfigException is a 500 with ' +
        'AUTHENTICATION_FEATURE_CONFIG_ERROR whose message names the feature ' +
        'and what it lacks; its fault defaults to usage and can be ' +
        'overridden.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/exceptions/authentication-feature-config.exception.ts',
            symbol: 'AuthenticationFeatureConfigException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-022',
      status: 'candidate',
      title: 'Settings are merged one level deep',
      statement:
        'Each policy is built from its defaults overlaid by the app’s ' +
        'settings one level deep, so a nested object the app gives, such as ' +
        'otp, replaces the default object whole.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-recovery-policy-provider.ts`,
            symbol: 'createRecoveryPolicyProvider',
          },
          {
            file: `${UTILS}/create-verify-policy-provider.ts`,
            symbol: 'createVerifyPolicyProvider',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-023',
      status: 'observed',
      title: 'The JWT and token ports are always registered',
      statement:
        'The JWT port and the token port are always registered, an app’s ' +
        'ports.jwt or ports.token merged over the built-in messages key by ' +
        'key.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-jwt-port-provider.ts`,
            symbol: 'createJwtPortProvider',
          },
          {
            file: `${UTILS}/create-token-port-provider.ts`,
            symbol: 'createTokenPortProvider',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-024',
      status: 'candidate',
      title: 'What every registration adds application-wide',
      statement:
        'Every registration of the module, register() included, adds the ' +
        'user overlay as an application-wide interceptor and the requireAuth ' +
        'audit rule, and with settings.strategies.jwt the application-wide ' +
        'guard.',
      evidence: {
        code: [
          {
            file: 'src/authentication.module-definition.ts',
            symbol: 'createAuthenticationProviders',
          },
        ],
      },
    },
  ],
  retired: [],
  expectations: { options: [] },
  ports: [],
  adapterSlots: [],
});
