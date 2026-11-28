# @concepta/nestjs-access-control manifest lock

Generated from the manifest and the test results. Do not edit.

## ACCESS-FEAT-001

- kind: FEAT · status: observed
- boundedBy: ACCESS-INV-001, ACCESS-INV-008, ACCESS-SEC-034
- statement: sha256:4139a06408e4
- covers:
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > forRoot > registers the service
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > forRootAsync > registers the service
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > register > registers the service
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > register > resolves its providers
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > registerAsync > registers the service

## ACCESS-FEAT-002

- kind: FEAT · status: observed
- boundedBy: ACCESS-INV-007
- statement: sha256:7091ad8bbae6
- covers:
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > forFeature > overrides the settings
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > forFeature > uses the feature actor resolver and grants
  - packages/nestjs-access-control/src/__tests__/module-behaviour.e2e-spec.ts › access control module behaviour (e2e) > registration > fails startup for forFeature without forRoot

## ACCESS-FEAT-003

- kind: FEAT · status: observed
- boundedBy: ACCESS-INV-001, ACCESS-SEC-004, ACCESS-SEC-005, ACCESS-SEC-022, ACCESS-SEC-047
- statement: sha256:7e7f7e4f4a74
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > checking > checks an action of your own, and a system as itself

## ACCESS-FEAT-004

- kind: FEAT · status: observed
- boundedBy: ACCESS-INV-004, ACCESS-SEC-017
- statement: sha256:43a208821318
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > checking > asks the grants provider on every call

## ACCESS-FEAT-005

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-002, ACCESS-SEC-003, ACCESS-SEC-037
- statement: sha256:a6ff633f658a
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > as a route guard > defines the actor on the context for the handler

## ACCESS-FEAT-006

- kind: FEAT · status: observed
- boundedBy: ACCESS-INV-002, ACCESS-SEC-006, ACCESS-SEC-007, ACCESS-SEC-008
- statement: sha256:bbdb7f80d6d4
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > lets the authority decide when the actor has no rule of their own

## ACCESS-FEAT-007

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-008, ACCESS-SEC-009, ACCESS-SEC-010
- statement: sha256:a3781d7f918e
- covers:
  - packages/nestjs-access-control/src/__tests__/attack/attack.e2e-spec.ts › Attack round: one application, every layer > B. route layer > a resource in `except` is decided by access control's grants alone

## ACCESS-FEAT-008

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-028, ACCESS-SEC-033, ACCESS-SEC-034, ACCESS-SEC-035
- statement: sha256:0e81fd7bd9c2
- covers:
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > app filter > is left out when the options turn it off
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > app filter > is the filter the options give
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > app filter > is the module filter by default

## ACCESS-FEAT-009

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-011
- statement: sha256:1959c41b62ef
- covers:
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > registers the access query services given to forFeature
  - packages/nestjs-access-control/src/__tests__/module-behaviour.e2e-spec.ts › access control module behaviour (e2e) > registration > fails a call whose route names a query service no module registers

## ACCESS-FEAT-010

- kind: FEAT · status: observed
- statement: sha256:9b0c83234320
- covers:
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > adds the imports it is given
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > injects into an async factory from the imports it is given

## ACCESS-FEAT-011

- kind: FEAT · status: observed
- boundedBy: ACCESS-INV-006, ACCESS-SEC-001, ACCESS-SEC-004, ACCESS-SEC-012, ACCESS-SEC-016
- statement: sha256:8ce353b05cc4
- covers:
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-grant.decorator.spec.ts › @AccessControlGrant > enhance controller methods with access control grants > accepts an action of your own
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > checking > checks an action of your own, and a system as itself

## ACCESS-FEAT-012

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-016
- statement: sha256:4de648074a5d
- covers:
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-create-many.decorator.spec.ts › @AccessControlCreateOne > enhance controller method with access control > should have grants metadata
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-create-one.decorator.spec.ts › @AccessControlCreateOne > enhance controller method with access control > should have grants metadata
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-delete-one.decorator.spec.ts › @AccessControlDeleteOne > enhance controller method with access control > should have grants metadata
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-read-many.decorator.spec.ts › @AccessControlReadMany > enhance controller method with access control > should have grants metadata
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-read-one.decorator.spec.ts › @AccessControlReadOne > enhance controller method with access control > should have grants metadata
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-replace-one.decorator.spec.ts › @AccessControlUpdateOne > enhance controller method with access control > should have grants metadata
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-restore-one.decorator.spec.ts › @AccessControlRestoreOne > enhance controller method with access control > should have restore grants metadata
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-soft-delete-one.decorator.spec.ts › @AccessControlSoftDeleteOne > should grant the soft delete action
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-update-one.decorator.spec.ts › @AccessControlUpdateOne > enhance controller method with access control > should have grants metadata

## ACCESS-FEAT-013

- kind: FEAT · status: observed
- boundedBy: ACCESS-INV-006, ACCESS-SEC-011, ACCESS-SEC-012
- statement: sha256:bb2fc49334f8
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > checking > lets an access query service decide, handing it the permitted grant

## ACCESS-FEAT-014

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-002, ACCESS-SEC-004, ACCESS-SEC-005, ACCESS-SEC-006, ACCESS-SEC-007, ACCESS-SEC-019
- statement: sha256:39c3bf4c4d64
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > narrows with a deny: a field the actor may not write

## ACCESS-FEAT-015

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-023, ACCESS-SEC-024, ACCESS-SEC-025
- statement: sha256:68a34bd2f54d
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > assert > allows what a role grants

## ACCESS-FEAT-016

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-020, ACCESS-SEC-021, ACCESS-SEC-026
- statement: sha256:ae4feb3defca
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > assertFields > allows fields no rule denies

## ACCESS-FEAT-017

- kind: FEAT · status: observed
- boundedBy: ACCESS-INV-003
- statement: sha256:a2ec998499cd
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > decision > names the grant the route let the call through on

## ACCESS-FEAT-018

- kind: FEAT · status: observed
- boundedBy: ACCESS-INV-002, ACCESS-SEC-002
- statement: sha256:866ce08f42d8
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > effective rules > returns the actor rules, denies last, on a route without a grant

## ACCESS-FEAT-019

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-006, ACCESS-SEC-007, ACCESS-SEC-017, ACCESS-SEC-025
- statement: sha256:7929c3d81f64
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > lets a write read what the authority lets the actor read

## ACCESS-FEAT-020

- kind: FEAT · status: observed
- boundedBy: ACCESS-INV-001
- statement: sha256:44d4b5e389d6
- covers:
  - packages/nestjs-access-control/src/domain/utils/__tests__/access-rule-problems.util.spec.ts › accessGrantsProblems > accepts grants keyed by role and system actors

## ACCESS-FEAT-021

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-036
- statement: sha256:e55ffa2af213
- covers:
  - packages/nestjs-access-control/src/domain/utils/__tests__/access-field-paths.util.spec.ts › accessFieldPaths > lists leaf paths, without array positions

## ACCESS-FEAT-022

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-022
- statement: sha256:69bb3ffe03a7
- covers:
  - packages/nestjs-access-control/src/infrastructure/grants/__tests__/static-access-grants.provider.spec.ts › StaticAccessGrantsProvider > gives a person the rules of each of their roles

## ACCESS-FEAT-023

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-003
- statement: sha256:f42230d7f264
- covers:
  - packages/nestjs-access-control/src/gateways/__tests__/actor-ctx.resolver.spec.ts › ActorCtxResolver > asks the fallback without the overlay, passing the execution context
  - packages/nestjs-access-control/src/gateways/__tests__/actor-ctx.resolver.spec.ts › ActorCtxResolver > returns the actor the ActorCtx overlay carries, before any fallback

## ACCESS-FEAT-024

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-038
- statement: sha256:df14a4feb2ee
- covers:
  - packages/nestjs-access-control/src/gateways/__tests__/access-ctx-decision.source.spec.ts › AccessCtxDecisionSource > returns the decision the route guard defined

## ACCESS-FEAT-025

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-027
- statement: sha256:2f76fe7576f1
- covers:
  - packages/nestjs-access-control/src/domain/__tests__/access-control.context.spec.ts › AccessControlContext > returns what it was given

## ACCESS-FEAT-026

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-023
- statement: sha256:548cd160d3b7
- covers:
  - packages/nestjs-access-control/src/__tests__/index.spec.ts › Index > exports the exceptions and refusals

## ACCESS-FEAT-027

- kind: FEAT · status: observed
- boundedBy: ACCESS-INV-005
- statement: sha256:e1a938e4fb49
- covers:
  - packages/nestjs-access-control/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AccessControlException' extends AccessControlException
  - packages/nestjs-access-control/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AccessRefusedException' extends AccessControlException
  - packages/nestjs-access-control/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AccessRulesInvalidException' extends AccessControlException

## ACCESS-FEAT-028

- kind: FEAT · status: observed
- statement: sha256:ec9c9bc54caa
- covers:
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > forRoot > settings should be correct
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > forRootAsync > settings should be correct
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > injects into an async factory from the imports it is given
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > register > settings should be correct
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > registerAsync > settings should be correct

## ACCESS-FEAT-029

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-025
- statement: sha256:0b6f8d0f5a4e
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > refusal > gate > reports the gate of the pending deny that refused

## ACCESS-FEAT-030

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-039, ACCESS-SEC-040, ACCESS-SEC-041, ACCESS-SEC-042, ACCESS-SEC-043, ACCESS-SEC-044, ACCESS-SEC-045
- dependsOn: CRUD-SEC-001, CRUD-SEC-002
- statement: sha256:2616648c1461
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the body > lets a write of writable fields through
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > lets a query naming readable fields through

## ACCESS-FEAT-031

- kind: FEAT · status: observed
- boundedBy: ACCESS-SEC-046
- statement: sha256:77a734f4eeae
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/require-acl-route-audit.rule.spec.ts › RequireAclRouteAuditRule > flags a route that is not public and has no grant
  - packages/nestjs-access-control/src/gateways/http/__tests__/require-write-grants-route-audit.rule.spec.ts › RequireWriteGrantsRouteAuditRule > passes write routes granting create or a verb of your own, read routes granting read, and leaves ungranted routes to requireAcl

## ACCESS-INV-001

- kind: INV · status: observed
- statement: sha256:c92408dfdcec
- covers:
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > fails startup on grants keyed by no actor kind
  - packages/nestjs-access-control/src/domain/utils/__tests__/access-rule-problems.util.spec.ts › accessGrantsProblems > accepts a role named with a space, as actorKeys keys it
  - packages/nestjs-access-control/src/domain/utils/__tests__/access-rule-problems.util.spec.ts › accessGrantsProblems > accepts grants keyed by role and system actors
  - packages/nestjs-access-control/src/domain/utils/__tests__/access-rule-problems.util.spec.ts › accessGrantsProblems > refuses a key that names no actor kind, and each unusable rule set
  - packages/nestjs-access-control/src/domain/utils/__tests__/access-rule-problems.util.spec.ts › accessGrantsProblems > refuses a key with anything before the actor kind, or a name a space starts or ends
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > checking > fails startup on grants that cannot be used

## ACCESS-INV-002

- kind: INV · status: observed
- statement: sha256:f3d9b2f4216d
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > effectiveRules > returns the actor rules, denies last
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > effectiveRules under an authority giving its rules > asks the authority about the actor acting on the call
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > effectiveRules under an authority giving its rules > combines them as they decide, denies last
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > effectiveRules under an authority giving its rules > gives copies, so changing them changes no stored grant
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > effectiveRules under an authority giving its rules > shows neither a gate nor a reason, the authority’s or the actor’s
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > except naming a subject the authority governs > shows the authority’s rules for the subject in effectiveRules, not the actor’s
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > shows the actor’s own rules only under an authority giving none
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > effective rules > returns the actor rules, denies last, on a route without a grant

## ACCESS-INV-003

- kind: INV · status: observed
- statement: sha256:ec31ac757303
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > decision > is undefined for a call that passed no route check
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > decision > names the grant the route let the call through on
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > decision > returns a copy of a system actor too
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > decision > returns a copy, so changing it changes no later check

## ACCESS-INV-004

- kind: INV · status: observed
- statement: sha256:b6e5e547ee6e
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > per-user rules from a grants provider > asks the provider on every call, with the ctx and actor
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > checking > asks the grants provider on every call

## ACCESS-INV-005

- kind: INV · status: observed
- statement: sha256:685f45797a44
- covers:
  - packages/nestjs-access-control/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AccessControlException' has errorCode='ACCESS_CONTROL_ERROR'
  - packages/nestjs-access-control/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AccessControlException' has fault='internal'
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > assertFields > refuses a call that passed no route check
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-query.decorator.spec.ts › @AccessControlQuery > enhance controller methods with access control query > refuses no services, which would clear a controller’s
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > fails a route with access query services but no grant, rather than skip them

## ACCESS-INV-006

- kind: INV · status: observed
- statement: sha256:c804d9811940
- covers:
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-grant.decorator.spec.ts › @AccessControlGrant > enhance controller methods with access control grants > refuses to declare a route with no grant
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-query.decorator.spec.ts › @AccessControlQuery > enhance controller methods with access control query > refuses no services, which would clear a controller’s

## ACCESS-INV-007

- kind: INV · status: observed
- statement: sha256:faa2af127aad
- covers:
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > a feature under a root grantsProvider > is decided by its own settings.grants
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > a feature under a root grantsProvider > keeps its own grantsProvider over its own settings.grants
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > a feature under a root grantsProvider > keeps the root’s grantsProvider without grants of its own
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > a feature under a root grantsProvider > refuses its own invalid settings.grants at startup
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > forFeature > overrides the settings
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > forFeature > uses the feature actor resolver and grants
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > registers no application-wide filter or actor overlay for a feature
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > registers the access query services given to forFeature

## ACCESS-INV-008

- kind: INV · status: observed
- statement: sha256:a8dee662266c
- covers:
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > is global from forRoot and forRootAsync only

## ACCESS-OVR-001

- kind: OVR · status: accepted · decidedIn: ACCESS-DEC-004
- statement: sha256:552cbfb945cd
- covers:
  - packages/nestjs-access-control/src/__tests__/attack/attack.e2e-spec.ts › Attack round: one application, every layer > B. route layer > a resource in `except` is decided by access control's grants alone
  - packages/nestjs-access-control/src/__tests__/authority-except.e2e-spec.ts › authority.except at startup > fails on an entry naming an entity a repository attached the authority to
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > decides a resource the authority leaves out by the actor’s rules alone, never asking it

## ACCESS-OVR-002

- kind: OVR · status: accepted · decidedIn: ACCESS-DEC-010
- statement: sha256:41393d2a11ba
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/require-acl-route-audit.rule.spec.ts › RequireAclRouteAuditRule > fails startup on an allow entry that exempts nothing the rule flags
  - packages/nestjs-access-control/src/gateways/http/__tests__/require-acl-route-audit.rule.spec.ts › RequireAclRouteAuditRule > starts with the flagged route listed in allow

## ACCESS-OVR-003

- kind: OVR · status: accepted · decidedIn: ACCESS-DEC-010
- statement: sha256:c78d551aaf93
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/require-write-grants-route-audit.rule.spec.ts › RequireWriteGrantsRouteAuditRule > fails startup on an allow entry that exempts nothing the rule flags
  - packages/nestjs-access-control/src/gateways/http/__tests__/require-write-grants-route-audit.rule.spec.ts › RequireWriteGrantsRouteAuditRule > starts with the flagged route listed in allow

## ACCESS-SEC-001

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-001
- statement: sha256:597662398f2a
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > lets a route without grants through, resolving nobody

## ACCESS-SEC-002

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-001
- statement: sha256:9c3401d0b6b1
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > assert > refuses when nobody is acting
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > can > answers false when nobody is acting
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > effectiveRules > is empty when nobody is acting
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > names the requested action when nobody is acting

## ACCESS-SEC-003

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-001
- statement: sha256:903130af3448
- covers:
  - packages/nestjs-access-control/src/gateways/__tests__/actor-ctx.resolver.spec.ts › ActorCtxResolver > returns nobody without the overlay or a fallback
  - packages/nestjs-access-control/src/gateways/__tests__/actor-ctx.resolver.spec.ts › ActorCtxResolver > returns the actor the ActorCtx overlay carries, before any fallback
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > never lets an actor resolver read a message payload as the request
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > passes an HTTP execution context to the actor resolver

## ACCESS-SEC-004

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-001
- statement: sha256:89cee6899770
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > assert > refuses an actor with no grant, naming them
  - packages/nestjs-access-control/src/domain/utils/__tests__/create-access-ability.util.spec.ts › createAccessAbility > allows nothing without rules
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > names a deny as the reason a route is refused

## ACCESS-SEC-005

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-001
- statement: sha256:7bb2538d6d92
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > assert > lets a deny on one role win over another role allowing it
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > per-user rules from a grants provider > never lets a user rule override a template deny
  - packages/nestjs-access-control/src/domain/utils/__tests__/create-access-ability.util.spec.ts › createAccessAbility > lets a deny win over an allow that comes after it

## ACCESS-SEC-006

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-003
- statement: sha256:319e54e8df5b
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > asks the authority for the verb, on the resource as its subject
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > never lets a rule of its own allow what the authority refuses
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > refuses what the authority refuses, naming any pending decision
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > shared with the repository as a CaslAuthority > lets the real authority decide each grant, refusing what it does not allow
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > with an authority > refuses a route the authority refuses, naming the pending decision

## ACCESS-SEC-007

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-003
- statement: sha256:83f5a2fcaa27
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > does not let a write read what the authority does not let the actor read
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > keeps every one of the actor’s own denies
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > keeps none of the actor’s own allows for what the authority did not allow
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > lets a write read what the authority lets the actor read
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > shared with the repository as a CaslAuthority > drops the actor’s own allows and keeps their denies under the real authority’s allow

## ACCESS-SEC-008

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-003
- statement: sha256:2de1ad255d38
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > decides a resource the authority leaves out by the actor’s rules alone, never asking it
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > except naming a subject the authority governs > decides the subject by the authority on every call, whether or not startup checked

## ACCESS-SEC-009

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-005
- statement: sha256:dc2439aaf989
- covers:
  - packages/nestjs-access-control/src/__tests__/authority-except.e2e-spec.ts › authority.except at startup > fails on an entry naming an entity a repository attached the authority to
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > except naming a subject the authority governs > fails startup on an entity it is attached to, and on a subject declared on it

## ACCESS-SEC-010

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-004
- statement: sha256:76e2cd6256a5
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > with an authority > copies except when it is constructed, so a later change to the list changes no check

## ACCESS-SEC-011

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-012
- statement: sha256:1da406fbd8f9
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > fails a route with access query services but no grant, rather than skip them
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > hands access query services no request outside HTTP
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > hands each access query service copies, so changing them changes no later check

## ACCESS-SEC-012

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-001
- statement: sha256:1d5f171d43af
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > as a route guard > lets a route grant override its controller grant, checking the call once
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > lets a route’s access query services replace its controller’s

## ACCESS-SEC-013

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-001
- statement: sha256:2784bf588283
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > defines the actor immutably, so nothing after it can act as someone else
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > defines the actor on the context, so it is not resolved again
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > with an authority > defines a copy of the actor whose roles nothing can change

## ACCESS-SEC-014

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-012
- statement: sha256:5fe3a61f6eb4
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > checks a call once when a controller and its route both apply it
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > checks a call whose decision something else defined first
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > hands each access query service copies, so changing them changes no later check
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.guard.spec.ts › AccessControlGuard > records the grant the call got in on immutably

## ACCESS-SEC-015

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-001
- statement: sha256:b3fe5e100983
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > as a route guard > checks before a route interceptor that answers without the route

## ACCESS-SEC-016

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-001
- statement: sha256:2e855479a2e1
- covers:
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-create-many.decorator.spec.ts › @AccessControlCreateOne > enhance controller method with access control > should have grants metadata
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-create-one.decorator.spec.ts › @AccessControlCreateOne > enhance controller method with access control > should have grants metadata
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-delete-one.decorator.spec.ts › @AccessControlDeleteOne > enhance controller method with access control > should have grants metadata
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-grant.decorator.spec.ts › @AccessControlGrant > enhance controller methods with access control grants > applies the access control guard to the route
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-query.decorator.spec.ts › @AccessControlQuery > enhance controller methods with access control query > applies the access control guard, so a route without a grant fails
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-read-many.decorator.spec.ts › @AccessControlReadMany > enhance controller method with access control > should have grants metadata
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-read-one.decorator.spec.ts › @AccessControlReadOne > enhance controller method with access control > should have grants metadata
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-replace-one.decorator.spec.ts › @AccessControlUpdateOne > enhance controller method with access control > should have grants metadata
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-restore-one.decorator.spec.ts › @AccessControlRestoreOne > enhance controller method with access control > should have restore grants metadata
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-soft-delete-one.decorator.spec.ts › @AccessControlSoftDeleteOne > should grant the soft delete action
  - packages/nestjs-access-control/src/gateways/decorators/__tests__/access-control-update-one.decorator.spec.ts › @AccessControlUpdateOne > enhance controller method with access control > should have grants metadata

## ACCESS-SEC-017

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-002
- statement: sha256:4d78ba4c22e8
- covers:
  - packages/nestjs-access-control/src/__tests__/module-behaviour.e2e-spec.ts › access control module behaviour (e2e) > rules with conditions > fail startup from settings.grants
  - packages/nestjs-access-control/src/__tests__/module-behaviour.e2e-spec.ts › access control module behaviour (e2e) > rules with conditions > fail the call from a grants provider
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > per-user rules from a grants provider > refuses rules a provider returns that cannot be used
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > as a route guard > fails a checked route when the grants provider returns unusable rules

## ACCESS-SEC-018

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-002
- statement: sha256:3271077f464e
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > per-user rules from a grants provider > sends none of the rule problems of a call, keeping them in its context

## ACCESS-SEC-019

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-002
- statement: sha256:e6c36d65e650
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > refusal > fields > allows a field whose name only starts like a denied one
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > refusal > fields > refuses a field beneath a denied parent
  - packages/nestjs-access-control/src/domain/utils/__tests__/create-access-ability.util.spec.ts › createAccessAbility > matches a field and everything beneath it
  - packages/nestjs-access-control/src/domain/utils/__tests__/create-access-ability.util.spec.ts › createAccessAbility > never treats a field as a pattern

## ACCESS-SEC-020

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-002
- statement: sha256:3f4885fc341e
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > refusal > fields > refuses a field above a denied field

## ACCESS-SEC-021

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-002
- statement: sha256:3ce99ba1b0a1
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > refusal > fields > refuses a denied field inside an array, whatever its position
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > checks numeric keys without them by the real rules, as write checks do
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > checks numeric keys without them, as write checks do

## ACCESS-SEC-022

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-002
- statement: sha256:ae4938660f45
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > systems > allows a role where a system has no grant
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > systems > allows a system where a role of the same name is refused
  - packages/nestjs-access-control/src/infrastructure/grants/__tests__/static-access-grants.provider.spec.ts › StaticAccessGrantsProvider > gives a person the rules of each of their roles
  - packages/nestjs-access-control/src/infrastructure/grants/__tests__/static-access-grants.provider.spec.ts › StaticAccessGrantsProvider > gives a system nothing from a role of the same name
  - packages/nestjs-access-control/src/infrastructure/grants/__tests__/static-access-grants.provider.spec.ts › StaticAccessGrantsProvider > gives a system only its own rules

## ACCESS-SEC-023

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-002
- statement: sha256:e5c91d13cd46
- covers:
  - packages/nestjs-access-control/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AccessRefusedException' has errorCode='ACCESS_REFUSED_ERROR'
  - packages/nestjs-access-control/src/__tests__/exception-fault.spec.ts › exception fault classification > 'AccessRefusedException' has fault='client'
  - packages/nestjs-access-control/src/__tests__/exception-fault.spec.ts › exception fault classification > refuses with 403
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > field checks in a handler > checks the fields a handler names under the grant the route let the caller in on

## ACCESS-SEC-024

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-002
- statement: sha256:ed6e65d8204e
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > assert > names the actor by who they are only, whatever the resolver added
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > refusal > names the actor by who they are only, whatever the resolver added

## ACCESS-SEC-025

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-002
- statement: sha256:dfc6ddc2e6a1
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > refusal > gate > on a field > reports no gate for a field no rule allows
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > refusal > gate > reports no gate when a deny that applies is final, its reason included
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > refusal > gate > reports no gate when no allow covers the resource, the deny pending
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > refusal > gate > reports the first gate given when every deny that applies is pending
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > refusal > gate > reports the gate of the pending deny that refused

## ACCESS-SEC-026

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-002
- statement: sha256:2ee5b97669ed
- covers:
  - packages/nestjs-access-control/src/__tests__/module-behaviour.e2e-spec.ts › access control module behaviour (e2e) > assertFields under an authority > refuses a call no route checked
  - packages/nestjs-access-control/src/__tests__/module-behaviour.e2e-spec.ts › access control module behaviour (e2e) > assertFields under an authority > refuses a denied field with access control’s own refusal
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > assertFields > checks the fields under the action the route let the call through on
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > assertFields > refuses a call that passed no route check
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > assertFields > reuses the route decision, never resolving the rules again

## ACCESS-SEC-027

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-002
- statement: sha256:fcb969d50811
- covers:
  - packages/nestjs-access-control/src/domain/__tests__/access-control.context.spec.ts › AccessControlContext > returns a new copy of the actor, its roles frozen, which no change on either side reaches

## ACCESS-SEC-028

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-008
- statement: sha256:3d4f5ffb1796
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > filtering > combines fields across roles, for each item of an array
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > filtering > filters the items of a page, keeping the page itself
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > filtering > removes a nested field the caller may not read, keeping its parent
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > filtering a write response > shows nothing to a caller who may write but not read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > filtering a write response > shows what the caller may read, not what they may write

## ACCESS-SEC-029

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-008
- statement: sha256:e0027e6423d8
- covers:
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > defines kept fields as ordinary writable properties
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > drops an array none of whose items keep a field
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > drops an object none of whose fields are allowed
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > filters every item of an array
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > filters what toJSON sends, not the instance own properties
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > keeps a __proto__ key as plain data
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > keeps only allowed leaf paths
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > removes what the real rules deny, at any depth, dropping what is left empty

## ACCESS-SEC-030

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-008
- statement: sha256:f1917d059243
- covers:
  - packages/nestjs-access-control/src/domain/utils/__tests__/can-read-access-field.util.spec.ts › canReadAccessField > answers for the resource as a whole on the empty path
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > hides a value with no fields from a caller who may not
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > shows a value with no fields only to a reader of the whole resource, by the real rules
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > shows a value with no fields to a caller who may read the resource

## ACCESS-SEC-031

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-008
- statement: sha256:f7fa775b1771
- covers:
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > hides a denied getter the kept prototype carries
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > hides a denied method the kept prototype carries
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > keeps a class instance prototype, so a later serializer recognises it
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > projects an instance with toJSON into a plain object, so its toJSON cannot send the fields again
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > shadows a getter the real rules deny on a kept instance

## ACCESS-SEC-032

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-013
- dependsOn: CRUD-INV-030
- statement: sha256:f6e225f98208
- covers:
  - packages/nestjs-access-control/src/__tests__/page-marking.e2e-spec.ts › pages under the response filter (e2e) > hides a denied field inside the items of /custom/marked
  - packages/nestjs-access-control/src/__tests__/page-marking.e2e-spec.ts › pages under the response filter (e2e) > hides a denied field inside the items of /custom/unmarked
  - packages/nestjs-access-control/src/__tests__/page-marking.e2e-spec.ts › pages under the response filter (e2e) > hides a denied field inside the items of /notes
  - packages/nestjs-access-control/src/__tests__/page-marking.e2e-spec.ts › pages under the response filter (e2e) > keeps a CRUD list’s counters for a reader allowed only some fields
  - packages/nestjs-access-control/src/__tests__/page-marking.e2e-spec.ts › pages under the response filter (e2e) > shows a reader allowed only some fields nothing of an unmarked page, and the page once marked
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > filters the fields of a page wrapper other than its counters
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > filters the items of a page, keeping the page itself
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > hides a field denied as 'data.phone' inside the items of a 'unmarked' page
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > hides a field denied as 'phone' inside the items of a 'marked' page
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > hides a field denied as 'phone' inside the items of a 'unmarked' page
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > holds a deny on data.<field> of a record whose data is an array
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > keeps only the named counters of a page wrapper, whatever else is a number
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > shows a field-limited reader no items of an unmarked page until it is marked

## ACCESS-SEC-033

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-008
- statement: sha256:69c355db8b29
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > filtering > leaves a route that declares no grant unfiltered
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.filter.spec.ts › AccessControlFilter > passes a response through when the call has no context

## ACCESS-SEC-034

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-008
- statement: sha256:edb9aef45630
- covers:
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > app filter > follows overrides before the options
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > app filter > is left out when the options turn it off
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > app filter > is the filter the options give
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > app filter > is the module filter by default
  - packages/nestjs-access-control/src/__tests__/access-control.module.spec.ts › AccessControlModule > registers no application-wide filter or actor overlay for a feature
  - packages/nestjs-access-control/src/__tests__/module-behaviour.e2e-spec.ts › access control module behaviour (e2e) > the app filter > is none with appFilter false
  - packages/nestjs-access-control/src/__tests__/module-behaviour.e2e-spec.ts › access control module behaviour (e2e) > the app filter > is the app’s own interceptor when one is given
  - packages/nestjs-access-control/src/__tests__/module-behaviour.e2e-spec.ts › access control module behaviour (e2e) > the app filter > is the module’s own by default, removing a field the caller may not read

## ACCESS-SEC-035

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-007
- statement: sha256:3a51dd167b40
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-serializer-order.e2e-spec.ts › a global serializer and the access control filter (e2e) > lets another serializer imported after the module run first
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-serializer-order.e2e-spec.ts › a global serializer and the access control filter (e2e) > refuses to start with a class serializer that would run before the filter: after
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-serializer-order.e2e-spec.ts › a global serializer and the access control filter (e2e) > refuses to start with a class serializer that would run before the filter: main.ts
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-serializer-order.e2e-spec.ts › a global serializer and the access control filter (e2e) > refuses to start with a class serializer that would run before the filter: subclass-after
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-serializer-order.e2e-spec.ts › a global serializer and the access control filter (e2e) > refuses to start with a request-scoped class serializer, saying it must be static
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-serializer-order.e2e-spec.ts › a global serializer and the access control filter (e2e) > starts with a class serializer 'in a module imported before', the filter running first
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-serializer-order.e2e-spec.ts › a global serializer and the access control filter (e2e) > starts with a class serializer 'in the root’s providers', the filter running first
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-serializer-order.e2e-spec.ts › a global serializer and the access control filter (e2e) > starts without the check when the module registers no filter
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > filtering > filters after the route serializer has seen the full response

## ACCESS-SEC-036

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-011
- statement: sha256:77dda46a3ab9
- covers:
  - packages/nestjs-access-control/src/domain/utils/__tests__/access-field-paths.util.spec.ts › accessFieldPaths > lists an empty key, at any depth, as an empty segment of its path
  - packages/nestjs-access-control/src/domain/utils/__tests__/access-field-paths.util.spec.ts › accessFieldPaths > lists leaf paths, without array positions
  - packages/nestjs-access-control/src/domain/utils/__tests__/access-field-paths.util.spec.ts › accessFieldPaths > lists the fields of every item of a batch
  - packages/nestjs-access-control/src/domain/utils/__tests__/access-field-paths.util.spec.ts › accessFieldPaths > lists what toJSON sends, not the instance own properties
  - packages/nestjs-access-control/src/domain/utils/__tests__/access-field-paths.util.spec.ts › accessFieldPaths > reads class instances as they go over the wire

## ACCESS-SEC-037

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-009
- statement: sha256:7c9035306125
- covers:
  - packages/nestjs-access-control/src/__tests__/module-behaviour.e2e-spec.ts › access control module behaviour (e2e) > the actor overlay > defines the actor the resolver gives
  - packages/nestjs-access-control/src/__tests__/module-behaviour.e2e-spec.ts › access control module behaviour (e2e) > the actor overlay > starts with no actorResolver ('forRoot') and defines no actor
  - packages/nestjs-access-control/src/__tests__/module-behaviour.e2e-spec.ts › access control module behaviour (e2e) > the actor overlay > starts with no actorResolver ('forRootAsync') and defines no actor
  - packages/nestjs-access-control/src/gateways/__tests__/access-context.overlay.spec.ts › AccessContextOverlay > defines a frozen copy of the actor the resolver returns
  - packages/nestjs-access-control/src/gateways/__tests__/access-context.overlay.spec.ts › AccessContextOverlay > defines nothing when nobody is acting
  - packages/nestjs-access-control/src/gateways/__tests__/access-context.overlay.spec.ts › AccessContextOverlay > defines the actor the resolver works out, immutably
  - packages/nestjs-access-control/src/gateways/__tests__/access-context.overlay.spec.ts › AccessContextOverlay > leaves an actor already defined, without asking the resolver
  - packages/nestjs-access-control/src/gateways/__tests__/access-context.overlay.spec.ts › AccessContextOverlay > never asks the resolver on another transport

## ACCESS-SEC-038

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-009
- statement: sha256:c526059eee33
- covers:
  - packages/nestjs-access-control/src/gateways/__tests__/access-ctx-decision.source.spec.ts › AccessCtxDecisionSource > returns nothing for a call that passed no route check
  - packages/nestjs-access-control/src/gateways/__tests__/access-ctx-decision.source.spec.ts › AccessCtxDecisionSource > returns the decision the route guard defined

## ACCESS-SEC-039

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-014
- dependsOn: CRUD-SEC-001, CRUD-SEC-002
- statement: sha256:9fb2a5bf63eb
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > lets a call no route check let in through

## ACCESS-SEC-040

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-014
- dependsOn: CRUD-INV-031, CRUD-SEC-001, CRUD-SEC-002
- statement: sha256:4bb46c5fc41c
- covers:
  - packages/nestjs-access-control/src/__tests__/renamed-field.e2e-spec.ts › a field a response schema renames (e2e) > cannot be 'matched' under its column name by a caller with a field deny
  - packages/nestjs-access-control/src/__tests__/renamed-field.e2e-spec.ts › a field a response schema renames (e2e) > cannot be 'sorted on' under its column name by a caller with a field deny
  - packages/nestjs-access-control/src/__tests__/renamed-field.e2e-spec.ts › a field a response schema renames (e2e) > is refused under its API name in a filter
  - packages/nestjs-access-control/src/__tests__/renamed-field.e2e-spec.ts › a field a response schema renames (e2e) > lets a caller no field rule limits query a renaming route
  - packages/nestjs-access-control/src/__tests__/renamed-field.e2e-spec.ts › a field a response schema renames (e2e) > refuses a column the route does not send, to every caller
  - packages/nestjs-access-control/src/__tests__/renamed-field.e2e-spec.ts › a field a response schema renames (e2e) > refuses every query field on a renaming route to a caller allowed only some fields
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > checks a field named with an array position without it
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > checks a relation’s field by its path
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > checks the query of a write too, since it picks the rows it writes
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > finds a field named with an array position among the response paths without it
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > lets a caller no field rule limits query a route whose response paths are unknown
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'filter' naming a field the caller may not read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'filter' that is not one of the route’s response paths, whatever the caller may read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'or' naming a field the caller may not read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'relation field' that is not one of the route’s response paths, whatever the caller may read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'search' naming a field the caller may not read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'search' that is not one of the route’s response paths, whatever the caller may read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'search, inside $and' naming a field the caller may not read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'search, inside $or' naming a field the caller may not read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'sort' naming a field the caller may not read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'sort' that is not one of the route’s response paths, whatever the caller may read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses every query field on a route whose response paths are unknown, for a caller limited by 'a read allow naming fields'
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses every query field on a route whose response paths are unknown, for a caller limited by 'a read deny naming a field'

## ACCESS-SEC-041

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-014
- dependsOn: CRUD-SEC-001, CRUD-SEC-002
- statement: sha256:200862a4f438
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a field above one the caller may not read, whose value matching it would test

## ACCESS-SEC-042

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-014
- dependsOn: CRUD-SEC-001, CRUD-SEC-002
- statement: sha256:ac091ec604f5
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'filter' naming a field the named allows do not cover
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'search' naming a field the named allows do not cover
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'sort, on a read too' naming a field the named allows do not cover

## ACCESS-SEC-043

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-014
- dependsOn: CRUD-SEC-001, CRUD-SEC-002
- statement: sha256:627b1fb7869b
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the body > 'create': refuses a field the caller may not write
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the body > 'update': refuses a field the caller may not write
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the body > checks the route parameters a batch create writes into every item
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the body > checks the route parameters a create writes beside its body
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the body > refuses a batch when any item writes a field the caller may not write

## ACCESS-SEC-044

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-014
- dependsOn: CRUD-SEC-001, CRUD-SEC-002
- statement: sha256:8afb3dc6f5bb
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the body > lets a replace through when the caller may write every field
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the body > refuses a replace when the caller may write only some fields
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the body > refuses a replace whenever a field is denied, since it erases what it leaves out

## ACCESS-SEC-045

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-014
- dependsOn: CRUD-SEC-001, CRUD-SEC-002
- statement: sha256:59ba9e23cbfb
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'filter' naming a field the caller may not read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'or' naming a field the caller may not read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'search' naming a field the caller may not read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'search, inside $and' naming a field the caller may not read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'search, inside $or' naming a field the caller may not read
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the query > refuses a 'sort' naming a field the caller may not read

## ACCESS-SEC-046

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-010
- statement: sha256:18d72e90f167
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/require-acl-route-audit.rule.spec.ts › RequireAclRouteAuditRule > fails startup in an application
  - packages/nestjs-access-control/src/gateways/http/__tests__/require-acl-route-audit.rule.spec.ts › RequireAclRouteAuditRule > flags a route that is not public and has no grant
  - packages/nestjs-access-control/src/gateways/http/__tests__/require-write-grants-route-audit.rule.spec.ts › RequireWriteGrantsRouteAuditRule > counts a route on every method as a write
  - packages/nestjs-access-control/src/gateways/http/__tests__/require-write-grants-route-audit.rule.spec.ts › RequireWriteGrantsRouteAuditRule > fails startup in an application
  - packages/nestjs-access-control/src/gateways/http/__tests__/require-write-grants-route-audit.rule.spec.ts › RequireWriteGrantsRouteAuditRule > flags a write route whose only grant is read
  - packages/nestjs-access-control/src/gateways/http/__tests__/require-write-grants-route-audit.rule.spec.ts › RequireWriteGrantsRouteAuditRule > passes write routes granting create or a verb of your own, read routes granting read, and leaves ungranted routes to requireAcl
  - packages/nestjs-access-control/src/gateways/http/__tests__/require-write-grants-route-audit.rule.spec.ts › RequireWriteGrantsRouteAuditRule > reads a route’s own grants in place of its controller’s, as the guard does

## ACCESS-SEC-047

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-010
- statement: sha256:979ace0a1dda
- covers:
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control.e2e-spec.ts › AccessControl (e2e) > checking > refuses every checked route with neither grants nor a grants provider

## ACCESS-SEC-048

- kind: SEC · status: accepted · decidedIn: ACCESS-DEC-011
- statement: sha256:cd184252982c
- covers:
  - packages/nestjs-access-control/src/domain/services/__tests__/access-control.service.spec.ts › AccessControlService > assertFields > refuses a field with an empty key, whatever the rules
  - packages/nestjs-access-control/src/domain/utils/__tests__/access-field-paths.util.spec.ts › accessFieldPaths > lists an empty key, at any depth, as an empty segment of its path
  - packages/nestjs-access-control/src/domain/utils/__tests__/project-access-fields.util.spec.ts › projectAccessFields > drops an empty key at any depth, whatever the rules
  - packages/nestjs-access-control/src/gateways/http/__tests__/access-control-crud.policy.spec.ts › AccessControlCrudPolicy > the body > refuses a body holding an empty key, at any depth
