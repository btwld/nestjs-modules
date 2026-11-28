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
const PASSWORD_PORT = {
  file: 'src/domain/ports/password.port.ts',
  symbol: 'PasswordPort#validateUnknown',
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
const MODULE = {
  file: 'src/authentication.module.ts',
  symbol: 'AuthenticationModule',
};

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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
      title: 'A missing credential is refused before validation',
      statement:
        'A local sign-in missing its username or password, or with either ' +
        'empty, is refused with a 401 before the strategy validates it.',
      evidence: { code: [LOCAL_GUARD, LOCAL_STRATEGY] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-003',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-002',
      title: 'An unknown username is refused',
      statement:
        'A local sign-in naming a username the user port does not find is ' +
        'refused with a 401, the shared credentials message and the shared ' +
        'credentials code, once the password port has been asked to check ' +
        'the password for an unknown username, naming no user. Whether that ' +
        'check takes as long as a known user’s is the app’s.',
      evidence: { code: [LOCAL_SERVICE, LOCAL_STRATEGY, PASSWORD_PORT] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-004',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-002',
      title: 'An inactive user is refused',
      statement:
        'A local sign-in for a user whose active is not true is refused ' +
        'with a 401 and the shared credentials code, only once the password ' +
        'port has validated the password; a wrong password is refused as ' +
        'one, whatever active is.',
      evidence: { code: [LOCAL_SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-005',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-002',
      title: 'A wrong password is refused',
      statement:
        'A local sign-in whose password the password port does not validate ' +
        'is refused with a 401, the shared credentials message and the ' +
        'shared credentials code.',
      evidence: { code: [LOCAL_SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-006',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
      title: 'A sign-in signs in the user found',
      statement:
        'A successful local sign-in signs in exactly the user the user port ' +
        'returned for the submitted username.',
      evidence: { code: [LOCAL_SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-007',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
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
      status: 'rejected',
      decidedIn: 'AUTHN-DEC-014',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
      title: 'Token validation needs a user port',
      statement:
        'Without a user port, the token validation queries refuse with ' +
        'AuthenticationUserPortRequiredException before verifying anything.',
      evidence: { code: [VALIDATE_TOKEN, VALIDATE_ACCESS, VALIDATE_REFRESH] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-010',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-004',
      title: 'Only an access token passes as one',
      statement:
        'The module’s JWT service verifies an access token only with the ' +
        'access key settings, and refuses one whose token_use claim is not ' +
        'access, whatever the keys: a refresh token, or a token without ' +
        'the claim, is refused.',
      evidence: { code: [JWT_SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-017',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-004',
      title: 'Only a refresh token passes as one',
      statement:
        'The module’s JWT service verifies a refresh token only with the ' +
        'refresh key settings, and refuses one whose token_use claim is ' +
        'not refresh, whatever the keys: an access token, or a token ' +
        'without the claim, is refused.',
      evidence: { code: [JWT_SERVICE, REFRESH_STRATEGY] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-018',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
      title: 'An expired token is refused',
      statement: 'A token past its expiry is refused.',
      evidence: { code: [JWT_SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-019',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-017',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
      title: 'A failing lookup is a 401 on a guarded route',
      statement:
        'On a route the JWT guard protects, a user lookup that fails is ' +
        'refused with a 401, not a 500.',
      evidence: { code: [JWT_STRATEGY, JWT_GUARD] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-021',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-013',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-005',
      title: 'A request tells nothing about the email',
      statement:
        'A login recovery, password recovery or verification request for an ' +
        'email no user has sends nothing and creates no passcode. One for a ' +
        'known email whose passcode the OTP port refuses for its rate limit ' +
        '(a 429) sends nothing either, and is answered with the same status ' +
        'and body as one for an unknown email or one that sends. This relies ' +
        'on the OTP port’s contract that a rate-limit refusal is an ' +
        'HttpException with status 429; an OTP port that signals its limit ' +
        'another way is not covered.',
      evidence: {
        code: [
          { file: RECOVERY, symbol: 'RecoveryService#recoverLogin' },
          { file: RECOVERY, symbol: 'RecoveryService#recoverPassword' },
          { file: VERIFY, symbol: 'VerifyService#send' },
          {
            file: 'src/application/utils/within-rate-limit.util.ts',
            symbol: 'withinRateLimit',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-025',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-015',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-015',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-015',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-015',
      title: 'A passcode is checked within its own feature',
      statement:
        'A recovery or verification passcode is checked only within its ' +
        'feature’s own category and namespace.',
      evidence: {
        code: [
          { file: RECOVERY, symbol: 'RecoveryService#validatePasscode' },
          { file: VERIFY, symbol: 'VerifyService#validatePasscode' },
          { file: RECOVERY, symbol: 'RecoveryService#updatePassword' },
          { file: VERIFY, symbol: 'VerifyService#confirmUser' },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-029',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-015',
      title: 'An invalid confirmation code is refused',
      statement:
        'Confirming a user with a passcode that does not validate, or whose ' +
        'confirmation finds no user, is refused with ' +
        'VerifyOtpInvalidException, a 400.',
      evidence: {
        code: [{ file: VERIFY, symbol: 'VerifyService#confirmUser' }],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-030',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-006',
      title: 'Confirming sets nothing on the user',
      statement:
        'Confirming a user asks the user port to confirm the email of only ' +
        'the user the passcode was made for, and sets nothing on the user ' +
        'itself, active included. With no handler for the confirmation, ' +
        'nobody is confirmed, the user’s other verification passcodes are ' +
        'not cleared, and the refusal’s message and safe message name ' +
        'neither the command nor ' +
        'the bus; once it returns the user, their verification passcodes ' +
        'are cleared.',
      evidence: {
        code: [
          { file: VERIFY, symbol: 'VerifyService#confirmUser' },
          {
            file: 'src/domain/ports/user.port.ts',
            symbol: 'UserPort#confirmEmail',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-065',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-006',
      title: 'A passcode is used up in one call',
      statement:
        'A password update through recovery and a user confirmation each ' +
        'use their passcode up through the OTP port’s consume, one call that ' +
        'returns the passcode’s user; neither validates a passcode and then ' +
        'clears it. Each then clears its feature’s passcodes of only the ' +
        'user the passcode was made for. Whether two concurrent uses of one ' +
        'passcode can both succeed is the consume handler’s and the app’s ' +
        'transaction’s, not this module’s.',
      evidence: {
        code: [
          { file: RECOVERY, symbol: 'RecoveryService#updatePassword' },
          { file: VERIFY, symbol: 'VerifyService#confirmUser' },
          { file: 'src/domain/ports/otp.port.ts', symbol: 'OtpPort#consume' },
        ],
      },
    },
    // Guards and marks
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-031',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-016',
      title: 'A guard that can’t be disabled always authenticates',
      statement:
        'A guard built without canDisable always authenticates: no public ' +
        'mark, enable: false or disable callback opens it.',
      evidence: { code: [AUTH_GUARD, LOCAL_GUARD, REFRESH_GUARD] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-032',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-016',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-016',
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
      status: 'rejected',
      decidedIn: 'AUTHN-DEC-007',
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
      status: 'rejected',
      decidedIn: 'AUTHN-DEC-007',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-016',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-016',
      title: 'A route’s plain public mark overrides its controller’s optional',
      statement:
        'A route’s own plain @AuthPublic() turns off its controller’s ' +
        'optional authentication.',
      evidence: { code: [AUTH_GUARD, AUTH_PUBLIC] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-038',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-016',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-016',
      title: 'A guard reading its own transport authenticates it',
      statement:
        'A guard class that overrides getRequest authenticates the request ' +
        'it returns, and defines no AuthUserCtx off HTTP.',
      evidence: { code: [AUTH_GUARD] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-040',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-016',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-016',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-016',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-016',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-018',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-011',
      title: 'The router refuses an unregistered provider',
      statement:
        'A provider with no registered guard is refused with a 400 and ' +
        'AUTH_ROUTER_PROVIDER_NOT_SUPPORTED_ERROR; providers match by exact ' +
        'name, among the guards record’s own entries only, so a name it ' +
        'inherits is refused too. Neither the message nor the safe message ' +
        'names the provider asked for.',
      evidence: { code: [ROUTER] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-046',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-011',
      title: 'The router passes the provider guard’s answer on',
      statement:
        'AuthRouterGuard returns the provider guard’s answer, a false being ' +
        'a 403, passes an HTTP exception it throws through unchanged, and ' +
        'turns any other error into a 500. The 500, and the refusal of a ' +
        'registered guard with no canActivate, have a fixed message and ' +
        'safe message that name neither the provider nor the guard’s error. ' +
        'A passed-through HTTP exception’s message is the provider guard’s ' +
        'own and is not covered here.',
      evidence: { code: [ROUTER] },
    },
    // Startup and wiring
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-047',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-012',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-012',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-012',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-012',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-012',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-012',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-012',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-012',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-012',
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
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-066',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-007',
      title: 'An application-wide guard needs the JWT strategy',
      statement:
        'Startup fails with AuthenticationFeatureConfigException when ' +
        'appGuard is a guard and settings.strategies.jwt is not set, so a ' +
        'guard the app gives is never left unregistered.',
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
      id: 'AUTHN-SEC-067',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-008',
      title: 'Sign-in strategies come from one registration',
      statement:
        'Startup fails with AuthenticationStrategyRegistrationException ' +
        'when, within one application, more than one registration of the ' +
        'module configures a sign-in strategy (jwt, local or refresh). A ' +
        'registration that configures none starts alongside one that does. ' +
        'Registrations in other applications of the same process are not ' +
        'counted.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/checks/strategy-registration.check.ts',
            symbol: 'StrategyRegistrationCheck',
          },
        ],
      },
    },
    // Route audit
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-056',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-018',
      title: 'The audit reports guards turned off',
      statement:
        'requireAuth reports one application-wide violation when ' +
        'settings.guards.enable is false.',
      evidence: { code: [AUDIT] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-057',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-018',
      title: 'The audit passes routes behind a global authentication guard',
      statement:
        'requireAuth passes every route when an application-wide guard is ' +
        'an authentication guard or of the appGuard’s class.',
      evidence: { code: [AUDIT] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-058',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-018',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-018',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-018',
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
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-018',
      title: 'A public route is exempt from the audit',
      statement:
        'requireAuth exempts a route carrying core’s public-route mark, ' +
        'which @AuthPublic() sets.',
      evidence: { code: [AUDIT, AUTH_PUBLIC] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-062',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-018',
      title: 'An application with an unauthenticated route doesn’t start',
      statement:
        'With the route audit on, an application whose non-public route no ' +
        'authentication guard runs on fails to start.',
      evidence: { code: [AUDIT] },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-063',
      status: 'accepted',
      decidedIn: 'SHARED-DEC-015',
      title: 'A sign-in refusal’s message names nothing',
      statement:
        'Every local sign-in refusal has the same message and safe message, ' +
        'naming neither the cause nor the username; the username is kept in ' +
        'the exception’s context.',
      evidence: {
        code: [
          LOCAL_SERVICE,
          {
            file: 'src/infrastructure/strategies/local/exceptions/local-invalid-credentials.exception.ts',
            symbol: 'LocalInvalidCredentialsException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'AUTHN-SEC-064',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-004',
      title: 'Access and refresh tokens never share a key',
      statement:
        'Startup is refused when the access and refresh settings share a ' +
        'secret, a public key or a private key, compared by their bytes, ' +
        'or name keys of one key pair in any of their key fields, compared ' +
        'by public half. Key material that cannot be read as a key is ' +
        'compared by its bytes only.',
      evidence: { code: [JWT_POLICY] },
    },
    // Behavioural invariants
    {
      kind: 'INV',
      id: 'AUTHN-INV-001',
      status: 'observed',
      title: 'Weak JWT settings are warned about, not refused',
      statement:
        'JwtPolicy warns when a secret is shorter than 32 characters and ' +
        'when an expiresIn is missing, and refuses neither.',
      evidence: { code: [JWT_POLICY] },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-002',
      status: 'observed',
      title: 'An unlimited passcode rate is warned about',
      statement:
        'OtpPolicy warns when either rateSeconds or rateThreshold is 0 or ' +
        'absent, since either turns the limit off, and refuses nothing.',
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
      status: 'observed',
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
      status: 'observed',
      title: 'Local sign-in without a login schema fails closed',
      statement: 'With no loginSchema, every local sign-in fails with a 500.',
      evidence: { code: [LOCAL_STRATEGY] },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-017',
      status: 'observed',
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
      title: 'No application-wide guard without the JWT strategy',
      statement:
        'Without settings.strategies.jwt, no application-wide guard is ' +
        'registered; appGuard false, or none, is accepted.',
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
      status: 'observed',
      title: 'Passcode settings are merged per field',
      statement:
        'The recovery and verify policies are built from their defaults ' +
        'overlaid by the app’s settings, with otp merged per field: each ' +
        'otp field the app gives replaces only that default, so a rate ' +
        'limit the app leaves out keeps its default.',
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
      title: 'The JWT port is always registered',
      statement:
        'The JWT port is always registered, an app’s ports.jwt merged over ' +
        'the built-in messages key by key; there is no token port to ' +
        'configure.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-jwt-port-provider.ts`,
            symbol: 'createJwtPortProvider',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'AUTHN-INV-024',
      status: 'observed',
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
    // Feature commitments
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-001',
      status: 'observed',
      commitment: 'will',
      title: 'The module',
      statement:
        'forRoot, forRootAsync, register and registerAsync each give a ' +
        'module that authenticates calls as its options configure.',
      evidence: { code: [MODULE] },
      boundedBy: ['AUTHN-INV-024'],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-002',
      status: 'observed',
      commitment: 'will',
      title: 'JWT signing settings',
      statement:
        'settings.jwt gives the keys and options access and refresh tokens ' +
        'are signed and verified with.',
      evidence: { code: [JWT_SERVICE, JWT_POLICY] },
      boundedBy: [
        'AUTHN-SEC-015',
        'AUTHN-SEC-016',
        'AUTHN-SEC-017',
        'AUTHN-INV-001',
      ],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-003',
      status: 'observed',
      commitment: 'will',
      title: 'Bearer token sign-in',
      statement:
        'settings.strategies.jwt signs a caller in by a bearer access token ' +
        'and makes JwtGuard the application-wide guard; jwtFromRequest says ' +
        'where the token is read from.',
      evidence: { code: [JWT_STRATEGY, JWT_GUARD] },
      boundedBy: [
        'AUTHN-SEC-019',
        'AUTHN-SEC-021',
        'AUTHN-SEC-047',
        'AUTHN-SEC-048',
        'AUTHN-SEC-054',
      ],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-004',
      status: 'observed',
      commitment: 'will',
      title: 'Username and password sign-in',
      statement:
        'settings.strategies.local signs a caller in by username and ' +
        'password through LocalGuard, checked by the user and password ports.',
      evidence: { code: [LOCAL_STRATEGY, LOCAL_SERVICE] },
      boundedBy: [
        'AUTHN-SEC-001',
        'AUTHN-SEC-003',
        'AUTHN-SEC-004',
        'AUTHN-SEC-005',
        'AUTHN-SEC-051',
      ],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-005',
      status: 'observed',
      commitment: 'will',
      title: 'Local sign-in fields and schema',
      statement:
        'usernameField, passwordField and loginSchema set the fields local ' +
        'sign-in reads and the schema its body is checked against.',
      evidence: {
        code: [
          {
            file: 'src/domain/policies/local-strategy.policy.ts',
            symbol: 'LocalStrategyPolicy',
          },
        ],
      },
      boundedBy: ['AUTHN-SEC-001', 'AUTHN-INV-005'],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-006',
      status: 'observed',
      commitment: 'will',
      title: 'Token refresh',
      statement:
        'settings.strategies.refresh exchanges a refresh token for a new ' +
        'token pair through RefreshGuard.',
      evidence: { code: [REFRESH_STRATEGY, REFRESH_GUARD] },
      boundedBy: [
        'AUTHN-SEC-017',
        'AUTHN-SEC-022',
        'AUTHN-SEC-023',
        'AUTHN-SEC-049',
        'AUTHN-SEC-050',
      ],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-007',
      status: 'observed',
      commitment: 'will',
      title: 'Login and password recovery',
      statement:
        'settings.mfa.recovery gives RecoveryService: recovering a login, ' +
        'sending a password recovery passcode, and setting a new password ' +
        'with it.',
      evidence: { code: [{ file: RECOVERY, symbol: 'RecoveryService' }] },
      boundedBy: [
        'AUTHN-SEC-024',
        'AUTHN-SEC-025',
        'AUTHN-SEC-026',
        'AUTHN-SEC-027',
        'AUTHN-SEC-028',
        'AUTHN-SEC-052',
      ],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-008',
      status: 'observed',
      commitment: 'will',
      title: 'Email verification',
      statement:
        'settings.mfa.verify gives VerifyService: sending a verification ' +
        'passcode and confirming a user with it.',
      evidence: { code: [{ file: VERIFY, symbol: 'VerifyService' }] },
      boundedBy: [
        'AUTHN-SEC-024',
        'AUTHN-SEC-025',
        'AUTHN-SEC-028',
        'AUTHN-SEC-029',
        'AUTHN-SEC-030',
        'AUTHN-SEC-053',
      ],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-009',
      status: 'observed',
      commitment: 'will',
      title: 'Passcode settings',
      statement:
        'settings.mfa.recovery.otp and settings.mfa.verify.otp set the ' +
        'category, type, expiry, duplicate strategy and rate of the ' +
        'feature’s passcodes.',
      evidence: {
        code: [
          {
            file: 'src/domain/policies/recovery.policy.ts',
            symbol: 'RecoveryPolicy',
          },
        ],
      },
      boundedBy: ['AUTHN-SEC-028', 'AUTHN-INV-002', 'AUTHN-INV-022'],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-010',
      status: 'observed',
      commitment: 'will',
      title: 'Turning guards off',
      statement:
        'settings.guards.enable turns guards built with canDisable off for ' +
        'every call, and settings.guards.disable for the calls it chooses.',
      evidence: {
        code: [
          {
            file: 'src/domain/policies/guards.policy.ts',
            symbol: 'GuardsPolicy',
          },
        ],
      },
      boundedBy: [
        'AUTHN-SEC-034',
        'AUTHN-SEC-035',
        'AUTHN-SEC-055',
        'AUTHN-SEC-056',
      ],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-011',
      status: 'observed',
      commitment: 'will',
      title: 'Your own application-wide guard',
      statement:
        'appGuard replaces JwtGuard as the application-wide guard, or with ' +
        'false registers none.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-jwt-app-guard-provider.ts`,
            symbol: 'createJwtAppGuardProvider',
          },
        ],
      },
      boundedBy: [
        'AUTHN-SEC-054',
        'AUTHN-SEC-066',
        'AUTHN-INV-018',
        'AUTHN-INV-019',
        'AUTHN-INV-020',
      ],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-012',
      status: 'observed',
      commitment: 'will',
      title: 'The provider router',
      statement:
        'The guards extra registers named provider guards, and ' +
        'AuthRouterGuard hands a call to the one its provider query names.',
      evidence: { code: [ROUTER] },
      boundedBy: [
        'AUTHN-SEC-040',
        'AUTHN-SEC-044',
        'AUTHN-SEC-045',
        'AUTHN-SEC-046',
        'AUTHN-INV-012',
      ],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-013',
      status: 'observed',
      commitment: 'will',
      title: 'Connecting your user, password, passcode and mail code',
      statement:
        'ports.user, ports.password, ports.otp, ports.recoveryNotification ' +
        'and ports.verifyNotification connect the module to the app’s ' +
        'commands and queries.',
      evidence: {
        code: [{ file: 'src/domain/ports/user.port.ts', symbol: 'UserPort' }],
      },
      boundedBy: ['AUTHN-INV-003', 'AUTHN-INV-004'],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-014',
      status: 'observed',
      commitment: 'will',
      title: 'Replacing the JWT messages',
      statement:
        'ports.jwt replaces the commands and queries tokens are signed and ' +
        'verified through, key by key.',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-jwt-port-provider.ts`,
            symbol: 'createJwtPortProvider',
          },
        ],
      },
      boundedBy: ['AUTHN-INV-023'],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-015',
      status: 'rejected',
      decidedIn: 'AUTHN-DEC-009',
      commitment: 'will',
      title: 'Replacing the token messages',
      statement:
        'ports.token replaces the commands and queries of the token port, ' +
        'key by key.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/config/interfaces/authentication-options.interface.ts',
            symbol: 'AuthenticationPortsInterface',
          },
        ],
        findings: ['AUTHN-FND-027'],
      },
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-016',
      status: 'observed',
      commitment: 'will',
      title: 'Building a guard',
      statement:
        'AuthGuard() builds a Passport guard for a strategy, one an app can ' +
        'let settings and public marks turn off with canDisable.',
      evidence: { code: [AUTH_GUARD] },
      boundedBy: [
        'AUTHN-SEC-031',
        'AUTHN-SEC-032',
        'AUTHN-SEC-038',
        'AUTHN-SEC-041',
        'AUTHN-SEC-042',
      ],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-017',
      status: 'observed',
      commitment: 'will',
      title: 'Public routes',
      statement:
        '@AuthPublic() opens a route or controller to guards built with ' +
        'canDisable, or with optional: true signs in only a caller who can ' +
        'be.',
      evidence: { code: [AUTH_PUBLIC] },
      boundedBy: [
        'AUTHN-SEC-032',
        'AUTHN-SEC-033',
        'AUTHN-SEC-036',
        'AUTHN-SEC-037',
        'AUTHN-INV-013',
      ],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-018',
      status: 'observed',
      commitment: 'will',
      title: 'Telling a public route',
      statement: 'isAuthPublic tells whether a route is marked @AuthPublic().',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/is-auth-public.util.ts',
            symbol: 'isAuthPublic',
          },
        ],
      },
      boundedBy: ['AUTHN-INV-014'],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-019',
      status: 'observed',
      commitment: 'will',
      title: 'Counting your own guard',
      statement:
        '@AuthenticationGuard() makes a guard of the app’s own count as an ' +
        'authentication guard for the route audit.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/authentication-guard.decorator.ts',
            symbol: 'AuthenticationGuard',
          },
        ],
      },
      boundedBy: ['AUTHN-INV-015'],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-020',
      status: 'observed',
      commitment: 'will',
      title: 'Injecting the signed-in user',
      statement: '@AuthUser() injects the user the call was signed in as.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/auth-user.decorator.ts',
            symbol: 'AuthUser',
          },
        ],
      },
      boundedBy: ['AUTHN-SEC-041', 'AUTHN-SEC-043'],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-021',
      status: 'observed',
      commitment: 'will',
      title: 'The signed-in user in the call’s context',
      statement:
        'AuthUserCtx holds the user the call was signed in as, for any code ' +
        'that reads the call’s context.',
      evidence: {
        code: [
          {
            file: 'src/gateways/auth-user-context.overlay.ts',
            symbol: 'AuthUserContextOverlay',
          },
        ],
      },
      boundedBy: ['AUTHN-SEC-041', 'AUTHN-INV-008', 'AUTHN-INV-009'],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-022',
      status: 'observed',
      commitment: 'will',
      title: 'Signing and verifying tokens',
      statement:
        'JwtService signs and verifies access and refresh tokens with their ' +
        'settings.',
      evidence: { code: [JWT_SERVICE] },
      boundedBy: [
        'AUTHN-SEC-014',
        'AUTHN-SEC-016',
        'AUTHN-SEC-017',
        'AUTHN-SEC-018',
      ],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-023',
      status: 'observed',
      commitment: 'will',
      title: 'Passport building blocks',
      statement:
        'JwtPassportStrategy, PassportStrategyFactory and ' +
        'createVerifyTokenCallback build a JWT strategy of the app’s own.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/passport/passport-strategy.factory.ts',
            symbol: 'PassportStrategyFactory',
          },
        ],
      },
      boundedBy: ['AUTHN-INV-010', 'AUTHN-INV-011'],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-024',
      status: 'observed',
      commitment: 'will',
      title: 'Request and response schemas',
      statement:
        'The module exports the schemas of its sign-in, refresh, recovery, ' +
        'verification and token responses.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/strategies/local/schemas/local-login.schema.ts',
            symbol: 'localLoginSchema',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-025',
      status: 'observed',
      commitment: 'will',
      title: 'Issuing tokens',
      statement:
        'IssueAuthenticatedResponseCommand issues an access and refresh ' +
        'token pair for a user, and the issue commands one token each.',
      evidence: { code: [ISSUE_RESPONSE] },
      boundedBy: ['AUTHN-SEC-014', 'AUTHN-SEC-015', 'AUTHN-INV-006'],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-026',
      status: 'observed',
      commitment: 'will',
      title: 'Checking tokens',
      statement:
        'The verify and validate queries check a token’s signature, and its ' +
        'user through the user port.',
      evidence: { code: [VALIDATE_TOKEN, VALIDATE_ACCESS] },
      boundedBy: [
        'AUTHN-SEC-009',
        'AUTHN-SEC-010',
        'AUTHN-SEC-011',
        'AUTHN-SEC-012',
        'AUTHN-SEC-013',
      ],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-027',
      status: 'observed',
      commitment: 'will',
      title: 'Token events',
      statement:
        'A Token publishes TokenIssuedEvent when issued and ' +
        'TokenRevokedEvent when revoked.',
      evidence: {
        code: [
          { file: 'src/domain/aggregates/token.aggregate.ts', symbol: 'Token' },
        ],
      },
      boundedBy: ['AUTHN-INV-006', 'AUTHN-INV-007'],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-028',
      status: 'observed',
      commitment: 'will',
      title: 'The requireAuth audit',
      statement:
        'With core’s route audit on, requireAuth checks at startup that an ' +
        'authentication guard runs on every route not marked public.',
      evidence: { code: [AUDIT] },
      boundedBy: [
        'AUTHN-SEC-056',
        'AUTHN-SEC-057',
        'AUTHN-SEC-058',
        'AUTHN-SEC-059',
        'AUTHN-SEC-060',
        'AUTHN-SEC-061',
        'AUTHN-SEC-062',
      ],
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-029',
      status: 'observed',
      commitment: 'will',
      title: 'OAuth request options',
      statement:
        'processOAuthParams turns a provider route’s scopes, state, provider ' +
        'and redirect_to query into Passport authenticate options.',
      evidence: {
        code: [
          {
            file: `${UTILS}/oauth-auth-params.util.ts`,
            symbol: 'processOAuthParams',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'AUTHN-FEAT-030',
      status: 'observed',
      commitment: 'will',
      title: 'Stable error codes',
      statement:
        'Each exception the module throws has an errorCode ending in ' +
        '_ERROR, which stays the same across releases; the local sign-in ' +
        'refusals share one, by AUTHN-DEC-002. The exception spec’s ' +
        'error-code table pins each class to its code, so a changed code ' +
        'fails a test.',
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
      kind: 'FEAT',
      id: 'AUTHN-FEAT-031',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-010',
      commitment: 'wont',
      title: 'Express only',
      statement:
        'The module runs on Nest’s Express platform only: its guards and ' +
        'strategies are Passport’s Express ones, and it does not run on ' +
        'Fastify.',
      evidence: {
        code: [
          { file: 'src/infrastructure/auth.guard.ts', symbol: 'AuthGuard' },
          {
            file: 'src/infrastructure/passport/passport-strategy.factory.ts',
            symbol: 'PassportStrategyFactory',
          },
        ],
      },
    },
    // Overrides
    {
      kind: 'OVR',
      id: 'AUTHN-OVR-001',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-007',
      title: 'Guards turned off',
      statement:
        'With settings.guards.enable false, every guard built with ' +
        'canDisable lets every call through unauthenticated, on any ' +
        'transport; the requireAuth audit reports it (AUTHN-SEC-056).',
      relaxes: 'AUTHN-SEC-055',
      option: 'settings.guards.enable',
      evidence: { code: [AUTH_GUARD] },
    },
    {
      kind: 'OVR',
      id: 'AUTHN-OVR-002',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-007',
      title: 'Guards turned off per call',
      statement:
        'A settings.guards.disable callback returning true for a call lets ' +
        'it through a guard built with canDisable, after the public-mark ' +
        'check, signing nobody in.',
      relaxes: 'AUTHN-SEC-055',
      option: 'settings.guards.disable',
      evidence: { code: [AUTH_GUARD] },
    },
    {
      kind: 'OVR',
      id: 'AUTHN-OVR-003',
      status: 'accepted',
      decidedIn: 'AUTHN-DEC-007',
      title: 'Your own application-wide guard, or none',
      statement:
        'appGuard replaces JwtGuard as the application-wide guard with the ' +
        'app’s own, or with false registers none, so a route is ' +
        'authenticated only by a guard applied to it; the requireAuth audit ' +
        'reports a route that has none (AUTHN-SEC-058).',
      relaxes: 'AUTHN-SEC-054',
      option: 'appGuard',
      evidence: {
        code: [
          {
            file: `${UTILS}/create-jwt-app-guard-provider.ts`,
            symbol: 'createJwtAppGuardProvider',
          },
        ],
      },
    },
  ],
  retired: [],
  expectations: {
    options: [
      {
        path: 'settings.jwt',
        absentMeans:
          'No keys: a strategy that needs them refuses at startup, and ' +
          'signing or verifying a token otherwise fails at the first call.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-002',
      },
      {
        path: 'settings.strategies.jwt',
        absentMeans:
          'No JWT strategy and no application-wide guard: no route is ' +
          'authenticated unless a guard is applied to it, and the ' +
          'requireAuth audit reports each route that has none.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-003',
      },
      {
        path: 'settings.strategies.jwt.jwtFromRequest',
        absentMeans: 'The token is read from the bearer Authorization header.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-003',
      },
      {
        path: 'settings.strategies.local',
        absentMeans: 'No local sign-in.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-004',
      },
      {
        path: 'settings.strategies.local.usernameField',
        absentMeans: 'username, or the AUTH_LOCAL_USERNAME_FIELD variable.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-005',
      },
      {
        path: 'settings.strategies.local.passwordField',
        absentMeans: 'password, or the AUTH_LOCAL_PASSWORD_FIELD variable.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-005',
      },
      {
        path: 'settings.strategies.local.loginSchema',
        absentMeans: 'localLoginSchema.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-005',
      },
      {
        path: 'settings.strategies.refresh',
        absentMeans: 'No token refresh.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-006',
      },
      {
        path: 'settings.strategies.refresh.jwtFromRequest',
        absentMeans: 'The token is read from the refreshToken body field.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-006',
      },
      {
        path: 'settings.mfa.recovery',
        absentMeans: 'No recovery: RecoveryService is not built.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-007',
      },
      {
        path: 'settings.mfa.recovery.otp',
        absentMeans:
          'The shipped passcode settings; one given replaces them whole.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-009',
      },
      {
        path: 'settings.mfa.verify',
        absentMeans: 'No verification: VerifyService is not built.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-008',
      },
      {
        path: 'settings.mfa.verify.otp',
        absentMeans:
          'The shipped passcode settings; one given replaces them whole.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-009',
      },
      {
        path: 'settings.guards.enable',
        absentMeans: 'Guards are on.',
        classification: 'override',
        entry: 'AUTHN-OVR-001',
      },
      {
        path: 'settings.guards.disable',
        absentMeans: 'No call turns a guard off.',
        classification: 'override',
        entry: 'AUTHN-OVR-002',
      },
      {
        path: 'appGuard',
        absentMeans:
          'JwtGuard is the application-wide guard when settings.strategies.jwt ' +
          'is set.',
        classification: 'override',
        entry: 'AUTHN-OVR-003',
      },
      {
        path: 'guards',
        absentMeans:
          'No provider guards: a route using AuthRouterGuard fails to start.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-012',
      },
      {
        path: 'ports.user',
        absentMeans:
          'No user port: a feature that needs it refuses at startup, and ' +
          'token validation refuses.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-013',
      },
      {
        path: 'ports.password',
        absentMeans:
          'No password port: a feature that needs it refuses at startup.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-013',
      },
      {
        path: 'ports.otp',
        absentMeans:
          'No passcode port: a feature that needs it refuses at startup.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-013',
      },
      {
        path: 'ports.recoveryNotification',
        absentMeans: 'No recovery mail port: recovery refuses at startup.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-013',
      },
      {
        path: 'ports.verifyNotification',
        absentMeans:
          'No verification mail port: verification refuses at startup.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-013',
      },
      {
        path: 'ports.jwt',
        absentMeans: 'The built-in JWT commands and queries.',
        classification: 'feature-switch',
        entry: 'AUTHN-FEAT-014',
      },
    ],
  },
  ports: [],
  adapterSlots: [],
});
