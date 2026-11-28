# @concepta/nestjs-authentication manifest lock

Generated from the manifest and the test results. Do not edit.

## AUTHN-FEAT-001

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-024
- statement: sha256:5731c2b2dbfc
- covers:
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > forRoot > module should be loaded

## AUTHN-FEAT-002

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-001, AUTHN-SEC-015, AUTHN-SEC-016, AUTHN-SEC-017
- statement: sha256:c0f06b082321
- covers:
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > forRootAsync > should isolate TEMP secrets from global secrets - cross-verification should fail

## AUTHN-FEAT-003

- kind: FEAT · status: observed
- boundedBy: AUTHN-SEC-019, AUTHN-SEC-021, AUTHN-SEC-047, AUTHN-SEC-048, AUTHN-SEC-054
- statement: sha256:85a3d44b5abf
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > GET /user/status > should return 200 when bearer token is valid

## AUTHN-FEAT-004

- kind: FEAT · status: observed
- boundedBy: AUTHN-SEC-001, AUTHN-SEC-003, AUTHN-SEC-004, AUTHN-SEC-005, AUTHN-SEC-051
- statement: sha256:ee796e286613
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login success

## AUTHN-FEAT-005

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-005, AUTHN-SEC-001
- statement: sha256:13a764eb75ef
- covers:
  - packages/nestjs-authentication/src/domain/policies/__tests__/local-strategy.policy.spec.ts › LocalStrategyPolicy > should create with provided settings

## AUTHN-FEAT-006

- kind: FEAT · status: observed
- boundedBy: AUTHN-SEC-017, AUTHN-SEC-022, AUTHN-SEC-023, AUTHN-SEC-049, AUTHN-SEC-050
- statement: sha256:5146015b0ab3
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.controller.e2e-spec.ts › RefreshController (e2e) > POST /token/refresh > should return 201 with new tokens when refresh token is valid

## AUTHN-FEAT-007

- kind: FEAT · status: observed
- boundedBy: AUTHN-SEC-024, AUTHN-SEC-025, AUTHN-SEC-026, AUTHN-SEC-027, AUTHN-SEC-028, AUTHN-SEC-052
- statement: sha256:f6ffe9f88385
- covers:
  - packages/nestjs-authentication/src/application/services/recovery/__tests__/recovery.service.spec.ts › RecoveryService > updatePassword > should update password

## AUTHN-FEAT-008

- kind: FEAT · status: observed
- boundedBy: AUTHN-SEC-024, AUTHN-SEC-025, AUTHN-SEC-028, AUTHN-SEC-029, AUTHN-SEC-030, AUTHN-SEC-053
- statement: sha256:352e77ae2ef8
- covers:
  - packages/nestjs-authentication/src/application/services/verify/__tests__/verify.service.spec.ts › VerifyService > confirmUser > should confirm user

## AUTHN-FEAT-009

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-002, AUTHN-INV-022, AUTHN-SEC-028
- statement: sha256:0243c9a3b7fa
- covers:
  - packages/nestjs-authentication/src/domain/policies/__tests__/recovery.policy.spec.ts › RecoveryPolicy > should use provided OTP optional values

## AUTHN-FEAT-010

- kind: FEAT · status: observed
- boundedBy: AUTHN-SEC-034, AUTHN-SEC-035, AUTHN-SEC-055, AUTHN-SEC-056
- statement: sha256:36c4823622bb
- covers:
  - packages/nestjs-authentication/src/domain/policies/__tests__/guards.policy.spec.ts › GuardsPolicy > should apply provided enable flag

## AUTHN-FEAT-011

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-018, AUTHN-INV-019, AUTHN-INV-020, AUTHN-SEC-054, AUTHN-SEC-066
- statement: sha256:5fbe9db36219
- covers:
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should register the appGuard instance itself, not one built for it

## AUTHN-FEAT-012

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-012, AUTHN-SEC-040, AUTHN-SEC-044, AUTHN-SEC-045, AUTHN-SEC-046
- statement: sha256:f9dc083a94da
- covers:
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/router.controller.e2e-spec.ts › RouterController (e2e) > login > should call the Auth Router guard and return successfully when provider is specified

## AUTHN-FEAT-013

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-003, AUTHN-INV-004
- statement: sha256:a822fc6fb8de
- covers:
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > AuthenticationModule.forRoot with ports.user/ports.password (local strategy) > resolves UserPort and PasswordPort from ports config instead of null

## AUTHN-FEAT-014

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-023
- statement: sha256:3cabeb0fcbd9
- covers:
  - packages/nestjs-authentication/src/__tests__/module-wiring.spec.ts › module wiring > replaces the JWT messages key by key with ports.jwt

## AUTHN-FEAT-015

- kind: FEAT · status: rejected · decidedIn: AUTHN-DEC-009
- statement: sha256:9063dfdb19fe
- covers: none

## AUTHN-FEAT-016

- kind: FEAT · status: observed
- boundedBy: AUTHN-SEC-031, AUTHN-SEC-032, AUTHN-SEC-038, AUTHN-SEC-041, AUTHN-SEC-042
- statement: sha256:67e7785386b7
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > should use PassportAuthGuard for Express

## AUTHN-FEAT-017

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-013, AUTHN-SEC-032, AUTHN-SEC-033, AUTHN-SEC-036, AUTHN-SEC-037
- statement: sha256:efdc0c054441
- covers:
  - packages/nestjs-authentication/src/infrastructure/decorators/__tests__/auth-public.decorator.spec.ts › AuthPublic > should mark optional authentication

## AUTHN-FEAT-018

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-014
- statement: sha256:6629b78cad05
- covers:
  - packages/nestjs-authentication/src/infrastructure/decorators/__tests__/is-auth-public.util.spec.ts › isAuthPublic > should return true when the given target is decorated with @AuthPublic()

## AUTHN-FEAT-019

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-015
- statement: sha256:59ff629d4838
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > flags a route no authentication guard runs on

## AUTHN-FEAT-020

- kind: FEAT · status: observed
- boundedBy: AUTHN-SEC-041, AUTHN-SEC-043
- statement: sha256:a862d8e0b0c3
- covers:
  - packages/nestjs-authentication/src/infrastructure/decorators/__tests__/auth-user.decorator.spec.ts › AuthUser > should return the user from the AuthUserCtx overlay

## AUTHN-FEAT-021

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-008, AUTHN-INV-009, AUTHN-SEC-041
- statement: sha256:1e41748cf43a
- covers:
  - packages/nestjs-authentication/src/gateways/__tests__/auth-user-context.overlay.spec.ts › AuthUserContextOverlay > should define AuthUserCtx with user from request

## AUTHN-FEAT-022

- kind: FEAT · status: observed
- boundedBy: AUTHN-SEC-014, AUTHN-SEC-016, AUTHN-SEC-017, AUTHN-SEC-018
- statement: sha256:656bb96d58b5
- covers:
  - packages/nestjs-authentication/src/infrastructure/jwt/__tests__/jwt.service.spec.ts › JwtService > signAccessToken > should sign with JWT claims from token

## AUTHN-FEAT-023

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-010, AUTHN-INV-011
- statement: sha256:10744ffd7c15
- covers:
  - packages/nestjs-authentication/src/infrastructure/passport/__tests__/own-strategy.e2e-spec.ts › a JWT strategy built from the building blocks (e2e) > refuses a caller with no token, or a token the module does not verify
  - packages/nestjs-authentication/src/infrastructure/passport/__tests__/own-strategy.e2e-spec.ts › a JWT strategy built from the building blocks (e2e) > signs a caller in through the module’s token verification

## AUTHN-FEAT-024

- kind: FEAT · status: observed
- statement: sha256:4382288a8a29
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/local/schemas/__tests__/local-login.schema.spec.ts › localLoginSchema > accepts a valid login payload

## AUTHN-FEAT-025

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-006, AUTHN-SEC-014, AUTHN-SEC-015
- statement: sha256:339bba957e52
- covers:
  - packages/nestjs-authentication/src/application/commands/handlers/__tests__/issue-authenticated-response.handler.spec.ts › IssueAuthenticatedResponseHandler > should return response with accessToken and refreshToken

## AUTHN-FEAT-026

- kind: FEAT · status: observed
- boundedBy: AUTHN-SEC-009, AUTHN-SEC-010, AUTHN-SEC-011, AUTHN-SEC-012, AUTHN-SEC-013
- statement: sha256:cf75170563d2
- covers:
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-token.handler.spec.ts › ValidateTokenHandler > with UserPort > should return true when user is found

## AUTHN-FEAT-027

- kind: FEAT · status: observed
- boundedBy: AUTHN-INV-006, AUTHN-INV-007
- statement: sha256:d2d7d219819c
- covers:
  - packages/nestjs-authentication/src/domain/aggregates/__tests__/token.aggregate.spec.ts › Token > create > should apply TokenIssuedEvent

## AUTHN-FEAT-028

- kind: FEAT · status: observed
- boundedBy: AUTHN-SEC-056, AUTHN-SEC-057, AUTHN-SEC-058, AUTHN-SEC-059, AUTHN-SEC-060, AUTHN-SEC-061, AUTHN-SEC-062
- statement: sha256:8297fe1f0189
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > passes every route when an authentication guard runs globally

## AUTHN-FEAT-029

- kind: FEAT · status: observed
- statement: sha256:5818d778a743
- covers:
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/oauth-auth-params.util.spec.ts › processOAuthParams > when all parameters are provided > should process all parameters correctly

## AUTHN-FEAT-030

- kind: FEAT · status: observed
- statement: sha256:aa55eb986904
- covers:
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthRouterAuthenticationFailedExcepti…' has errorCode='AUTH_ROUTER_AUTHENTICATION_FAILED_ERR…'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthRouterConfigNotAvailableException' has errorCode='AUTH_ROUTER_CONFIG_NOT_AVAILABLE_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthRouterException (default)' has errorCode='AUTH_ROUTER_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthRouterGuardInvalidException' has errorCode='AUTH_ROUTER_GUARD_INVALID_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthRouterProviderMissingException' has errorCode='AUTH_ROUTER_PROVIDER_MISSING_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthRouterProviderNotSupportedExcepti…' has errorCode='AUTH_ROUTER_PROVIDER_NOT_SUPPORTED_ER…'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthTransportUnsupportedException' has errorCode='AUTH_TRANSPORT_UNSUPPORTED_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthUserConflictException' has errorCode='AUTH_USER_CONFLICT_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthenticationAccessTokenException' has errorCode='AUTHENTICATION_ACCESS_TOKEN_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthenticationEmailException' has errorCode='AUTHENTICATION_EMAIL_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthenticationException (default)' has errorCode='AUTHENTICATION_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthenticationFeatureConfigException' has errorCode='AUTHENTICATION_FEATURE_CONFIG_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthenticationRefreshTokenException' has errorCode='AUTHENTICATION_REFRESH_TOKEN_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthenticationStrategyRegistrationExc…' has errorCode='AUTHENTICATION_STRATEGY_REGISTRATION_…'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AuthenticationUserPortRequiredExcepti…' has errorCode='AUTHENTICATION_USER_PORT_REQUIRED_ERR…'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'JwtAuthenticationException (default)' has errorCode='AUTH_JWT_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'JwtException (default)' has errorCode='JWT_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'JwtSharedKeyException' has errorCode='AUTHENTICATION_JWT_SHARED_KEY_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'JwtUnauthorizedException' has errorCode='AUTH_JWT_UNAUTHORIZED_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'JwtVerifyException' has errorCode='JWT_VERIFY_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'LocalException (default)' has errorCode='AUTH_LOCAL_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'LocalInvalidCredentialsException' has errorCode='AUTH_LOCAL_INVALID_CREDENTIALS_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'LocalInvalidLoginDataException' has errorCode='AUTH_LOCAL_INVALID_LOGIN_DATA_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'LocalInvalidPasswordException' has errorCode='AUTH_LOCAL_INVALID_CREDENTIALS_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'LocalUnauthorizedException (default)' has errorCode='AUTH_LOCAL_UNAUTHORIZED_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'LocalUserInactiveException' has errorCode='AUTH_LOCAL_INVALID_CREDENTIALS_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'LocalUsernameNotFoundException' has errorCode='AUTH_LOCAL_INVALID_CREDENTIALS_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RecoveryException (default)' has errorCode='AUTH_RECOVERY_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RecoveryOtpInvalidException' has errorCode='AUTH_RECOVERY_OTP_INVALID_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RefreshException (default)' has errorCode='AUTH_REFRESH_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'RefreshUnauthorizedException' has errorCode='AUTH_REFRESH_NOT_AUTHORIZED_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TokenAlreadyRevokedException' has errorCode='TOKEN_ALREADY_REVOKED_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'TokenException (default)' has errorCode='TOKEN_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'VerifyException (default)' has errorCode='AUTH_VERIFY_ERROR'
  - packages/nestjs-authentication/src/__tests__/exception-fault.spec.ts › exception fault classification > 'VerifyOtpInvalidException' has errorCode='AUTH_VERIFY_OTP_INVALID_ERROR'

## AUTHN-FEAT-031

- kind: FEAT · status: accepted · decidedIn: AUTHN-DEC-010
- statement: sha256:7a7faba64c85
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > should use PassportAuthGuard for Express
  - packages/nestjs-authentication/src/infrastructure/passport/__tests__/passport-strategy.factory.spec.ts › PassportStrategyFactory > should return a strategy configured for Express

## AUTHN-INV-001

- kind: INV · status: observed
- statement: sha256:e0e8f2cd13d6
- covers:
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > security warnings > should warn when access expiresIn is not set
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > security warnings > should warn when access secret is shorter than 32 characters

## AUTHN-INV-002

- kind: INV · status: observed
- statement: sha256:c06d836a0c28
- covers:
  - packages/nestjs-authentication/src/domain/policies/__tests__/recovery.policy.spec.ts › RecoveryPolicy > an unlimited rate > does not warn when both are set
  - packages/nestjs-authentication/src/domain/policies/__tests__/recovery.policy.spec.ts › RecoveryPolicy > an unlimited rate > warns with 'rateSeconds' absent
  - packages/nestjs-authentication/src/domain/policies/__tests__/recovery.policy.spec.ts › RecoveryPolicy > an unlimited rate > warns with 'rateThreshold' absent
  - packages/nestjs-authentication/src/domain/policies/__tests__/recovery.policy.spec.ts › RecoveryPolicy > an unlimited rate > warns with rateSeconds +0 and rateThreshold +0
  - packages/nestjs-authentication/src/domain/policies/__tests__/recovery.policy.spec.ts › RecoveryPolicy > an unlimited rate > warns with rateSeconds +0 and rateThreshold 5
  - packages/nestjs-authentication/src/domain/policies/__tests__/recovery.policy.spec.ts › RecoveryPolicy > an unlimited rate > warns with rateSeconds 60 and rateThreshold +0

## AUTHN-INV-003

- kind: INV · status: observed
- statement: sha256:07d8b285db19
- covers:
  - packages/nestjs-authentication/src/domain/ports/__tests__/recovery-notification.port.spec.ts › RecoveryNotificationPort > sendRecoverLogin > should publish a NotificationSendFailedEvent when the command fails

## AUTHN-INV-004

- kind: INV · status: observed
- statement: sha256:fea95942bd8f
- covers:
  - packages/nestjs-authentication/src/domain/ports/__tests__/jwt.port.spec.ts › JwtPort > signAccessToken > should dispatch SignAccessTokenCommand via commandBus

## AUTHN-INV-005

- kind: INV · status: observed
- statement: sha256:1e2bf6b8d66b
- covers:
  - packages/nestjs-authentication/src/domain/policies/__tests__/local-strategy.policy.spec.ts › LocalStrategyPolicy > should create with default values

## AUTHN-INV-006

- kind: INV · status: observed
- statement: sha256:3e1ac4dd0e1e
- covers:
  - packages/nestjs-authentication/src/application/commands/handlers/__tests__/issue-authenticated-response.handler.spec.ts › IssueAuthenticatedResponseHandler > should share one correlationId/causationId across access and refresh token events

## AUTHN-INV-007

- kind: INV · status: observed
- statement: sha256:b3dd573ba137
- covers:
  - packages/nestjs-authentication/src/domain/aggregates/__tests__/token.aggregate.spec.ts › Token > revoke > should throw TokenAlreadyRevokedException on double revoke

## AUTHN-INV-008

- kind: INV · status: observed
- statement: sha256:25738e1793d2
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > the authenticated user > defines no user when authentication lets a call through without one

## AUTHN-INV-009

- kind: INV · status: observed
- statement: sha256:ca0bab95f7db
- covers:
  - packages/nestjs-authentication/src/gateways/__tests__/auth-user-context.overlay.spec.ts › AuthUserContextOverlay > should be idempotent when attached twice

## AUTHN-INV-010

- kind: INV · status: observed
- statement: sha256:b618b9ded675
- covers:
  - packages/nestjs-authentication/src/infrastructure/passport/__tests__/jwt-passport.strategy.passport.spec.ts › JwtPassportStrategy under Passport > fails a request with no token with a 401
  - packages/nestjs-authentication/src/infrastructure/passport/__tests__/jwt-passport.strategy.passport.spec.ts › JwtPassportStrategy under Passport > turns a verification that throws into JwtVerifyException

## AUTHN-INV-011

- kind: INV · status: observed
- statement: sha256:8c98e307f0c2
- covers:
  - packages/nestjs-authentication/src/infrastructure/passport/utils/__tests__/create-verify-token-callback.util.spec.ts › createVerifyTokenCallback > when type is 'access' > should verify via verifyAccessToken and invoke done with decoded token
  - packages/nestjs-authentication/src/infrastructure/passport/utils/__tests__/create-verify-token-callback.util.spec.ts › createVerifyTokenCallback > when type is 'refresh' > should verify via verifyRefreshToken and invoke done with decoded token

## AUTHN-INV-012

- kind: INV · status: observed
- statement: sha256:e2b3926770f6
- covers:
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Guards Configuration Validation > should throw AuthRouterConfigNotAvailableException when guards record is not found

## AUTHN-INV-013

- kind: INV · status: observed
- statement: sha256:4f98da22fdfe
- covers:
  - packages/nestjs-authentication/src/infrastructure/decorators/__tests__/auth-public.decorator.spec.ts › AuthPublic > should set metadata to disable guards (method-level)

## AUTHN-INV-014

- kind: INV · status: observed
- statement: sha256:f80f8061633c
- covers:
  - packages/nestjs-authentication/src/infrastructure/decorators/__tests__/is-auth-public.util.spec.ts › isAuthPublic > should check every given target, not just the first

## AUTHN-INV-015

- kind: INV · status: observed
- statement: sha256:f1da0720eeb3
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > flags a route no authentication guard runs on

## AUTHN-INV-016

- kind: INV · status: observed
- statement: sha256:351f316bc18d
- covers:
  - packages/nestjs-authentication/src/__tests__/registration.e2e-spec.ts › local sign-in without a login schema (e2e) > fails every sign-in with a 500

## AUTHN-INV-017

- kind: INV · status: observed
- statement: sha256:619738c1ef4f
- covers:
  - packages/nestjs-authentication/src/__tests__/module-wiring.spec.ts › module wiring > builds no strategy or service whose settings key is absent

## AUTHN-INV-018

- kind: INV · status: observed
- statement: sha256:a81fec5a614b
- covers:
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should register no global guard when appGuard is false

## AUTHN-INV-019

- kind: INV · status: observed
- statement: sha256:3bd97ee22d7e
- covers:
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should register the appGuard instance itself, not one built for it

## AUTHN-INV-020

- kind: INV · status: observed
- statement: sha256:aaecb6d267c1
- covers:
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should register no global guard with 'no jwt strategy' and 'appGuard false'
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should register no global guard with 'no jwt strategy' and 'no appGuard'
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should register no global guard with 'no settings' and 'appGuard false'
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should register no global guard with 'no settings' and 'no appGuard'
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should register no global guard with 'no strategies' and 'appGuard false'
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should register no global guard with 'no strategies' and 'no appGuard'

## AUTHN-INV-021

- kind: INV · status: observed
- statement: sha256:efb4ba567d06
- covers:
  - packages/nestjs-authentication/src/__tests__/fault-override.spec.ts › fault is overridable via options, not silently discarded > AuthenticationFeatureConfigException accepts fault: client

## AUTHN-INV-022

- kind: INV · status: observed
- statement: sha256:9eda7dec63f7
- covers:
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/passcode-settings.spec.ts › passcode settings > keeps every default the app does not give
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/passcode-settings.spec.ts › passcode settings > keeps the rate limit when the app gives a whole passcode object without it

## AUTHN-INV-023

- kind: INV · status: observed
- statement: sha256:9be5e67e3ca6
- covers:
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > forRoot > module should be loaded
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > forRoot > takes no token port settings

## AUTHN-INV-024

- kind: INV · status: observed
- statement: sha256:b217e17f732c
- covers:
  - packages/nestjs-authentication/src/__tests__/registration.e2e-spec.ts › a register() registration (e2e) > adds the application-wide JWT guard with settings.strategies.jwt
  - packages/nestjs-authentication/src/__tests__/registration.e2e-spec.ts › a register() registration (e2e) > adds the requireAuth rule to the route audit
  - packages/nestjs-authentication/src/__tests__/registration.e2e-spec.ts › a register() registration (e2e) > adds the user overlay to routes outside its module

## AUTHN-OVR-001

- kind: OVR · status: accepted · decidedIn: AUTHN-DEC-007
- statement: sha256:31ced28dbf53
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > should always activate if guards are disabled globally

## AUTHN-OVR-002

- kind: OVR · status: accepted · decidedIn: AUTHN-DEC-007
- statement: sha256:7fc08a7dce5c
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > should respect guards.disable callback

## AUTHN-OVR-003

- kind: OVR · status: accepted · decidedIn: AUTHN-DEC-007
- statement: sha256:333dac9c2fb7
- covers:
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should register no global guard when appGuard is false
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should register the appGuard instance itself, not one built for it

## AUTHN-SEC-001

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:1ead14980856
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login numeric password
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login numeric username
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login refuses 'a body loginSchema refuses' before any user is looked up
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login refuses a body loginSchema refuses with its own code
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.strategy.spec.ts › LocalStrategy > validate > should throw BadRequest when login schema validation fails

## AUTHN-SEC-002

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:189b43dadef3
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login empty password
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login empty username
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login refuses 'an empty password' before any user is looked up

## AUTHN-SEC-003

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-002
- statement: sha256:694bdf9648b9
- covers:
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > the refusal code > asks the password port for an unknown username, naming no user
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > the refusal code > sends the one code for 'a wrong password', logged as its own class
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > the refusal code > sends the one code for 'an inactive user', logged as its own class
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > the refusal code > sends the one code for 'an unknown username', logged as its own class
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > validateUser > should throw an error if no user is found for the given username
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login sends the same response for every refused cause
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login username not found

## AUTHN-SEC-004

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-002
- statement: sha256:fdfd2766d720
- covers:
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > the refusal code > checks the password before whether the user is active
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > the refusal code > sends the one code for 'a wrong password', logged as its own class
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > the refusal code > sends the one code for 'an inactive user', logged as its own class
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > the refusal code > sends the one code for 'an unknown username', logged as its own class
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > validateUser > should throw an error if the user is inactive
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login sends the same response for every refused cause

## AUTHN-SEC-005

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-002
- statement: sha256:f7d0dc769140
- covers:
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > the refusal code > sends the one code for 'a wrong password', logged as its own class
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > the refusal code > sends the one code for 'an inactive user', logged as its own class
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > the refusal code > sends the one code for 'an unknown username', logged as its own class
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > validateUser > should throw an error if the password is invalid
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login sends the same response for every refused cause
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.strategy.spec.ts › LocalStrategy > validate > should be invalid on passwordPort.validate

## AUTHN-SEC-006

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:8b58e8b190cb
- covers:
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > validateUser > should return the user if the user is found, active, and the password is valid
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login signs in the user the user port returned
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login success

## AUTHN-SEC-007

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:53ca337dd9ac
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login with a failing user lookup
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.strategy.spec.ts › LocalStrategy > validate > should fail with internal server error

## AUTHN-SEC-008

- kind: SEC · status: rejected · decidedIn: AUTHN-DEC-014
- statement: sha256:6646f4bbff1f
- covers: none

## AUTHN-SEC-009

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:8df07b2110b5
- covers:
  - packages/nestjs-authentication/src/__tests__/tokens.spec.ts › the token queries without a user port > refuses before verifying anything
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-and-verify-access-token.handler.spec.ts › ValidateAndVerifyAccessTokenHandler > without UserPort > refuses to validate, rather than accepting every signed token
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-and-verify-refresh-token.handler.spec.ts › ValidateAndVerifyRefreshTokenHandler > without UserPort > refuses to validate, rather than accepting every signed token
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-token.handler.spec.ts › ValidateTokenHandler > without UserPort > refuses to validate, rather than accepting every signed token

## AUTHN-SEC-010

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:15e781629556
- covers:
  - packages/nestjs-authentication/src/__tests__/tokens.spec.ts › issuing and checking tokens > verifies each query with its own type: the other type fails it
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-and-verify-access-token.handler.spec.ts › ValidateAndVerifyAccessTokenHandler > with UserPort > should throw when JWT verify fails
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-and-verify-refresh-token.handler.spec.ts › ValidateAndVerifyRefreshTokenHandler > with UserPort > should throw when JWT verify fails

## AUTHN-SEC-011

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:8a67ad7966f5
- covers:
  - packages/nestjs-authentication/src/__tests__/tokens.spec.ts › issuing and checking tokens > refuses a verified token whose user is 'not found'
  - packages/nestjs-authentication/src/__tests__/tokens.spec.ts › issuing and checking tokens > refuses a verified token whose user is 'turned off'
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-and-verify-access-token.handler.spec.ts › ValidateAndVerifyAccessTokenHandler > with UserPort > should throw AuthenticationAccessTokenException when user is not found

## AUTHN-SEC-012

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:0439cc8cfb75
- covers:
  - packages/nestjs-authentication/src/__tests__/tokens.spec.ts › issuing and checking tokens > refuses a verified token whose user is 'not found'
  - packages/nestjs-authentication/src/__tests__/tokens.spec.ts › issuing and checking tokens > refuses a verified token whose user is 'turned off'
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-and-verify-refresh-token.handler.spec.ts › ValidateAndVerifyRefreshTokenHandler > with UserPort > should throw AuthenticationRefreshTokenException when user is not found

## AUTHN-SEC-013

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:fe502e95a3ce
- covers:
  - packages/nestjs-authentication/src/__tests__/tokens.spec.ts › issuing and checking tokens > answers false for 'a sub that is not a string'
  - packages/nestjs-authentication/src/__tests__/tokens.spec.ts › issuing and checking tokens > answers false for 'a user not found'
  - packages/nestjs-authentication/src/__tests__/tokens.spec.ts › issuing and checking tokens > answers false for 'a user turned off'
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-token.handler.spec.ts › ValidateTokenHandler > with UserPort > should return false when sub is not a string
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-token.handler.spec.ts › ValidateTokenHandler > with UserPort > should return false when user is not found

## AUTHN-SEC-014

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:9590e97efce3
- covers:
  - packages/nestjs-authentication/src/__tests__/tokens.spec.ts › issuing and checking tokens > issues a token with the subject, a fresh id, its issue time and expiry, signed by its type
  - packages/nestjs-authentication/src/application/commands/handlers/__tests__/issue-authenticated-response.handler.spec.ts › IssueAuthenticatedResponseHandler > should sign access token with an access-type Token aggregate
  - packages/nestjs-authentication/src/application/commands/handlers/__tests__/issue-authenticated-response.handler.spec.ts › IssueAuthenticatedResponseHandler > should sign refresh token with a refresh-type Token aggregate
  - packages/nestjs-authentication/src/infrastructure/jwt/__tests__/jwt.service.spec.ts › JwtService > signAccessToken > should sign with JWT claims from token

## AUTHN-SEC-015

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:3b07f565376b
- covers:
  - packages/nestjs-authentication/src/__tests__/tokens.spec.ts › token lifetimes > sets the expiry from 'a duration'
  - packages/nestjs-authentication/src/__tests__/tokens.spec.ts › token lifetimes > sets the expiry from 'a number of seconds'
  - packages/nestjs-authentication/src/__tests__/tokens.spec.ts › token lifetimes > sets the expiry from 'none, an hour and a day'
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > getAccessExpiry > should default to 1 hour when expiresIn is not set
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > getAccessExpiry > should multiply numeric expiresIn by 1000 (seconds)
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > getAccessExpiry > should parse string expiresIn via ms()
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > getRefreshExpiry > should default to 24 hours when expiresIn is not set

## AUTHN-SEC-016

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-004
- statement: sha256:de47fbb3bc12
- covers:
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > forRootAsync > should isolate TEMP secrets from global secrets - cross-verification should fail
  - packages/nestjs-authentication/src/infrastructure/jwt/__tests__/jwt.service.spec.ts › JwtService > the token type > accepts each token as its own type
  - packages/nestjs-authentication/src/infrastructure/jwt/__tests__/jwt.service.spec.ts › JwtService > the token type > refuses a refresh token as an access token, whatever the keys
  - packages/nestjs-authentication/src/infrastructure/jwt/__tests__/jwt.service.spec.ts › JwtService > the token type > refuses a token with no type, on either side
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > GET /user/status > should return 401 when token is signed with wrong secret

## AUTHN-SEC-017

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-004
- statement: sha256:d1e61a22ae13
- covers:
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > forRootAsync > should isolate TEMP secrets from global secrets - cross-verification should fail
  - packages/nestjs-authentication/src/infrastructure/jwt/__tests__/jwt.service.spec.ts › JwtService > the token type > accepts each token as its own type
  - packages/nestjs-authentication/src/infrastructure/jwt/__tests__/jwt.service.spec.ts › JwtService > the token type > refuses a token with no type, on either side
  - packages/nestjs-authentication/src/infrastructure/jwt/__tests__/jwt.service.spec.ts › JwtService > the token type > refuses an access token as a refresh token, whatever the keys
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.controller.e2e-spec.ts › RefreshController (e2e) > POST /token/refresh > should return 401 when refresh token is signed with wrong secret

## AUTHN-SEC-018

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:a2c88d2727ba
- covers:
  - packages/nestjs-authentication/src/__tests__/tokens.spec.ts › issuing and checking tokens > refuses an expired token
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > GET /user/status > should send the same refusal for every cause
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.controller.e2e-spec.ts › RefreshController (e2e) > POST /token/refresh > should send the same refusal for every cause

## AUTHN-SEC-019

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-017
- statement: sha256:f1beafb5e4e2
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/guards.e2e-spec.ts › guards (e2e) > two guards on one call > looks the user up with the call’s own context
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > GET /user/status > should refuse a token issued before its user was turned off
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > GET /user/status > should return 200 when bearer token is valid
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.strategy.spec.ts › JwtStrategy > validate > should throw error

## AUTHN-SEC-020

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:4610cd8647f2
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > a failing user lookup > is refused with a 401 on a guarded route

## AUTHN-SEC-021

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:fb6f971d30b9
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > GET /user/status > should return 401 when bearer token is invalid
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > GET /user/status > should return 401 when no Authorization header is present
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > GET /user/status > should return 401 when token is signed with wrong secret
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > GET /user/status > should send the same refusal for every cause

## AUTHN-SEC-022

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:49e8c5b760cc
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.controller.e2e-spec.ts › RefreshController (e2e) > POST /token/refresh > should return 401 when refresh token is invalid
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.controller.e2e-spec.ts › RefreshController (e2e) > POST /token/refresh > should return 401 when refresh token is signed with wrong secret
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.controller.e2e-spec.ts › RefreshController (e2e) > POST /token/refresh > should send the same refusal for every cause

## AUTHN-SEC-023

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-013
- statement: sha256:f7cc74562387
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.controller.e2e-spec.ts › RefreshController (e2e) > POST /token/refresh > should refuse a refresh token issued before its user was 'removed'
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.controller.e2e-spec.ts › RefreshController (e2e) > POST /token/refresh > should refuse a refresh token issued before its user was 'turned off'
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.strategy.spec.ts › RefreshStrategy > validate > should throw UnauthorizedException

## AUTHN-SEC-024

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-005
- statement: sha256:d2023114f1ac
- covers:
  - packages/nestjs-authentication/src/application/services/recovery/__tests__/recovery.service.spec.ts › RecoveryService > recoverPassword > sends nothing and refuses nothing for a known email past its limit
  - packages/nestjs-authentication/src/application/services/verify/__tests__/verify.service.spec.ts › VerifyService > send > sends nothing and refuses nothing for a known email past its limit
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcode-rate-limit.e2e-spec.ts › passcode requests past the rate limit (e2e) > answers 'password recovery' for a limited email with the same status and body
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcode-rate-limit.e2e-spec.ts › passcode requests past the rate limit (e2e) > answers 'verification' for a limited email with the same status and body
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > answers 'login recovery' for an unknown email as for a known one, sending and creating nothing
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > answers 'password recovery' for an unknown email as for a known one, sending and creating nothing
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > answers 'verification' for an unknown email as for a known one, sending and creating nothing

## AUTHN-SEC-025

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-015
- statement: sha256:64eaf866996f
- covers:
  - packages/nestjs-authentication/src/application/services/recovery/__tests__/recovery.service.spec.ts › RecoveryService > recoverPassword > should send password recovery
  - packages/nestjs-authentication/src/application/services/verify/__tests__/verify.service.spec.ts › VerifyService > send > should send passcode verify
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > creates the 'password recovery' passcode for the user the email names and sends it only there
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > creates the 'verification' passcode for the user the email names and sends it only there

## AUTHN-SEC-026

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-015
- statement: sha256:9bb80d0c8312
- covers:
  - packages/nestjs-authentication/src/application/services/recovery/__tests__/recovery.service.spec.ts › RecoveryService > updatePassword > should call password port setPassword
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > sets no password for 'a passcode that does not validate'
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > sets no password for 'a passcode whose user is gone'
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > sets the new password for the passcode’s user only

## AUTHN-SEC-027

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-015
- statement: sha256:9d2962add7f6
- covers:
  - packages/nestjs-authentication/src/application/services/recovery/__tests__/recovery.service.spec.ts › RecoveryService > updatePassword > should send success email
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > notifies the user and clears their recovery passcodes, and no one else’s

## AUTHN-SEC-028

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-015
- statement: sha256:78cc8ecab829
- covers:
  - packages/nestjs-authentication/src/application/services/recovery/__tests__/recovery.service.spec.ts › RecoveryService > updatePassword > uses the passcode up in one call, and clears only its own user’s
  - packages/nestjs-authentication/src/application/services/recovery/__tests__/recovery.service.spec.ts › RecoveryService > validatePasscode > should call otp validator
  - packages/nestjs-authentication/src/application/services/verify/__tests__/verify.service.spec.ts › VerifyService > confirmUser > uses the passcode up in one call, and clears only its own user’s
  - packages/nestjs-authentication/src/application/services/verify/__tests__/verify.service.spec.ts › VerifyService > validatePasscode > should call otp validator
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > asks the OTP port with its own namespace and category for 'a confirmation'
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > asks the OTP port with its own namespace and category for 'a password update'
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > refuses 'a recovery passcode for a confirmation'
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > refuses 'a verification passcode for a passwor…'
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > refuses a passcode of its own category in another namespace

## AUTHN-SEC-029

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-015
- statement: sha256:646cc7ef5c85
- covers:
  - packages/nestjs-authentication/src/application/services/verify/__tests__/verify.service.spec.ts › VerifyService > confirmUser > should fail to confirm user
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > refuses to confirm with 'a passcode that does not validate'
  - packages/nestjs-authentication/src/infrastructure/mfa/__tests__/passcodes.e2e-spec.ts › passcode flows (e2e) > refuses to confirm with 'a passcode whose confirmation finds n…'

## AUTHN-SEC-030

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-006
- statement: sha256:29acdaa2e2d1
- covers:
  - packages/nestjs-authentication/src/application/services/verify/__tests__/verify.service.spec.ts › VerifyService > confirmUser > asks the user port to confirm the passcode’s user, and sets nothing
  - packages/nestjs-authentication/src/application/services/verify/__tests__/verify.service.spec.ts › VerifyService > confirmUser > confirms nobody when the app handles no confirm command

## AUTHN-SEC-031

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-016
- statement: sha256:39c62966b597
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > should authenticate even with guards disabled when built without canDisable
  - packages/nestjs-authentication/src/infrastructure/__tests__/guards.e2e-spec.ts › guards (e2e) > a guard built without canDisable > authenticates a public route 'by default'
  - packages/nestjs-authentication/src/infrastructure/__tests__/guards.e2e-spec.ts › guards (e2e) > a guard built without canDisable > authenticates a public route 'with a disable callback'
  - packages/nestjs-authentication/src/infrastructure/__tests__/guards.e2e-spec.ts › guards (e2e) > a guard built without canDisable > authenticates a public route 'with guards turned off'
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.controller.e2e-spec.ts › RefreshController (e2e) > POST /token/refresh > should return 401 when refresh token is invalid

## AUTHN-SEC-032

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-016
- statement: sha256:025406b3bb6c
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/guards.e2e-spec.ts › guards (e2e) > marks > opens each route of a public controller, signing nobody in
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > @AuthPublic({ optional: true }) > leaves a plain public route without a user, token or not

## AUTHN-SEC-033

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-016
- statement: sha256:47de516d7b74
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/guards.e2e-spec.ts › guards (e2e) > marks > lets a route’s own mark win over its controller’s
  - packages/nestjs-authentication/src/infrastructure/__tests__/guards.e2e-spec.ts › guards (e2e) > marks > opens each route of a public controller, signing nobody in

## AUTHN-SEC-034

- kind: SEC · status: rejected · decidedIn: AUTHN-DEC-007
- statement: sha256:13ec77b6b127
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > should always activate if guards are disabled globally

## AUTHN-SEC-035

- kind: SEC · status: rejected · decidedIn: AUTHN-DEC-007
- statement: sha256:7fc08a7dce5c
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > should respect guards.disable callback

## AUTHN-SEC-036

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-016
- statement: sha256:386faa813d4b
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > the authenticated user > fails an optional route on any failure other than a refusal
  - packages/nestjs-authentication/src/infrastructure/__tests__/guards.e2e-spec.ts › guards (e2e) > marks > fails an optional route on an error that is not a 401
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > @AuthPublic({ optional: true }) > lets a caller with a bad token through as nobody, never 401
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > @AuthPublic({ optional: true }) > lets a caller without a token through as nobody
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > @AuthPublic({ optional: true }) > signs in a caller with a valid token
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > a failing user lookup > leaves an optional route anonymous

## AUTHN-SEC-037

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-016
- statement: sha256:dc7ef5469988
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > the authenticated user > lets a method’s plain @AuthPublic() override its controller’s optional
  - packages/nestjs-authentication/src/infrastructure/__tests__/guards.e2e-spec.ts › guards (e2e) > marks > lets a route’s plain @AuthPublic() turn off its controller’s optional

## AUTHN-SEC-038

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-016
- statement: sha256:93489a4a9e70
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > on a message handler > lets an @AuthPublic() handler through
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > on a message handler > lets an @AuthPublic({ optional: true }) handler through, signing nobody in
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > on a message handler > refuses the call, whatever the message carries

## AUTHN-SEC-039

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-016
- statement: sha256:5a0a04df3a0e
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > the authenticated user > outside HTTP > authenticates a guard that reads its own transport’s request
  - packages/nestjs-authentication/src/infrastructure/__tests__/guards.e2e-spec.ts › guards (e2e) > off HTTP > authenticates the request a guard’s getRequest returns

## AUTHN-SEC-040

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-016
- statement: sha256:cf49e5a6e819
- covers:
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > should refuse a call that is not HTTP, reading nothing
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/router.controller.e2e-spec.ts › RouterController (e2e) > refuses a call that is not HTTP before asking any provider guard

## AUTHN-SEC-041

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-016
- statement: sha256:315f9661a233
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > the authenticated user > is defined immutably by the guard that authenticates the call
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > AuthUserCtx > is defined by the guard, so a later guard sees the user

## AUTHN-SEC-042

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-016
- statement: sha256:4a958213976f
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > the authenticated user > refuses a call on which a second guard authenticates someone else
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > the authenticated user > refuses a second user when either has no id to compare
  - packages/nestjs-authentication/src/infrastructure/__tests__/guards.e2e-spec.ts › guards (e2e) > two guards on one call > refuses the call when the second 'authenticates someone else'
  - packages/nestjs-authentication/src/infrastructure/__tests__/guards.e2e-spec.ts › guards (e2e) > two guards on one call > refuses the call when the second 'authenticates someone else, on an opt…'
  - packages/nestjs-authentication/src/infrastructure/__tests__/guards.e2e-spec.ts › guards (e2e) > two guards on one call > refuses the call when the second 'signs in a user with no id'

## AUTHN-SEC-043

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-016
- statement: sha256:e7ce9bfd5be2
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/guards.e2e-spec.ts › guards (e2e) > two guards on one call > hands the handler the user the guard signed in, not request.user
  - packages/nestjs-authentication/src/infrastructure/decorators/__tests__/auth-user.decorator.spec.ts › AuthUser > should read the user via the overlay, not directly from the request
  - packages/nestjs-authentication/src/infrastructure/decorators/__tests__/auth-user.decorator.spec.ts › AuthUser > should refuse on WebSocket and leave the client untouched

## AUTHN-SEC-044

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-018
- statement: sha256:3e5a935fa426
- covers:
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Provider Validation > should throw AuthRouterProviderMissingException when provider is empty string
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Provider Validation > should throw AuthRouterProviderMissingException when provider is missing
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/router.controller.e2e-spec.ts › RouterController (e2e) > refuses 'a blank provider' with a 400
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/router.controller.e2e-spec.ts › RouterController (e2e) > refuses 'a code whose state names a blank prov…' with a 400
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/router.controller.e2e-spec.ts › RouterController (e2e) > refuses 'a code whose state names no provider' with a 400
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/router.controller.e2e-spec.ts › RouterController (e2e) > refuses 'a code with a blank provider' with a 400
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/router.controller.e2e-spec.ts › RouterController (e2e) > refuses 'a provider that is not a string' with a 400
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/router.controller.e2e-spec.ts › RouterController (e2e) > refuses 'no provider' with a 400

## AUTHN-SEC-045

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-011
- statement: sha256:ce25ffe68a6a
- covers:
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Edge Cases > should handle provider name case sensitivity
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Provider Support Validation > should refuse an unregistered provider without echoing its name
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Provider Support Validation > should refuse the inherited name __proto__ as an unregistered provider
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Provider Support Validation > should refuse the inherited name constructor as an unregistered provider
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Provider Support Validation > should refuse the inherited name hasOwnProperty as an unregistered provider
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Provider Support Validation > should refuse the inherited name toString as an unregistered provider
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Provider Support Validation > should throw AuthRouterProviderNotSupportedException when provider is not in guards record
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/router.controller.e2e-spec.ts › RouterController (e2e) > login > should send a fixed body for 'an inherited name'
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/router.controller.e2e-spec.ts › RouterController (e2e) > login > should send a fixed body for 'an unregistered provider'

## AUTHN-SEC-046

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-011
- statement: sha256:997c1eb2b9d8
- covers:
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Guard Execution Error Cases > should pass through an HttpException thrown by the delegated guard unwrapped
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Guard Execution Error Cases > should wrap 'a non-Error' from the provider guard in a generic 500
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Guard Execution Error Cases > should wrap 'an Error' from the provider guard in a generic 500
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Guard Execution Success Cases > should return false when guard returns boolean false
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Guard Instance Validation > should throw AuthRouterGuardInvalidException without echoing the provider
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/router.controller.e2e-spec.ts › RouterController (e2e) > login > should send a fixed 500 body when the provider guard fails

## AUTHN-SEC-047

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-012
- statement: sha256:81c32f3d2e55
- covers:
  - packages/nestjs-authentication/src/__tests__/startup-refusals.spec.ts › startup refusals > fails startup with 'the jwt strategy without settings.jwt'

## AUTHN-SEC-048

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-012
- statement: sha256:58d0fa75326e
- covers:
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > a sign-in strategy without a UserPort > should fail startup with the 'jwt' strategy and no ports.user

## AUTHN-SEC-049

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-012
- statement: sha256:f7a641c98932
- covers:
  - packages/nestjs-authentication/src/__tests__/startup-refusals.spec.ts › startup refusals > fails startup with 'the refresh strategy without settings…'

## AUTHN-SEC-050

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-012
- statement: sha256:205ddd5365d4
- covers:
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > a sign-in strategy without a UserPort > should fail startup with the 'refresh' strategy and no ports.user

## AUTHN-SEC-051

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-012
- statement: sha256:a5613228e15e
- covers:
  - packages/nestjs-authentication/src/__tests__/startup-refusals.spec.ts › startup refusals > fails startup with 'local sign-in without ports'
  - packages/nestjs-authentication/src/__tests__/startup-refusals.spec.ts › startup refusals > fails startup with 'local sign-in without the password po…'
  - packages/nestjs-authentication/src/__tests__/startup-refusals.spec.ts › startup refusals > fails startup with 'local sign-in without the user port'

## AUTHN-SEC-052

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-012
- statement: sha256:724b75f0d97f
- covers:
  - packages/nestjs-authentication/src/__tests__/startup-refusals.spec.ts › startup refusals > fails startup with 'recovery without the otp port'
  - packages/nestjs-authentication/src/__tests__/startup-refusals.spec.ts › startup refusals > fails startup with 'recovery without the password port'
  - packages/nestjs-authentication/src/__tests__/startup-refusals.spec.ts › startup refusals > fails startup with 'recovery without the recoveryNotifica…'
  - packages/nestjs-authentication/src/__tests__/startup-refusals.spec.ts › startup refusals > fails startup with 'recovery without the user port'

## AUTHN-SEC-053

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-012
- statement: sha256:e7891544ae9e
- covers:
  - packages/nestjs-authentication/src/__tests__/startup-refusals.spec.ts › startup refusals > fails startup with 'verification without the otp port'
  - packages/nestjs-authentication/src/__tests__/startup-refusals.spec.ts › startup refusals > fails startup with 'verification without the user port'
  - packages/nestjs-authentication/src/__tests__/startup-refusals.spec.ts › startup refusals > fails startup with 'verification without the verifyNotifi…'

## AUTHN-SEC-054

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-012
- statement: sha256:b25f5184eddf
- covers:
  - packages/nestjs-authentication/src/__tests__/app-guard.e2e-spec.ts › the application-wide JWT guard (e2e) > guards a route nobody marked
  - packages/nestjs-authentication/src/__tests__/app-guard.e2e-spec.ts › the application-wide JWT guard (e2e) > lets a route opened with @AuthPublic() through
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > in an application > starts behind the global JWT guard
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should register the default JWT guard when no appGuard is given

## AUTHN-SEC-055

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-012
- statement: sha256:fd51a74e5b53
- covers:
  - packages/nestjs-authentication/src/__tests__/app-guard.e2e-spec.ts › the application-wide JWT guard (e2e) > guards a route nobody marked
  - packages/nestjs-authentication/src/__tests__/startup-refusals.spec.ts › startup refusals > turns guards on, with no disable callback, without settings.guards
  - packages/nestjs-authentication/src/domain/policies/__tests__/guards.policy.spec.ts › GuardsPolicy > should default enable to true and disable to always-false fn

## AUTHN-SEC-056

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-018
- statement: sha256:b1eac77e913d
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.app.spec.ts › requireAuth in an application > reports once that guards are turned off
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > reports once when authentication guards are turned off

## AUTHN-SEC-057

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-018
- statement: sha256:7bc8b1b7b67b
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.app.spec.ts › requireAuth in an application > starts behind a guard given as appGuard
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > in an application > starts behind the global JWT guard
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > passes every route when an authentication guard runs globally

## AUTHN-SEC-058

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-018
- statement: sha256:08761ed2614a
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.app.spec.ts › requireAuth in an application > flags each route no authentication guard runs on
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > flags a route no authentication guard runs on

## AUTHN-SEC-059

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-018
- statement: sha256:b5e205275915
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.app.spec.ts › requireAuth in an application > reports once when no route is authenticated
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > reports once when no route is authenticated

## AUTHN-SEC-060

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-018
- statement: sha256:0788c204ead8
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.app.spec.ts › requireAuth in an application > does not count a plain-object guard because the appGuard is one
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > does not take a plain-object appGuard for every plain-object guard

## AUTHN-SEC-061

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-018
- statement: sha256:bf2c91578404
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.app.spec.ts › requireAuth in an application > exempts a route marked @AuthPublic()
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.app.spec.ts › requireAuth in an application > flags each route no authentication guard runs on
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > flags a route no authentication guard runs on
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > marks @AuthPublic() routes public for the audit

## AUTHN-SEC-062

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-018
- statement: sha256:f6f50fd134c9
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > in an application > fails to start when no authentication guard runs

## AUTHN-SEC-063

- kind: SEC · status: accepted · decidedIn: SHARED-DEC-015
- statement: sha256:23a56862de11
- covers:
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > the refusal message > names nothing for 'a wrong password'
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > the refusal message > names nothing for 'an inactive user'
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > the refusal message > names nothing for 'an unknown username'

## AUTHN-SEC-064

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-004
- statement: sha256:b2f78cef5677
- covers:
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > security warnings > refuses to start with a shared 'key pair, as one side’s private key a…'
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > security warnings > refuses to start with a shared 'private key'
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > security warnings > refuses to start with a shared 'private key, as a string and a passph…'
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > security warnings > refuses to start with a shared 'private key, as two KeyObjects of one…'
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > security warnings > refuses to start with a shared 'public key'
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > security warnings > refuses to start with a shared 'secret'
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > security warnings > refuses to start with a shared 'secret, as a string and a Buffer'
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > security warnings > starts with separate keys of each kind
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > security warnings > starts with two real key pairs, one for each side

## AUTHN-SEC-065

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-006
- statement: sha256:7947008d3a9c
- covers:
  - packages/nestjs-authentication/src/application/services/recovery/__tests__/recovery.service.spec.ts › RecoveryService > updatePassword > uses the passcode up in one call, and clears only its own user’s
  - packages/nestjs-authentication/src/application/services/verify/__tests__/verify.service.spec.ts › VerifyService > confirmUser > uses the passcode up in one call, and clears only its own user’s

## AUTHN-SEC-066

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-007
- statement: sha256:11e0f1c07356
- covers:
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > a sign-in strategy without a UserPort > should fail startup with an appGuard and no jwt strategy
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should refuse an appGuard with 'no jwt strategy'
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should refuse an appGuard with 'no settings'
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should refuse an appGuard with 'no strategies'

## AUTHN-SEC-067

- kind: SEC · status: accepted · decidedIn: AUTHN-DEC-008
- statement: sha256:de792fb9ab23
- covers:
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > strategies in more than one registration > should fail startup with 'the local strategy' in a second registration
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > strategies in more than one registration > should fail startup with 'the refresh strategy' in a second registration
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > strategies in more than one registration > should fail startup with 'the same strategy' in a second registration
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > strategies in more than one registration > should start with a second registration that configures no strategy
