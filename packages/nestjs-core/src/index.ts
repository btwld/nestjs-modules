// Enums
export { ActionEnum } from './domain/enums/action.enum.js';
export {
  Operation,
  ReadOperations,
  WriteOperations,
  MutateOperations,
} from './domain/enums/operation.enum.js';

// Core
export { DomainFactory } from './domain/factories/domain-factory.interface.js';

// Schemas (Zod / Standard Schema)
export { auditSchema } from './infrastructure/schemas/audit.schema.js';
export { referenceIdSchema } from './infrastructure/schemas/reference-id.schema.js';
export { conformsTo } from './infrastructure/schemas/conforms-to.util.js';
export {
  withOpenApi,
  withNamedComponent,
  standardSchemaConverter,
  isStandardSchema,
} from './infrastructure/schemas/open-api.util.js';

// Module utilities
export { createSettingsProvider } from './infrastructure/utils/create-settings-provider.js';

// Module interfaces
export { ModuleOptionsControllerInterface } from './infrastructure/config/interfaces/module-options-controller.interface.js';
export { ModuleOptionsSettingsInterface } from './infrastructure/config/interfaces/module-options-settings.interface.js';

// Domain exports
export { AssigneeRelationInterface } from './domain/assignee/interfaces/assignee-relation.interface.js';

// Core types & exceptions
export {
  ExceptionContext,
  ReadOperation,
  WriteOperation,
  MutateOperation,
} from './domain/types/operation.types.js';
export { ExceptionInterface } from './domain/exceptions/interfaces/exception.interface.js';
export { NotAnErrorException } from './domain/exceptions/not-an-error.exception.js';

// Utility types and functions
export { DeepPartial } from './domain/utils/deep-partial.js';
export { mapNonErrorToException } from './infrastructure/utils/map-non-error-to-exception.util.js';
export { toMilliseconds } from './infrastructure/utils/to-milliseconds.js';
export { isPage, markPage } from './infrastructure/utils/page-mark.util.js';
export {
  isNil,
  isNumber,
  isObject,
  isString,
  isUndefined,
} from './infrastructure/utils/type-guards.util.js';

// Reference types
export {
  ReferenceActive,
  ReferenceAssignment,
  ReferenceEmail,
  ReferenceId,
  ReferenceSubject,
  ReferenceUsername,
} from './domain/reference/interfaces/reference.types.js';

// Reference interfaces
export { ReferenceActiveInterface } from './domain/reference/interfaces/reference-active.interface.js';
export { ReferenceEmailInterface } from './domain/reference/interfaces/reference-email.interface.js';
export { ReferenceIdInterface } from './domain/reference/interfaces/reference-id.interface.js';
export { ReferenceSubjectInterface } from './domain/reference/interfaces/reference-subject.interface.js';
export { ReferenceUsernameInterface } from './domain/reference/interfaces/reference-username.interface.js';
export { ReferenceVersionInterface } from './domain/reference/interfaces/reference-version.interface.js';

// Audit types
export {
  AuditDateCreated,
  AuditDateDeleted,
  AuditDateUpdated,
  AuditVersion,
} from './domain/audit/interfaces/audit.types.js';

// Audit interfaces
export { AuditDateCreatedInterface } from './domain/audit/interfaces/audit-date-created.interface.js';
export { AuditDateDeletedInterface } from './domain/audit/interfaces/audit-date-deleted.interface.js';
export { AuditDateUpdatedInterface } from './domain/audit/interfaces/audit-date-updated.interface.js';
export { AuditVersionInterface } from './domain/audit/interfaces/audit-version.interface.js';
export { AuditInterface } from './domain/audit/interfaces/audit.interface.js';

// exception types
export {
  RuntimeExceptionContext,
  RuntimeExceptionFault,
} from './domain/exceptions/exception.types.js';

// exception interfaces
export { RuntimeExceptionOptions } from './domain/exceptions/interfaces/runtime-exception-options.interface.js';
export { RuntimeExceptionInterface } from './domain/exceptions/interfaces/runtime-exception.interface.js';

// exceptions
export { RuntimeException } from './domain/exceptions/runtime.exception.js';

// Hook interfaces and types
export { SpecificationInterface } from './infrastructure/hook/interfaces/specification.interface.js';
export { HookOption, HookWithSpec } from './infrastructure/hook/hook.types.js';

// Context host and decorators
export { AppContextHost } from './infrastructure/context/app-context.host.js';
export { getAppContext } from './infrastructure/context/get-app-context.util.js';
export {
  findAppContext,
  requireAppContext,
} from './infrastructure/context/resolve-app-context.util.js';
export { Ctx } from './infrastructure/context/ctx.decorator.js';

// Context primitives
export { OverlayRef } from './domain/context/overlay-ref.js';
export type { AppContextLike } from './domain/context/app-context-like.type.js';
export { OverlayNotDefinedException } from './infrastructure/context/exceptions/overlay-not-defined.exception.js';
export { OverlayImmutableException } from './infrastructure/context/exceptions/overlay-immutable.exception.js';
export { OverlayAlreadyDefinedException } from './infrastructure/context/exceptions/overlay-already-defined.exception.js';
export { AppContextUnavailableException } from './infrastructure/context/exceptions/app-context-unavailable.exception.js';
export { OverlayDefineOptionsInterface } from './domain/context/interfaces/overlay-define-options.interface.js';

// Context overlay utilities
export { ContextOverlayInterceptor } from './infrastructure/context/context-overlay.interceptor.js';

// Context interfaces
export { AppContextInterface } from './domain/context/interfaces/app-context.interface.js';
export { HookContextInterface } from './infrastructure/context/interfaces/hook-context.interface.js';

// Correlation context
export {
  CorrelationCtx,
  CorrelationContextOverlay,
} from './infrastructure/context/correlation-context.overlay.js';
export { CorrelationContextInterface } from './infrastructure/context/interfaces/correlation-context.interface.js';

// Actor and authority
export { ActorCtx } from './infrastructure/context/actor.context.js';
export { Actor } from './domain/authority/interfaces/actor.type.js';
export { RoleActorInterface } from './domain/authority/interfaces/role-actor.interface.js';
export { SystemActorInterface } from './domain/authority/interfaces/system-actor.interface.js';
export { actorKeys } from './domain/authority/utils/actor-keys.util.js';
export { frozenActor } from './domain/authority/utils/frozen-actor.util.js';
export { normalizeActor } from './domain/authority/utils/normalize-actor.util.js';
export { AuthorityInterface } from './domain/authority/interfaces/authority.interface.js';
export { AuthorityRequestInterface } from './domain/authority/interfaces/authority-request.interface.js';
export { AuthorityDecision } from './domain/authority/interfaces/authority-decision.type.js';
export { AuthorityAllowInterface } from './domain/authority/interfaces/authority-allow.interface.js';
export { AuthorityRefuseInterface } from './domain/authority/interfaces/authority-refuse.interface.js';
export { AuthorityRuleInterface } from './domain/authority/interfaces/authority-rule.interface.js';
export { authorityRuleProblems } from './domain/authority/utils/authority-rule-problems.util.js';
export { AuthorityRuleNamesInterface } from './domain/authority/interfaces/authority-rule-names.interface.js';
export { authorityGateOf } from './domain/authority/utils/authority-gate-of.util.js';
export { assertAuthority } from './infrastructure/authority/utils/assert-authority.util.js';
export { AuthorityActionRefusedException } from './domain/authority/exceptions/authority-action-refused.exception.js';
export { AuthorityActionRefusedDetailsInterface } from './domain/authority/interfaces/authority-action-refused-details.interface.js';
export { authorityPendingGates } from './domain/authority/utils/authority-pending-gates.util.js';
export { AuthorityPendingGateInterface } from './domain/authority/interfaces/authority-pending-gate.interface.js';
export { authorityRuleGaps } from './domain/authority/utils/authority-rule-gaps.util.js';
export { AuthorityRuleGapInterface } from './domain/authority/interfaces/authority-rule-gap.interface.js';

// Event context
export { EventContextHost } from './domain/events/causal-context/event-context.host.js';
export { EventContextInterface } from './domain/events/causal-context/interfaces/event-context.interface.js';
export { EventContextHeadersInterface } from './domain/events/causal-context/causal-context-headers.interface.js';
export {
  CausalContextResolver,
  CausalPairInterface,
} from './domain/events/causal-context/causal-context-resolver.interface.js';
export { createCausalContext } from './domain/events/causal-context/create-causal-context.js';
export { AppContextHostCausalResolver } from './domain/events/app-context-host-causal-resolver.js';
export { createEventContext } from './domain/events/create-event-context.js';

// Top-level module
export { CoreModule } from './core.module.js';

// Hook feature
export {
  HookTypeInterface,
  HookMethodMetadataInterface,
  HookMethodFilter,
} from './infrastructure/hook/hook.interfaces.js';
export type { HookMethodKeyType } from './infrastructure/hook/decorators/hook-method.decorator.js';
export { Spec } from './infrastructure/hook/specification/spec.factory.js';
export { CompositeSpecification } from './infrastructure/hook/specification/composite-specification.js';
export { AlwaysSpecification } from './infrastructure/hook/specification/specifications/always.specification.js';
export { NeverSpecification } from './infrastructure/hook/specification/specifications/never.specification.js';
export { AndSpecification } from './infrastructure/hook/specification/specifications/and.specification.js';
export { OrSpecification } from './infrastructure/hook/specification/specifications/or.specification.js';
export { NotSpecification } from './infrastructure/hook/specification/specifications/not.specification.js';
export { HookResolverService } from './infrastructure/hook/hook.resolver.service.js';
export { UseHooks } from './infrastructure/hook/decorators/use-hooks.decorator.js';
export { Hook } from './infrastructure/hook/decorators/hook.decorator.js';
export { Specification } from './infrastructure/hook/decorators/specification.decorator.js';
export { createHookMethodDecorator } from './infrastructure/hook/decorators/hook-method.decorator.js';
export { HooksCtx } from './infrastructure/hook/hook.context.overlay.js';
export { normalizeHookOption } from './infrastructure/hook/utils/normalize-hook-option.js';
export { HookNotDecoratedException } from './infrastructure/hook/exceptions/hook-not-decorated.exception.js';
export { HookProviderNotFoundException } from './infrastructure/hook/exceptions/hook-provider-not-found.exception.js';

// Route audit feature
export { AuditedRouteInterface } from './infrastructure/route-audit/interfaces/audited-route.interface.js';
export { RouteAuditRuleInterface } from './infrastructure/route-audit/interfaces/route-audit-rule.interface.js';
export { RouteAuditSettingsInterface } from './infrastructure/route-audit/interfaces/route-audit-settings.interface.js';
export { RouteAuditSubjectInterface } from './infrastructure/route-audit/interfaces/route-audit-subject.interface.js';
export { RouteAuditViolationInterface } from './infrastructure/route-audit/interfaces/route-audit-violation.interface.js';
export { RouteAuditRuleProvider } from './infrastructure/route-audit/decorators/route-audit-rule-provider.decorator.js';
export { PublicRoute } from './infrastructure/route-audit/decorators/public-route.decorator.js';
export { isPublicRoute } from './infrastructure/route-audit/utils/is-public-route.util.js';
export {
  alwaysAuthenticates,
  markAlwaysAuthenticates,
} from './infrastructure/route-audit/utils/always-authenticates.util.js';
export { isReadMethod } from './infrastructure/route-audit/utils/is-read-method.util.js';
export { RouteAuditFailedException } from './infrastructure/route-audit/exceptions/route-audit-failed.exception.js';
