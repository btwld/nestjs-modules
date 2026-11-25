# @concepta/nestjs-authentication manifest lock

Generated from the manifest and the test results. Do not edit.

## AUTHN-INV-001

- kind: INV · status: observed
- statement: sha256:41d61e4c7175
- covers:
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > security warnings > should warn when access and refresh secrets are identical

## AUTHN-INV-002

- kind: INV · status: candidate
- statement: sha256:66377fd570a6
- covers: none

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

- kind: INV · status: candidate
- statement: sha256:b618b9ded675
- covers: none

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

- kind: INV · status: candidate
- statement: sha256:351f316bc18d
- covers: none

## AUTHN-INV-017

- kind: INV · status: candidate
- statement: sha256:619738c1ef4f
- covers: none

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
- statement: sha256:0c7170ebbaed
- covers:
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should ignore appGuard with 'no jwt strategy', registering no global guard
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should ignore appGuard with 'no settings', registering no global guard
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should ignore appGuard with 'no strategies', registering no global guard

## AUTHN-INV-021

- kind: INV · status: observed
- statement: sha256:efb4ba567d06
- covers:
  - packages/nestjs-authentication/src/__tests__/fault-override.spec.ts › fault is overridable via options, not silently discarded > AuthenticationFeatureConfigException accepts fault: client

## AUTHN-INV-022

- kind: INV · status: candidate
- statement: sha256:61032289d072
- covers: none

## AUTHN-INV-023

- kind: INV · status: observed
- statement: sha256:851104d0e575
- covers:
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > forRoot > module should be loaded

## AUTHN-INV-024

- kind: INV · status: candidate
- statement: sha256:b217e17f732c
- covers: none

## AUTHN-SEC-001

- kind: SEC · status: candidate
- statement: sha256:1ead14980856
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login numeric password
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login numeric username
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.strategy.spec.ts › LocalStrategy > validate > should throw BadRequest when login schema validation fails

## AUTHN-SEC-002

- kind: SEC · status: candidate
- statement: sha256:189b43dadef3
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login empty password
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login empty username

## AUTHN-SEC-003

- kind: SEC · status: candidate
- statement: sha256:54e1b953dae4
- covers:
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > validateUser > should throw an error if no user is found for the given username
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login username not found

## AUTHN-SEC-004

- kind: SEC · status: candidate
- statement: sha256:9e0292814b6e
- covers:
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > validateUser > should throw an error if the user is inactive

## AUTHN-SEC-005

- kind: SEC · status: candidate
- statement: sha256:ad7e78d1cc27
- covers:
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > validateUser > should throw an error if the password is invalid
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.strategy.spec.ts › LocalStrategy > validate > should be invalid on passwordPort.validate

## AUTHN-SEC-006

- kind: SEC · status: candidate
- statement: sha256:8b58e8b190cb
- covers:
  - packages/nestjs-authentication/src/application/services/local/__tests__/local.service.spec.ts › LocalService > validateUser > should return the user if the user is found, active, and the password is valid
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.controller.e2e-spec.ts › AuthLocalController (e2e) > POST auth/login success

## AUTHN-SEC-007

- kind: SEC · status: candidate
- statement: sha256:53ca337dd9ac
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.strategy.spec.ts › LocalStrategy > validate > should fail with internal server error

## AUTHN-SEC-008

- kind: SEC · status: candidate
- statement: sha256:6646f4bbff1f
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/local/__tests__/local.strategy.spec.ts › LocalStrategy > validate > should fail to validate user

## AUTHN-SEC-009

- kind: SEC · status: candidate
- statement: sha256:8df07b2110b5
- covers:
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-and-verify-access-token.handler.spec.ts › ValidateAndVerifyAccessTokenHandler > without UserPort > refuses to validate, rather than accepting every signed token
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-and-verify-refresh-token.handler.spec.ts › ValidateAndVerifyRefreshTokenHandler > without UserPort > refuses to validate, rather than accepting every signed token
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-token.handler.spec.ts › ValidateTokenHandler > without UserPort > refuses to validate, rather than accepting every signed token

## AUTHN-SEC-010

- kind: SEC · status: candidate
- statement: sha256:15e781629556
- covers:
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-and-verify-access-token.handler.spec.ts › ValidateAndVerifyAccessTokenHandler > with UserPort > should throw when JWT verify fails
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-and-verify-refresh-token.handler.spec.ts › ValidateAndVerifyRefreshTokenHandler > with UserPort > should throw when JWT verify fails

## AUTHN-SEC-011

- kind: SEC · status: candidate
- statement: sha256:8a67ad7966f5
- covers:
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-and-verify-access-token.handler.spec.ts › ValidateAndVerifyAccessTokenHandler > with UserPort > should throw AuthenticationAccessTokenException when user is not found

## AUTHN-SEC-012

- kind: SEC · status: candidate
- statement: sha256:0439cc8cfb75
- covers:
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-and-verify-refresh-token.handler.spec.ts › ValidateAndVerifyRefreshTokenHandler > with UserPort > should throw AuthenticationRefreshTokenException when user is not found

## AUTHN-SEC-013

- kind: SEC · status: candidate
- statement: sha256:fe502e95a3ce
- covers:
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-token.handler.spec.ts › ValidateTokenHandler > with UserPort > should return false when sub is not a string
  - packages/nestjs-authentication/src/application/queries/handlers/__tests__/validate-token.handler.spec.ts › ValidateTokenHandler > with UserPort > should return false when user is not found

## AUTHN-SEC-014

- kind: SEC · status: candidate
- statement: sha256:9590e97efce3
- covers:
  - packages/nestjs-authentication/src/application/commands/handlers/__tests__/issue-authenticated-response.handler.spec.ts › IssueAuthenticatedResponseHandler > should sign access token with an access-type Token aggregate
  - packages/nestjs-authentication/src/application/commands/handlers/__tests__/issue-authenticated-response.handler.spec.ts › IssueAuthenticatedResponseHandler > should sign refresh token with a refresh-type Token aggregate

## AUTHN-SEC-015

- kind: SEC · status: candidate
- statement: sha256:3b07f565376b
- covers:
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > getAccessExpiry > should default to 1 hour when expiresIn is not set
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > getAccessExpiry > should multiply numeric expiresIn by 1000 (seconds)
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > getAccessExpiry > should parse string expiresIn via ms()
  - packages/nestjs-authentication/src/domain/policies/__tests__/jwt.policy.spec.ts › JwtPolicy > getRefreshExpiry > should default to 24 hours when expiresIn is not set

## AUTHN-SEC-016

- kind: SEC · status: candidate
- statement: sha256:74a1758d83dd
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > GET /user/status > should return 401 when token is signed with wrong secret

## AUTHN-SEC-017

- kind: SEC · status: candidate
- statement: sha256:885615edfe20
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.controller.e2e-spec.ts › RefreshController (e2e) > POST /token/refresh > should return 401 when refresh token is signed with wrong secret

## AUTHN-SEC-018

- kind: SEC · status: candidate
- statement: sha256:a2c88d2727ba
- covers: none

## AUTHN-SEC-019

- kind: SEC · status: candidate
- statement: sha256:f1beafb5e4e2
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > GET /user/status > should return 200 when bearer token is valid
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.strategy.spec.ts › JwtStrategy > validate > should throw error

## AUTHN-SEC-020

- kind: SEC · status: candidate
- statement: sha256:4610cd8647f2
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > a failing user lookup > is refused with a 401 on a guarded route

## AUTHN-SEC-021

- kind: SEC · status: candidate
- statement: sha256:fb6f971d30b9
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > GET /user/status > should return 401 when bearer token is invalid
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > GET /user/status > should return 401 when no Authorization header is present
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > GET /user/status > should return 401 when token is signed with wrong secret

## AUTHN-SEC-022

- kind: SEC · status: candidate
- statement: sha256:49e8c5b760cc
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.controller.e2e-spec.ts › RefreshController (e2e) > POST /token/refresh > should return 401 when refresh token is invalid
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.controller.e2e-spec.ts › RefreshController (e2e) > POST /token/refresh > should return 401 when refresh token is signed with wrong secret

## AUTHN-SEC-023

- kind: SEC · status: candidate
- statement: sha256:f7cc74562387
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.strategy.spec.ts › RefreshStrategy > validate > should throw UnauthorizedException

## AUTHN-SEC-024

- kind: SEC · status: candidate
- statement: sha256:96022c1397f5
- covers: none

## AUTHN-SEC-025

- kind: SEC · status: candidate
- statement: sha256:64eaf866996f
- covers:
  - packages/nestjs-authentication/src/application/services/recovery/__tests__/recovery.service.spec.ts › RecoveryService > recoverPassword > should send password recovery
  - packages/nestjs-authentication/src/application/services/verify/__tests__/verify.service.spec.ts › VerifyService > send > should send passcode verify

## AUTHN-SEC-026

- kind: SEC · status: candidate
- statement: sha256:9bb80d0c8312
- covers:
  - packages/nestjs-authentication/src/application/services/recovery/__tests__/recovery.service.spec.ts › RecoveryService > updatePassword > should call password port setPassword

## AUTHN-SEC-027

- kind: SEC · status: candidate
- statement: sha256:9d2962add7f6
- covers:
  - packages/nestjs-authentication/src/application/services/recovery/__tests__/recovery.service.spec.ts › RecoveryService > updatePassword > should send success email

## AUTHN-SEC-028

- kind: SEC · status: candidate
- statement: sha256:78cc8ecab829
- covers:
  - packages/nestjs-authentication/src/application/services/recovery/__tests__/recovery.service.spec.ts › RecoveryService > validatePasscode > should call otp validator
  - packages/nestjs-authentication/src/application/services/verify/__tests__/verify.service.spec.ts › VerifyService > validatePasscode > should call otp validator

## AUTHN-SEC-029

- kind: SEC · status: candidate
- statement: sha256:e48d58b20150
- covers:
  - packages/nestjs-authentication/src/application/services/verify/__tests__/verify.service.spec.ts › VerifyService > confirmUser > should fail to confirm user

## AUTHN-SEC-030

- kind: SEC · status: candidate
- statement: sha256:44ecfffadf26
- covers:
  - packages/nestjs-authentication/src/application/services/verify/__tests__/verify.service.spec.ts › VerifyService > confirmUser > should call user port update

## AUTHN-SEC-031

- kind: SEC · status: candidate
- statement: sha256:39c62966b597
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > should authenticate even with guards disabled when built without canDisable
  - packages/nestjs-authentication/src/infrastructure/strategies/refresh/__tests__/refresh.controller.e2e-spec.ts › RefreshController (e2e) > POST /token/refresh > should return 401 when refresh token is invalid

## AUTHN-SEC-032

- kind: SEC · status: candidate
- statement: sha256:025406b3bb6c
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > @AuthPublic({ optional: true }) > leaves a plain public route without a user, token or not

## AUTHN-SEC-033

- kind: SEC · status: candidate
- statement: sha256:47de516d7b74
- covers: none

## AUTHN-SEC-034

- kind: SEC · status: candidate
- statement: sha256:13ec77b6b127
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > should always activate if guards are disabled globally

## AUTHN-SEC-035

- kind: SEC · status: candidate
- statement: sha256:7fc08a7dce5c
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > should respect guards.disable callback

## AUTHN-SEC-036

- kind: SEC · status: candidate
- statement: sha256:386faa813d4b
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > the authenticated user > fails an optional route on any failure other than a refusal
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > @AuthPublic({ optional: true }) > lets a caller with a bad token through as nobody, never 401
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > @AuthPublic({ optional: true }) > lets a caller without a token through as nobody
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > @AuthPublic({ optional: true }) > signs in a caller with a valid token
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > a failing user lookup > leaves an optional route anonymous

## AUTHN-SEC-037

- kind: SEC · status: candidate
- statement: sha256:dc7ef5469988
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > the authenticated user > lets a method’s plain @AuthPublic() override its controller’s optional

## AUTHN-SEC-038

- kind: SEC · status: candidate
- statement: sha256:93489a4a9e70
- covers:
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > on a message handler > lets an @AuthPublic() handler through
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > on a message handler > lets an @AuthPublic({ optional: true }) handler through, signing nobody in
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > on a message handler > refuses the call, whatever the message carries

## AUTHN-SEC-039

- kind: SEC · status: candidate
- statement: sha256:5a0a04df3a0e
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > the authenticated user > outside HTTP > authenticates a guard that reads its own transport’s request

## AUTHN-SEC-040

- kind: SEC · status: candidate
- statement: sha256:cf49e5a6e819
- covers:
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > should refuse a call that is not HTTP, reading nothing

## AUTHN-SEC-041

- kind: SEC · status: candidate
- statement: sha256:315f9661a233
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > the authenticated user > is defined immutably by the guard that authenticates the call
  - packages/nestjs-authentication/src/infrastructure/strategies/jwt/__tests__/jwt.guard.e2e-spec.ts › JwtGuard (e2e) > AuthUserCtx > is defined by the guard, so a later guard sees the user

## AUTHN-SEC-042

- kind: SEC · status: candidate
- statement: sha256:4a958213976f
- covers:
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > the authenticated user > refuses a call on which a second guard authenticates someone else
  - packages/nestjs-authentication/src/infrastructure/__tests__/auth.guard.spec.ts › AuthGuard > the authenticated user > refuses a second user when either has no id to compare

## AUTHN-SEC-043

- kind: SEC · status: candidate
- statement: sha256:e7ce9bfd5be2
- covers:
  - packages/nestjs-authentication/src/infrastructure/decorators/__tests__/auth-user.decorator.spec.ts › AuthUser > should read the user via the overlay, not directly from the request
  - packages/nestjs-authentication/src/infrastructure/decorators/__tests__/auth-user.decorator.spec.ts › AuthUser > should refuse on WebSocket and leave the client untouched

## AUTHN-SEC-044

- kind: SEC · status: candidate
- statement: sha256:3e5a935fa426
- covers:
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Provider Validation > should throw AuthRouterProviderMissingException when provider is empty string
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Provider Validation > should throw AuthRouterProviderMissingException when provider is missing

## AUTHN-SEC-045

- kind: SEC · status: candidate
- statement: sha256:7c584abe7323
- covers:
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Edge Cases > should handle provider name case sensitivity
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Provider Support Validation > should throw AuthRouterProviderNotSupportedException when provider is not in guards record

## AUTHN-SEC-046

- kind: SEC · status: candidate
- statement: sha256:4956ff8d3bf2
- covers:
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Guard Execution Error Cases > should pass through an HttpException thrown by the delegated guard unwrapped
  - packages/nestjs-authentication/src/infrastructure/router/__tests__/auth-router.guard.spec.ts › AuthRouterGuard > canActivate - Guard Execution Success Cases > should return false when guard returns boolean false

## AUTHN-SEC-047

- kind: SEC · status: candidate
- statement: sha256:81c32f3d2e55
- covers: none

## AUTHN-SEC-048

- kind: SEC · status: candidate
- statement: sha256:58d0fa75326e
- covers:
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > a sign-in strategy without a UserPort > should fail startup with the 'jwt' strategy and no ports.user

## AUTHN-SEC-049

- kind: SEC · status: candidate
- statement: sha256:f7a641c98932
- covers: none

## AUTHN-SEC-050

- kind: SEC · status: candidate
- statement: sha256:205ddd5365d4
- covers:
  - packages/nestjs-authentication/src/__tests__/authentication.module.spec.ts › AuthenticationModule > a sign-in strategy without a UserPort > should fail startup with the 'refresh' strategy and no ports.user

## AUTHN-SEC-051

- kind: SEC · status: candidate
- statement: sha256:a5613228e15e
- covers: none

## AUTHN-SEC-052

- kind: SEC · status: candidate
- statement: sha256:724b75f0d97f
- covers: none

## AUTHN-SEC-053

- kind: SEC · status: candidate
- statement: sha256:e7891544ae9e
- covers: none

## AUTHN-SEC-054

- kind: SEC · status: candidate
- statement: sha256:b25f5184eddf
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > in an application > starts behind the global JWT guard
  - packages/nestjs-authentication/src/infrastructure/utils/__tests__/create-jwt-app-guard-provider.spec.ts › createJwtAppGuardProvider > should register the default JWT guard when no appGuard is given

## AUTHN-SEC-055

- kind: SEC · status: candidate
- statement: sha256:fd51a74e5b53
- covers:
  - packages/nestjs-authentication/src/domain/policies/__tests__/guards.policy.spec.ts › GuardsPolicy > should default enable to true and disable to always-false fn

## AUTHN-SEC-056

- kind: SEC · status: candidate
- statement: sha256:b1eac77e913d
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > reports once when authentication guards are turned off

## AUTHN-SEC-057

- kind: SEC · status: candidate
- statement: sha256:7bc8b1b7b67b
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > in an application > starts behind the global JWT guard
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > passes every route when an authentication guard runs globally

## AUTHN-SEC-058

- kind: SEC · status: candidate
- statement: sha256:08761ed2614a
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > flags a route no authentication guard runs on

## AUTHN-SEC-059

- kind: SEC · status: candidate
- statement: sha256:b5e205275915
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > reports once when no route is authenticated

## AUTHN-SEC-060

- kind: SEC · status: candidate
- statement: sha256:0788c204ead8
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > does not take a plain-object appGuard for every plain-object guard

## AUTHN-SEC-061

- kind: SEC · status: candidate
- statement: sha256:bf2c91578404
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > flags a route no authentication guard runs on
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > marks @AuthPublic() routes public for the audit

## AUTHN-SEC-062

- kind: SEC · status: candidate
- statement: sha256:f6f50fd134c9
- covers:
  - packages/nestjs-authentication/src/infrastructure/route-audit/__tests__/require-auth-route-audit.rule.spec.ts › RequireAuthRouteAuditRule > in an application > fails to start when no authentication guard runs
