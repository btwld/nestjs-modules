/**
 * `@concepta/nestjs-access-control/manifest`
 *
 * The access-control module's manifest: its security invariants, behavioural
 * invariants, feature commitments and registered overrides, each linked to
 * the tests that cover it, plus the options an app declares and the code an
 * app supplies. Read by tooling; checked against the code, the decision
 * records and the test results.
 */
import {
  defineManifest,
  type ManifestAnyEntryId,
} from '@concepta/nestjs-core/manifest-tools';

const GUARD = {
  file: 'src/gateways/http/access-control.guard.ts',
  symbol: 'AccessControlGuard',
};
const SERVICE = {
  file: 'src/domain/services/access-control.service.ts',
  symbol: 'AccessControlService',
};
const PROJECT = {
  file: 'src/domain/utils/project-access-fields.util.ts',
  symbol: 'projectAccessFields',
};
const FILTER = {
  file: 'src/gateways/http/access-control.filter.ts',
  symbol: 'AccessControlFilter',
};
const POLICY = {
  file: 'src/gateways/http/access-control-crud.policy.ts',
  symbol: 'AccessControlCrudPolicy',
};
/** What the CRUD policy rests on: it is awaited first, and handed the body. */
const POLICY_RESTS_ON: ManifestAnyEntryId[] = ['CRUD-SEC-001', 'CRUD-SEC-002'];
const MODULE = {
  file: 'src/access-control.module.ts',
  symbol: 'AccessControlModule',
};

export const manifest = defineManifest({
  schemaVersion: 1,
  module: 'ACCESS',
  package: '@concepta/nestjs-access-control',
  baseline: 'c9934db8bc31917eb1a072e3c462909095c1d088',
  asvsVersion: '5.0.0',
  entries: [
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-001',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-001',
      title: 'A route with no grant is not checked',
      statement:
        'A route whose handler and controller declare no grant passes the ' +
        'guard without resolving an actor.',
      evidence: { code: [GUARD] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-002',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-001',
      title: 'Nobody acting is refused',
      statement:
        'With nobody acting, a checked route is refused with ' +
        'AccessRefusedException, refusal no-actor, naming the requested ' +
        'action; assert refuses the same way, can answers false and ' +
        'effectiveRules is empty.',
      evidence: { code: [GUARD, SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-003',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-001',
      title: 'Who is acting',
      statement:
        'An ActorCtx already on the call is the actor, ahead of the actor ' +
        'resolver; without either, nobody is acting. On a checked route the ' +
        'resolver is handed the execution context on HTTP only, so a message ' +
        'payload is never read as a request.',
      evidence: {
        code: [
          {
            file: 'src/gateways/actor-ctx.resolver.ts',
            symbol: 'ActorCtxResolver',
          },
          GUARD,
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-004',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-001',
      title: 'Nothing is allowed without an allow',
      statement:
        'Nothing is allowed without an allow rule for the action and ' +
        'resource. A checked route lets a call in only on a grant the actor ' +
        'holds; otherwise it is refused, as no-grant, or as denied when a ' +
        'deny refused it.',
      evidence: {
        code: [
          {
            file: 'src/domain/utils/create-access-ability.util.ts',
            symbol: 'createAccessAbility',
          },
          SERVICE,
          GUARD,
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-005',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-001',
      title: 'A deny always wins',
      statement:
        'Every deny is placed after every allow before the ability is built, ' +
        'so a deny wins whatever role, source or position it comes from.',
      evidence: {
        code: [
          {
            file: 'src/domain/utils/create-access-ability.util.ts',
            symbol: 'createAccessAbility',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-006',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-003',
      title: 'With an authority, the authority decides first',
      statement:
        'With an authority, each route grant is first decided by it, the ' +
        'resource as subject and the grant’s action as verb, with no ' +
        'columns. Any answer but allow refuses, with refusal authority and ' +
        'the gate when the refusal is pending, and the actor’s own rules ' +
        'cannot allow it.',
      evidence: { code: [SERVICE, GUARD] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-007',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-003',
      title: 'Under an authority, the actor’s rules only narrow',
      statement:
        'Under an authority’s allow, the actor’s own allows are dropped and ' +
        'every one of their denies kept. The ability allows the action on ' +
        'the resource, and read only when the authority allows read too.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-008',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-003',
      title: 'What the authority leaves out',
      statement:
        'A resource is decided by the actor’s rules alone, never asking the ' +
        'authority, only when it is in except and the authority does not ' +
        'govern it, asked on every call.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-009',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-005',
      title: 'A governed subject cannot be excepted',
      statement:
        'Startup fails with AccessRulesInvalidException when except names a ' +
        'subject the authority governs.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-010',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-004',
      title: 'except is copied at construction',
      statement:
        'The except list is copied when the service is constructed, so a ' +
        'later change to the option’s array changes no check.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-011',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-012',
      title: 'Access query services',
      statement:
        'A route with access query services but no grant fails with ' +
        'AccessControlException. Query services run only after a grant lets ' +
        'the call in; each is handed a frozen copy of the permitted grant’s ' +
        'query and an ability built for it, and gets the request on HTTP ' +
        'only; a call no service allows is refused.',
      evidence: { code: [GUARD] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-012',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-001',
      title: 'A route’s grants replace its controller’s',
      statement:
        'A route’s own grants, and its own access query services, replace ' +
        'its controller’s; they are never merged.',
      evidence: { code: [GUARD] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-013',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-001',
      title: 'The guard defines the actor once',
      statement:
        'After a call passes, the guard defines ActorCtx immutably, as a ' +
        'frozen copy of the actor, unless one is already defined.',
      evidence: { code: [GUARD] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-014',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-012',
      title: 'The guard records its decision, once',
      statement:
        'After a call passes, the guard defines AccessDecisionCtx as an ' +
        'immutable overlay holding the permitted grant and the ability; ' +
        'nothing an access query service changes in what it is handed ' +
        'reaches them. It ' +
        'decides a call at most once, and a decision defined by other code ' +
        'does not count as checked.',
      evidence: { code: [GUARD] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-015',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-001',
      title: 'The check runs before any interceptor',
      statement:
        'As a route guard, the check runs before every interceptor, so a ' +
        'route interceptor cannot answer a checked route first.',
      evidence: { code: [GUARD] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-016',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-001',
      title: 'Grant decorators apply the guard, each shortcut one action',
      statement:
        'AccessControlGrant and AccessControlQuery apply the guard. Each ' +
        'shortcut grants one fixed action: ReadOne and ReadMany read, ' +
        'CreateOne and CreateMany create, UpdateOne and ReplaceOne update, ' +
        'DeleteOne delete, SoftDeleteOne softDelete, RestoreOne restore.',
      evidence: {
        code: [
          {
            file: 'src/gateways/decorators/access-control-grant.decorator.ts',
            symbol: 'AccessControlGrant',
          },
          {
            file: 'src/gateways/decorators/access-control-query.decorator.ts',
            symbol: 'AccessControlQuery',
          },
          {
            file: 'src/gateways/decorators/access-control-soft-delete-one.decorator.ts',
            symbol: 'AccessControlSoftDeleteOne',
          },
          {
            file: 'src/gateways/decorators/access-control-restore-one.decorator.ts',
            symbol: 'AccessControlRestoreOne',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-017',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-002',
      title: 'A grants provider’s rules are validated on every call',
      statement:
        'The rules a grants provider returns are validated on every ' +
        'resolution, before any decision; rules that cannot be used fail the ' +
        'call with AccessRulesInvalidException.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-018',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-002',
      title: 'A call’s rule problems stay out of its message',
      statement:
        'An AccessRulesInvalidException refusing a call has the generic ' +
        'message and safe message "Access rules are invalid"; the problems ' +
        'are only in its context.',
      evidence: {
        code: [
          {
            file: 'src/domain/exceptions/access-rules-invalid.exception.ts',
            symbol: 'AccessRulesInvalidException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-019',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-002',
      title: 'A field covers its children, never a pattern',
      statement:
        'A rule’s field covers itself and every path beneath it, and ' +
        'nothing else: never a pattern, nor a field that only starts the ' +
        'same way.',
      evidence: {
        code: [
          {
            file: 'src/domain/utils/access-field-matcher.util.ts',
            symbol: 'accessFieldMatcher',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-020',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-002',
      title: 'A field above a denied one is refused',
      statement:
        'A call naming a field above a denied field is refused, with refusal ' +
        'field.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-021',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-002',
      title: 'Field paths without positions',
      statement:
        'Field paths are checked without array positions or numeric ' +
        'segments, the same for field checks and for response projection.',
      evidence: {
        code: [
          {
            file: 'src/domain/utils/access-field-paths.util.ts',
            symbol: 'normalizeAccessFieldPath',
          },
          SERVICE,
          PROJECT,
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-022',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-002',
      title: 'Grants are keyed by actor',
      statement:
        'A role actor is given the rules of each of its role: keys; a system ' +
        'is given those of its system: key only, never a same-named role’s, ' +
        'and a role never a system’s.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/grants/static-access-grants.provider.ts',
            symbol: 'StaticAccessGrantsProvider',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-023',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-002',
      title: 'What a refusal sends',
      statement:
        'AccessRefusedException is a 403 with the errorCode ' +
        'ACCESS_REFUSED_ERROR, the client fault and the message "Not ' +
        'allowed to <action> <resource>"; the refusal and the refused ' +
        'fields are in its context.',
      evidence: {
        code: [
          {
            file: 'src/domain/exceptions/access-refused.exception.ts',
            symbol: 'AccessRefusedException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-024',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-002',
      title: 'A refusal names the actor by identity only',
      statement:
        'A refusal’s context names the actor by who they are only, ' +
        'whatever else the actor resolver added.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-025',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-002',
      title: 'When a refusal reports a gate',
      statement:
        'A denied or field refusal reports a gate only when every deny that ' +
        'refused it is pending and an allow covers what was refused; it ' +
        'reports the first gate given.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-026',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-002',
      title: 'assertFields decides under the route’s grant',
      statement:
        'assertFields checks fields under the action and resource the route ' +
        'let the call in on, reusing that decision without resolving rules ' +
        'again, and refuses a call no route checked.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-027',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-002',
      title: 'An access query service’s actor is a copy',
      statement:
        'AccessControlContext getActor returns a new copy of the actor on ' +
        'each call, a role actor’s roles frozen, so changing it changes ' +
        'neither the query nor a later copy.',
      evidence: {
        code: [
          {
            file: 'src/domain/access-control.context.ts',
            symbol: 'AccessControlContext',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-028',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-008',
      title: 'A checked response holds only readable fields',
      statement:
        'On a checked call, every field of the response as it reaches the ' +
        'filter that the actor may not read on the decided resource is ' +
        'removed, whatever the route’s action, in every item of an array and ' +
        'of a page, apart from a page’s counters (ACCESS-SEC-032); a caller ' +
        'who may write but not read is sent no field.',
      evidence: {
        code: [
          FILTER,
          PROJECT,
          {
            file: 'src/domain/utils/can-read-access-field.util.ts',
            symbol: 'canReadAccessField',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-029',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-008',
      title: 'Projecting a plain value',
      statement:
        'A value that is not a page is projected by copying only the own ' +
        'enumerable fields allowed, after toJSON, filtering every array item ' +
        'and dropping an object or array left with none; kept keys are ' +
        'defined as ordinary data, a __proto__ key included.',
      evidence: { code: [PROJECT] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-030',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-008',
      title: 'A value with no fields',
      statement:
        'A response value with no fields, such as a string, is sent only to ' +
        'a caller who may read the resource as a whole.',
      evidence: { code: [PROJECT] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-031',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-008',
      title: 'Class instances in a response',
      statement:
        'An instance with toJSON is projected into a plain object. An ' +
        'instance without one keeps its prototype, and each getter or method ' +
        'on it the caller may not read is shadowed by an undefined own ' +
        'property.',
      evidence: { code: [PROJECT] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-032',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-013',
      title: 'Pages',
      statement:
        'A value markPage marked is treated as a page: each data item is ' +
        'projected as its own record, the wrapper’s other fields are ' +
        'filtered, and its numeric count, total, page, pageCount and limit ' +
        'are kept whatever the read rules say. A value only shaped like a ' +
        'page is projected as a record, its counters included, and a field ' +
        'of one of its data items is sent only when the read rules allow ' +
        'it both at its own path and under data.',
      dependsOn: ['CRUD-INV-030'],
      evidence: { code: [PROJECT] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-033',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-008',
      title: 'An unchecked call is not filtered',
      statement:
        'A call with no recorded decision, or no app context, passes through ' +
        'the filter unchanged.',
      evidence: { code: [FILTER] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-034',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-008',
      title: 'Which filter is registered',
      statement:
        'The module registers AccessControlFilter as its app filter unless ' +
        'appFilter is false, which registers none, or an interceptor, which ' +
        'replaces it, a feature’s overrides read before the options; ' +
        'forFeature registers no app-wide filter.',
      evidence: {
        code: [
          {
            file: 'src/access-control.module-definition.ts',
            symbol: 'createAccessControlAppFilterProvider',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-035',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-007',
      title: 'The filter runs after route-level interceptors',
      statement:
        'The filter runs after the route’s and controller’s own ' +
        'interceptors on the way out, a route-level serializer included, so ' +
        'it projects the response that serializer produced. Where the ' +
        'module registers the filter application-wide, startup is refused ' +
        'when Nest’s ClassSerializerInterceptor, or a class extending it, ' +
        'registered application-wide by init(), request-scoped ones ' +
        'included, would run before the filter on the way out.',
      evidence: {
        code: [
          FILTER,
          {
            file: 'src/gateways/http/access-control-serializer-order.check.ts',
            symbol: 'AccessControlSerializerOrderCheck',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-036',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-011',
      title: 'The fields a value touches',
      statement:
        'accessFieldPaths lists the path of every leaf, an empty key ' +
        'included as an empty segment, as the value goes over the wire: ' +
        'after toJSON, without array positions, an empty object or array ' +
        'counted as a leaf, and the items of a batch merged.',
      evidence: {
        code: [
          {
            file: 'src/domain/utils/access-field-paths.util.ts',
            symbol: 'accessFieldPaths',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-037',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-009',
      title: 'The actor overlay',
      statement:
        'On an HTTP call with no ActorCtx, the overlay defines one from the ' +
        'actor resolver, immutably and as a frozen copy; it never replaces an ' +
        'actor already defined, defines nothing when nobody is acting, and ' +
        'never asks the resolver on another transport.',
      evidence: {
        code: [
          {
            file: 'src/gateways/access-context.overlay.ts',
            symbol: 'AccessContextOverlay',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-038',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-009',
      title: 'The decision source',
      statement:
        'AccessCtxDecisionSource returns the decision the route guard ' +
        'defined, and nothing for a call no route checked.',
      evidence: {
        code: [
          {
            file: 'src/gateways/access-ctx-decision.source.ts',
            symbol: 'AccessCtxDecisionSource',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-039',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-014',
      title: 'The CRUD policy leaves unchecked calls alone',
      statement:
        'AccessControlCrudPolicy lets a call no route grant checked through ' +
        'unchanged.',
      dependsOn: [...POLICY_RESTS_ON],
      evidence: { code: [POLICY] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-040',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-014',
      title: 'The CRUD policy checks each query field by its name',
      statement:
        'On every operation, each filter, or and sort field, a relation’s ' +
        'field as relation.field, and each search key at any depth of $and ' +
        'and $or, is checked by the name the request gives it, without array ' +
        'positions, as a field of the decided resource under the recorded ' +
        'read rules; one the actor may not read is refused with refusal ' +
        'field. So is one that is not among the route’s response paths, ' +
        'for every actor. When those paths are unknown, every query field ' +
        'is refused to an actor whose read of the resource a rule naming ' +
        'fields limits, allow or deny.',
      dependsOn: [...POLICY_RESTS_ON, 'CRUD-INV-031'],
      evidence: { code: [POLICY] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-041',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-014',
      title: 'A query field above a denied one is refused',
      statement:
        'A query field above a field the actor may not read is refused, ' +
        'since matching it tests the denied value.',
      dependsOn: [...POLICY_RESTS_ON],
      evidence: { code: [POLICY] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-042',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-014',
      title: 'A query field outside named read allows is refused',
      statement:
        'When the actor may read only named fields, a query field those ' +
        'allows don’t cover is refused with refusal field.',
      dependsOn: [...POLICY_RESTS_ON],
      evidence: { code: [POLICY] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-043',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-014',
      title: 'The CRUD policy checks what a write writes',
      statement:
        'Under the decided action, the policy checks through assertFields ' +
        'the paths accessFieldPaths lists of a create’s body and route ' +
        'parameters, an update’s body, and each item of a batch create with ' +
        'its route parameters; a field the actor may not write is refused.',
      dependsOn: [...POLICY_RESTS_ON],
      evidence: { code: [POLICY, SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-044',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-014',
      title: 'A replace needs the whole resource',
      statement:
        'A replace is refused when a deny for the decided action names any ' +
        'field, or no allow for it names no fields, since a replace erases ' +
        'what it leaves out.',
      dependsOn: [...POLICY_RESTS_ON],
      evidence: { code: [POLICY] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-045',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-014',
      title: 'What a CRUD policy refusal holds',
      statement:
        'A CRUD policy refusal is an AccessRefusedException whose context ' +
        'holds refusal field and the refused fields.',
      dependsOn: [...POLICY_RESTS_ON],
      evidence: { code: [POLICY] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-046',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-010',
      title: 'The route audit rules',
      statement:
        'requireAcl flags every route that is not public and has no grant. ' +
        'requireWriteGrants flags every route that may write (any method but ' +
        'GET, HEAD, OPTIONS, SEARCH, PROPFIND and QUERY; ALL counts) whose ' +
        'grants, its own else its controller’s, include read. Either fails ' +
        'startup when the route audit is on.',
      evidence: {
        code: [
          {
            file: 'src/gateways/http/require-acl-route-audit.rule.ts',
            symbol: 'RequireAclRouteAuditRule',
          },
          {
            file: 'src/gateways/http/require-write-grants-route-audit.rule.ts',
            symbol: 'RequireWriteGrantsRouteAuditRule',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-047',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-010',
      title: 'With no grants, nothing is granted',
      statement:
        'With neither settings.grants nor a grantsProvider, every checked ' +
        'route is refused.',
      evidence: {
        code: [
          {
            file: 'src/access-control.module-definition.ts',
            symbol: 'createAccessControlServiceProvider',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-048',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-011',
      title: 'An empty key is never written or sent',
      statement:
        'A call naming a field with an empty key, at any depth, is refused ' +
        'with refusal field whatever the rules, so a write body holding one ' +
        'is refused; a response drops every empty key.',
      evidence: {
        code: [
          SERVICE,
          PROJECT,
          {
            file: 'src/domain/utils/access-field-paths.util.ts',
            symbol: 'accessFieldPaths',
          },
        ],
      },
    },
    {
      kind: 'OVR',
      id: 'ACCESS-OVR-001',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-004',
      title: 'Resources left to the actor’s grants',
      statement:
        'A resource named in authority.except, and not governed by the ' +
        'authority, is decided by the actor’s grants alone, without asking ' +
        'the authority; a governed subject named there fails startup ' +
        '(ACCESS-SEC-009).',
      relaxes: 'ACCESS-SEC-006',
      option: 'forRoot.authority.except',
      evidence: {
        code: [
          SERVICE,
          {
            file: 'src/domain/interfaces/access-control-authority.interface.ts',
            symbol: 'AccessControlAuthorityInterface',
          },
        ],
      },
    },
    {
      kind: 'OVR',
      id: 'ACCESS-OVR-002',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-010',
      title: 'Routes exempt from requireAcl',
      statement:
        'A route listed under requireAcl in the route audit’s allow is not ' +
        'a requireAcl violation; an entry that names no route, or several, ' +
        'is itself a violation.',
      relaxes: 'ACCESS-SEC-046',
      option: 'routeAudit.allow.requireAcl',
      evidence: {
        code: [
          {
            file: 'src/gateways/http/require-acl-route-audit.rule.ts',
            symbol: 'RequireAclRouteAuditRule',
          },
        ],
      },
    },
    {
      kind: 'OVR',
      id: 'ACCESS-OVR-003',
      status: 'accepted',
      decidedIn: 'ACCESS-DEC-010',
      title: 'Routes exempt from requireWriteGrants',
      statement:
        'A route listed under requireWriteGrants in the route audit’s allow ' +
        'is not a requireWriteGrants violation; an entry that names no ' +
        'route, or several, is itself a violation.',
      relaxes: 'ACCESS-SEC-046',
      option: 'routeAudit.allow.requireWriteGrants',
      evidence: {
        code: [
          {
            file: 'src/gateways/http/require-write-grants-route-audit.rule.ts',
            symbol: 'RequireWriteGrantsRouteAuditRule',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'ACCESS-INV-001',
      status: 'observed',
      title: 'Static grants are validated at startup',
      statement:
        'Without a grantsProvider, settings.grants is validated when the ' +
        'module is built: each key must be role:<name> or system:<name>, ' +
        'and each rule set must be usable. Any problem fails startup with ' +
        'AccessRulesInvalidException, listing every problem.',
      evidence: {
        code: [
          {
            file: 'src/domain/utils/access-rule-problems.util.ts',
            symbol: 'accessGrantsProblems',
          },
          {
            file: 'src/access-control.module-definition.ts',
            symbol: 'createAccessControlServiceProvider',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'ACCESS-INV-002',
      status: 'observed',
      title: 'effectiveRules shows the rules an actor is decided by',
      statement:
        'effectiveRules returns the rules the acting actor is decided by, ' +
        'for a UI: with no authority, or one that gives no rules, the ' +
        'actor’s own; otherwise the authority’s rules on the subjects it ' +
        'decides, the actor’s allows on the subjects it leaves out, and ' +
        'every deny the actor holds. Allows come first, and each rule is a ' +
        'copy holding only action, subject, fields and inverted.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'INV',
      id: 'ACCESS-INV-003',
      status: 'observed',
      title: 'decision returns a copy of the route’s grant',
      statement:
        'decision(ctx) returns a copy of the grant the route let the call ' +
        'through on, its actor copied too, or undefined for a call no route ' +
        'checked.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'INV',
      id: 'ACCESS-INV-004',
      status: 'observed',
      title: 'The grants provider is asked on every check',
      statement:
        'Every check asks the grants provider for the actor’s rules, with ' +
        'the ctx and the actor; nothing is cached.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'INV',
      id: 'ACCESS-INV-005',
      status: 'observed',
      title: 'The base exception',
      statement:
        'AccessControlException has the errorCode ACCESS_CONTROL_ERROR and ' +
        'the internal fault by default; the module’s own throws of it are ' +
        'usage faults.',
      evidence: {
        code: [
          {
            file: 'src/domain/exceptions/access-control.exception.ts',
            symbol: 'AccessControlException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'ACCESS-INV-006',
      status: 'observed',
      title: 'Empty grant and query decorators throw',
      statement:
        '@AccessControlGrant() with no grants, and @AccessControlQuery() ' +
        'with no services, throw when applied.',
      evidence: {
        code: [
          {
            file: 'src/gateways/decorators/access-control-grant.decorator.ts',
            symbol: 'AccessControlGrant',
          },
          {
            file: 'src/gateways/decorators/access-control-query.decorator.ts',
            symbol: 'AccessControlQuery',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'ACCESS-INV-007',
      status: 'observed',
      title: 'forFeature overrides one module and adds nothing app-wide',
      statement:
        'forFeature’s settings, actorResolver, grantsProvider and ' +
        'queryServices replace the root’s for its module. Its own ' +
        'settings.grants replace the root’s grantsProvider too, unless it ' +
        'gives its own, and are validated at startup. It registers no ' +
        'application-wide filter or actor overlay.',
      evidence: {
        code: [
          {
            file: 'src/access-control.module.ts',
            symbol: 'AccessControlModule',
          },
          {
            file: 'src/access-control.module-definition.ts',
            symbol: 'createAccessControlProviders',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'ACCESS-INV-008',
      status: 'observed',
      title: 'Only forRoot and forRootAsync are global',
      statement:
        'forRoot and forRootAsync register a global module; register and ' +
        'registerAsync do not.',
      evidence: {
        code: [
          {
            file: 'src/access-control.module.ts',
            symbol: 'AccessControlModule',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-001',
      status: 'observed',
      commitment: 'will',
      title: 'The module',
      statement:
        'forRoot, forRootAsync, register and registerAsync each give a ' +
        'module providing the access control service, the guard and the ' +
        'response filter, configured from the options.',
      evidence: { code: [MODULE] },
      boundedBy: ['ACCESS-INV-001', 'ACCESS-INV-008', 'ACCESS-SEC-034'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-002',
      status: 'observed',
      commitment: 'will',
      title: 'Per-module options',
      statement:
        'forFeature, beside a forRoot, gives one module its own options in ' +
        'place of the root’s.',
      evidence: { code: [MODULE] },
      boundedBy: ['ACCESS-INV-007'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-003',
      status: 'observed',
      commitment: 'will',
      title: 'Grants in settings',
      statement:
        'settings.grants names, per actor key (role:<name> or ' +
        'system:<name>), the rules the default grants provider gives.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/config/interfaces/access-control-settings.interface.ts',
            symbol: 'AccessControlSettingsInterface',
          },
        ],
      },
      boundedBy: [
        'ACCESS-SEC-004',
        'ACCESS-SEC-005',
        'ACCESS-SEC-022',
        'ACCESS-SEC-047',
        'ACCESS-INV-001',
      ],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-004',
      status: 'observed',
      commitment: 'will',
      title: 'Rules from the implementer’s store',
      statement:
        'A grantsProvider gives the acting actor’s rules on every check, ' +
        'from wherever the implementer keeps them.',
      evidence: {
        code: [
          {
            file: 'src/domain/interfaces/access-grants-provider.interface.ts',
            symbol: 'AccessGrantsProviderInterface',
          },
        ],
      },
      boundedBy: ['ACCESS-SEC-017', 'ACCESS-INV-004'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-005',
      status: 'observed',
      commitment: 'will',
      title: 'Working out who is acting',
      statement:
        'An actorResolver works out who is acting on an HTTP call, and the ' +
        'module defines that actor on the call’s context for the handler.',
      evidence: {
        code: [
          {
            file: 'src/domain/interfaces/access-actor-resolver.interface.ts',
            symbol: 'AccessActorResolverInterface',
          },
        ],
      },
      boundedBy: ['ACCESS-SEC-002', 'ACCESS-SEC-003', 'ACCESS-SEC-037'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-006',
      status: 'observed',
      commitment: 'will',
      title: 'Sharing the repository’s authority',
      statement:
        'With an authority, a check is decided by the authority the ' +
        'repository decides by, narrowed by the actor’s denies.',
      evidence: {
        code: [
          {
            file: 'src/domain/interfaces/access-control-authority.interface.ts',
            symbol: 'AccessControlAuthorityInterface',
          },
        ],
      },
      boundedBy: [
        'ACCESS-SEC-006',
        'ACCESS-SEC-007',
        'ACCESS-SEC-008',
        'ACCESS-INV-002',
      ],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-007',
      status: 'observed',
      commitment: 'will',
      title: 'Resources the authority doesn’t decide',
      statement:
        'authority.except names resources the authority doesn’t govern, ' +
        'which the actor’s grants then decide alone.',
      evidence: {
        code: [
          {
            file: 'src/domain/interfaces/access-control-authority.interface.ts',
            symbol: 'AccessControlAuthorityInterface',
          },
        ],
      },
      boundedBy: ['ACCESS-SEC-008', 'ACCESS-SEC-009', 'ACCESS-SEC-010'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-008',
      status: 'observed',
      commitment: 'will',
      title: 'The response filter',
      statement:
        'appFilter chooses the application-wide response filter: the ' +
        'module’s by default, none with false, or the interceptor given.',
      evidence: {
        code: [
          {
            file: 'src/access-control.module-definition.ts',
            symbol: 'createAccessControlAppFilterProvider',
          },
        ],
      },
      boundedBy: [
        'ACCESS-SEC-028',
        'ACCESS-SEC-033',
        'ACCESS-SEC-034',
        'ACCESS-SEC-035',
      ],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-009',
      status: 'observed',
      commitment: 'will',
      title: 'Registering access query services',
      statement:
        'queryServices registers the access query services a module’s ' +
        'routes name.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/config/interfaces/access-control-options-extras.interface.ts',
            symbol: 'AccessControlOptionsExtrasInterface',
          },
        ],
      },
      boundedBy: ['ACCESS-SEC-011'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-010',
      status: 'observed',
      commitment: 'will',
      title: 'Extra imports',
      statement:
        'imports adds modules to the access control module, for an async ' +
        'options factory to inject from.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/config/interfaces/access-control-options-extras.interface.ts',
            symbol: 'AccessControlOptionsExtrasInterface',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-011',
      status: 'observed',
      commitment: 'will',
      title: 'Route grants, any verb',
      statement:
        '@AccessControlGrant declares the grants a route or controller is ' +
        'checked on, with any action verb.',
      evidence: {
        code: [
          {
            file: 'src/gateways/decorators/access-control-grant.decorator.ts',
            symbol: 'AccessControlGrant',
          },
        ],
      },
      boundedBy: [
        'ACCESS-SEC-001',
        'ACCESS-SEC-004',
        'ACCESS-SEC-012',
        'ACCESS-SEC-016',
        'ACCESS-INV-006',
      ],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-012',
      status: 'observed',
      commitment: 'will',
      title: 'Grant shortcuts',
      statement:
        'AccessControlReadOne, ReadMany, CreateOne, CreateMany, UpdateOne, ' +
        'ReplaceOne, DeleteOne, SoftDeleteOne and RestoreOne each grant one ' +
        'fixed action on the resource given.',
      evidence: {
        code: [
          {
            file: 'src/gateways/decorators/access-control-read-one.decorator.ts',
            symbol: 'AccessControlReadOne',
          },
        ],
      },
      boundedBy: ['ACCESS-SEC-016'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-013',
      status: 'observed',
      commitment: 'will',
      title: 'Record checks',
      statement:
        '@AccessControlQuery names access query services that decide a ' +
        'route’s call once a grant lets it in.',
      evidence: {
        code: [
          {
            file: 'src/gateways/decorators/access-control-query.decorator.ts',
            symbol: 'AccessControlQuery',
          },
        ],
      },
      boundedBy: ['ACCESS-SEC-011', 'ACCESS-SEC-012', 'ACCESS-INV-006'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-014',
      status: 'observed',
      commitment: 'will',
      title: 'Checking in a handler',
      statement:
        'can answers whether the acting actor may take an action on a ' +
        'resource, optionally on given fields.',
      evidence: { code: [SERVICE] },
      boundedBy: [
        'ACCESS-SEC-002',
        'ACCESS-SEC-004',
        'ACCESS-SEC-005',
        'ACCESS-SEC-006',
        'ACCESS-SEC-007',
        'ACCESS-SEC-019',
      ],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-015',
      status: 'observed',
      commitment: 'will',
      title: 'Refusing in a handler',
      statement:
        'assert lets a call through when the acting actor may take the ' +
        'action, and throws AccessRefusedException when not.',
      evidence: { code: [SERVICE] },
      boundedBy: ['ACCESS-SEC-023', 'ACCESS-SEC-024', 'ACCESS-SEC-025'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-016',
      status: 'observed',
      commitment: 'will',
      title: 'Checking a body’s fields on a checked route',
      statement:
        'assertFields checks the fields a handler names under the grant the ' +
        'route let the call through on.',
      evidence: { code: [SERVICE] },
      boundedBy: ['ACCESS-SEC-020', 'ACCESS-SEC-021', 'ACCESS-SEC-026'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-017',
      status: 'observed',
      commitment: 'will',
      title: 'Reading the route’s decision',
      statement:
        'decision names the grant a route let the call through on: who is ' +
        'acting, the action and the resource.',
      evidence: { code: [SERVICE] },
      boundedBy: ['ACCESS-INV-003'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-018',
      status: 'observed',
      commitment: 'will',
      title: 'Showing permissions in a UI',
      statement:
        'effectiveRules lists the rules the acting actor is decided by, for ' +
        'a UI to show what they may do.',
      evidence: { code: [SERVICE] },
      boundedBy: ['ACCESS-SEC-002', 'ACCESS-INV-002'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-019',
      status: 'observed',
      commitment: 'will',
      title: 'Building blocks for a guard of the implementer’s',
      statement:
        'resolve, authorize and refusal expose the steps of a check: who is ' +
        'acting with which rules, what an authority allows, and why a call ' +
        'is refused.',
      evidence: { code: [SERVICE] },
      boundedBy: [
        'ACCESS-SEC-006',
        'ACCESS-SEC-007',
        'ACCESS-SEC-017',
        'ACCESS-SEC-025',
      ],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-020',
      status: 'observed',
      commitment: 'will',
      title: 'Checking grants before saving them',
      statement:
        'accessGrantsProblems lists what keeps a set of grants from being ' +
        'used, empty when the module would accept them.',
      evidence: {
        code: [
          {
            file: 'src/domain/utils/access-rule-problems.util.ts',
            symbol: 'accessGrantsProblems',
          },
        ],
      },
      boundedBy: ['ACCESS-INV-001'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-021',
      status: 'observed',
      commitment: 'will',
      title: 'Listing the fields a body touches',
      statement:
        'accessFieldPaths lists the field paths of a value as it would be ' +
        'sent.',
      evidence: {
        code: [
          {
            file: 'src/domain/utils/access-field-paths.util.ts',
            symbol: 'accessFieldPaths',
          },
        ],
      },
      boundedBy: ['ACCESS-SEC-036'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-022',
      status: 'observed',
      commitment: 'will',
      title: 'The default grants provider',
      statement:
        'StaticAccessGrantsProvider gives each actor the rules its keys ' +
        'name in a fixed set of grants.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/grants/static-access-grants.provider.ts',
            symbol: 'StaticAccessGrantsProvider',
          },
        ],
      },
      boundedBy: ['ACCESS-SEC-022'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-023',
      status: 'observed',
      commitment: 'will',
      title: 'An ActorCtx-first resolver',
      statement:
        'ActorCtxResolver returns the actor already on the call’s context, ' +
        'else asks the fallback resolver given.',
      evidence: {
        code: [
          {
            file: 'src/gateways/actor-ctx.resolver.ts',
            symbol: 'ActorCtxResolver',
          },
        ],
      },
      boundedBy: ['ACCESS-SEC-003'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-024',
      status: 'observed',
      commitment: 'will',
      title: 'Looking up the route’s decision',
      statement:
        'AccessCtxDecisionSource returns the decision the route guard ' +
        'recorded on a call’s context.',
      evidence: {
        code: [
          {
            file: 'src/gateways/access-ctx-decision.source.ts',
            symbol: 'AccessCtxDecisionSource',
          },
        ],
      },
      boundedBy: ['ACCESS-SEC-038'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-025',
      status: 'observed',
      commitment: 'will',
      title: 'What an access query service decides from',
      statement:
        'AccessControlContext hands an access query service the call’s ' +
        'context, its execution context and request, the permitted grant ' +
        'and the ability.',
      evidence: {
        code: [
          {
            file: 'src/domain/access-control.context.ts',
            symbol: 'AccessControlContext',
          },
        ],
      },
      boundedBy: ['ACCESS-SEC-027'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-026',
      status: 'observed',
      commitment: 'will',
      title: 'The refusal categories',
      statement:
        'ACCESS_REFUSALS lists every refusal a check can report, for logs ' +
        'and handling.',
      evidence: {
        code: [
          {
            file: 'src/domain/interfaces/access-refusal.type.ts',
            symbol: 'ACCESS_REFUSALS',
          },
        ],
      },
      boundedBy: ['ACCESS-SEC-023'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-027',
      status: 'candidate',
      commitment: 'will',
      title: 'One base class for every module exception',
      statement:
        'Every exception the module throws extends AccessControlException, ' +
        'so one catch handles them all.',
      evidence: {
        code: [
          {
            file: 'src/domain/exceptions/access-control.exception.ts',
            symbol: 'AccessControlException',
          },
        ],
      },
      boundedBy: ['ACCESS-INV-005'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-028',
      status: 'observed',
      commitment: 'will',
      title: 'Injecting the resolved settings',
      statement:
        'ACCESS_CONTROL_MODULE_SETTINGS_TOKEN injects the settings the ' +
        'module resolved from its options.',
      evidence: {
        code: [
          {
            file: 'src/access-control.constants.ts',
            symbol: 'ACCESS_CONTROL_MODULE_SETTINGS_TOKEN',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-029',
      status: 'observed',
      commitment: 'will',
      title: 'A deny waiting on a decision',
      statement:
        'A deny marked pending refuses as any deny does, and its refusal ' +
        'names the gate it waits on.',
      evidence: { code: [SERVICE] },
      boundedBy: ['ACCESS-SEC-025'],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-030',
      status: 'observed',
      commitment: 'will',
      title: 'Checking CRUD requests',
      statement:
        'AccessControlCrudPolicy, given to CRUD as its request policy, ' +
        'checks a request’s query fields and body under the grant the route ' +
        'let the call through on.',
      evidence: { code: [POLICY] },
      dependsOn: POLICY_RESTS_ON,
      boundedBy: [
        'ACCESS-SEC-039',
        'ACCESS-SEC-040',
        'ACCESS-SEC-041',
        'ACCESS-SEC-042',
        'ACCESS-SEC-043',
        'ACCESS-SEC-044',
        'ACCESS-SEC-045',
      ],
    },
    {
      kind: 'FEAT',
      id: 'ACCESS-FEAT-031',
      status: 'observed',
      commitment: 'will',
      title: 'Route audit rules',
      statement:
        'requireAcl and requireWriteGrants add the module’s rules to the ' +
        'route audit, flagging routes no grant checks and write routes ' +
        'granted only read.',
      evidence: {
        code: [
          {
            file: 'src/gateways/http/require-acl-route-audit.rule.ts',
            symbol: 'RequireAclRouteAuditRule',
          },
          {
            file: 'src/gateways/http/require-write-grants-route-audit.rule.ts',
            symbol: 'RequireWriteGrantsRouteAuditRule',
          },
        ],
      },
      boundedBy: ['ACCESS-SEC-046'],
    },
  ],
  retired: [],
  expectations: {
    options: [
      {
        path: 'forRoot.settings.grants',
        absentMeans:
          '{}: the default provider grants nothing, so every checked route ' +
          'is refused unless an authority allows it (ACCESS-SEC-047). ' +
          'Grants are used only when no grantsProvider is set: a ' +
          'grantsProvider gives the rules in their place.',
        classification: 'feature-switch',
        entry: 'ACCESS-FEAT-003',
      },
      {
        path: 'forRoot.grantsProvider',
        absentMeans:
          'A StaticAccessGrantsProvider over settings.grants, validated at ' +
          'startup (ACCESS-INV-001).',
        classification: 'feature-switch',
        entry: 'ACCESS-FEAT-004',
      },
      {
        path: 'forRoot.actorResolver',
        absentMeans:
          'Only an ActorCtx already on the call names an actor, and no ' +
          'overlay defines one; a checked call without it is refused ' +
          'no-actor (ACCESS-SEC-002, ACCESS-SEC-037).',
        classification: 'feature-switch',
        entry: 'ACCESS-FEAT-005',
      },
      {
        path: 'forRoot.authority',
        absentMeans: 'The actor’s rules decide every check alone.',
        classification: 'feature-switch',
        entry: 'ACCESS-FEAT-006',
      },
      {
        path: 'forRoot.authority.except',
        absentMeans: 'The authority decides every route (ACCESS-SEC-006).',
        classification: 'override',
        entry: 'ACCESS-OVR-001',
      },
      {
        path: 'forRoot.appFilter',
        absentMeans:
          'AccessControlFilter runs as an application-wide interceptor ' +
          '(ACCESS-SEC-034). Rules name fields as the response is when it ' +
          'reaches the filter: an application-wide serializer the filter ' +
          'runs after (one registered in the root’s providers, or imported ' +
          'before the module) is applied to what the filter left; one ' +
          'imported after the module runs first, and the filter sees what ' +
          'it produced. Startup is refused when that one is a ' +
          'ClassSerializerInterceptor (ACCESS-SEC-035).',
        classification: 'feature-switch',
        entry: 'ACCESS-FEAT-008',
      },
      {
        path: 'forRoot.queryServices',
        absentMeans:
          'No access query service is registered by the module; one a ' +
          'route names is found in the application’s other modules.',
        classification: 'feature-switch',
        entry: 'ACCESS-FEAT-009',
      },
      {
        path: 'forRoot.imports',
        absentMeans: 'Only the module’s own configuration is imported.',
        classification: 'feature-switch',
        entry: 'ACCESS-FEAT-010',
      },
      {
        path: 'forFeature.settings',
        absentMeans:
          'The root’s settings, and the root’s grantsProvider if it sets ' +
          'one. A feature’s own grants are used in place of the root’s ' +
          'grantsProvider unless the feature sets its own (ACCESS-INV-007).',
        classification: 'feature-switch',
        entry: 'ACCESS-FEAT-002',
      },
      {
        path: 'forFeature.actorResolver',
        absentMeans: 'The root’s actorResolver.',
        classification: 'feature-switch',
        entry: 'ACCESS-FEAT-002',
      },
      {
        path: 'forFeature.grantsProvider',
        absentMeans: 'The root’s grantsProvider.',
        classification: 'feature-switch',
        entry: 'ACCESS-FEAT-002',
      },
      {
        path: 'forFeature.authority',
        absentMeans: 'The root’s authority.',
        classification: 'feature-switch',
        entry: 'ACCESS-FEAT-002',
      },
      {
        path: 'check.fields',
        absentMeans:
          'can and assert check the resource only: a deny naming fields ' +
          'doesn’t refuse, and an allow naming some fields lets the ' +
          'resource through.',
        classification: 'feature-switch',
        entry: 'ACCESS-FEAT-014',
      },
      {
        path: 'rule.pending',
        absentMeans: 'A deny is final, and its refusal names no gate.',
        classification: 'feature-switch',
        entry: 'ACCESS-FEAT-029',
      },
      {
        path: 'routeAudit.allow.requireAcl',
        absentMeans:
          'Every non-public route with no grant is a violation ' +
          '(ACCESS-SEC-046).',
        classification: 'override',
        entry: 'ACCESS-OVR-002',
      },
      {
        path: 'routeAudit.allow.requireWriteGrants',
        absentMeans:
          'Every write route granted only read is a violation ' +
          '(ACCESS-SEC-046).',
        classification: 'override',
        entry: 'ACCESS-OVR-003',
      },
    ],
  },
  ports: [],
  adapterSlots: [],
});
