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
      status: 'candidate',
      title: 'A route with no grant is not checked',
      statement:
        'A route whose handler and controller declare no grant passes the ' +
        'guard without resolving an actor.',
      evidence: { code: [GUARD] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-002',
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
      title: 'A governed subject cannot be excepted',
      statement:
        'Startup fails with AccessRulesInvalidException when except names a ' +
        'subject the authority governs.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-010',
      status: 'candidate',
      title: 'except is copied at construction',
      statement:
        'The except list is copied when the service is constructed, so a ' +
        'later change to the option’s array changes no check.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-011',
      status: 'candidate',
      title: 'Access query services',
      statement:
        'A route with access query services but no grant fails with ' +
        'AccessControlException. Query services run only after a grant lets ' +
        'the call in, are handed the permitted grant’s query, and get the ' +
        'request on HTTP only; a call no service allows is refused.',
      evidence: { code: [GUARD] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-012',
      status: 'candidate',
      title: 'A route’s grants replace its controller’s',
      statement:
        'A route’s own grants, and its own access query services, replace ' +
        'its controller’s; they are never merged.',
      evidence: { code: [GUARD] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-013',
      status: 'candidate',
      title: 'The guard defines the actor once',
      statement:
        'After a call passes, the guard defines ActorCtx immutably, as a ' +
        'frozen copy of the actor, unless one is already defined.',
      evidence: { code: [GUARD] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-014',
      status: 'candidate',
      title: 'The guard records its decision, once',
      statement:
        'After a call passes, the guard defines AccessDecisionCtx as an ' +
        'immutable overlay holding the permitted grant and the ability. It ' +
        'decides a call at most once, and a decision defined by other code ' +
        'does not count as checked.',
      evidence: { code: [GUARD] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-015',
      status: 'candidate',
      title: 'The check runs before any interceptor',
      statement:
        'As a route guard, the check runs before every interceptor, so a ' +
        'route interceptor cannot answer a checked route first.',
      evidence: { code: [GUARD] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-016',
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
      title: 'A field above a denied one is refused',
      statement:
        'A call naming a field above a denied field is refused, with refusal ' +
        'field.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-021',
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
      title: 'A refusal names the actor by identity only',
      statement:
        'A refusal’s context names the actor by who they are only, ' +
        'whatever else the actor resolver added.',
      evidence: { code: [SERVICE] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-025',
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
      title: 'An access query service’s actor is a frozen copy',
      statement:
        'AccessControlContext getActor returns a frozen copy of the actor.',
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
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
      title: 'A value with no fields',
      statement:
        'A response value with no fields, such as a string, is sent only to ' +
        'a caller who may read the resource as a whole.',
      evidence: { code: [PROJECT] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-031',
      status: 'candidate',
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
      status: 'candidate',
      title: 'Pages',
      statement:
        'A value whose data is an array and whose count, total, page and ' +
        'pageCount are numbers is treated as a page: each data item is ' +
        'projected as its own record, the wrapper’s other fields are ' +
        'filtered, and those counters and a numeric limit are kept whatever ' +
        'the read rules say.',
      evidence: { code: [PROJECT] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-033',
      status: 'candidate',
      title: 'An unchecked call is not filtered',
      statement:
        'A call with no recorded decision, or no app context, passes through ' +
        'the filter unchanged.',
      evidence: { code: [FILTER] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-034',
      status: 'candidate',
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
      status: 'candidate',
      title: 'The filter runs after route-level interceptors',
      statement:
        'The filter runs after the route’s and controller’s own ' +
        'interceptors on the way out, a route-level serializer included, so ' +
        'it projects the response that serializer produced.',
      evidence: { code: [FILTER] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-036',
      status: 'candidate',
      title: 'The fields a value touches',
      statement:
        'accessFieldPaths lists the path of every leaf under a non-empty ' +
        'key, as the value goes over the wire: after toJSON, without array ' +
        'positions, an empty object or array counted as a leaf, and the ' +
        'items of a batch merged.',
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
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
      title: 'The CRUD policy checks each query field by its name',
      statement:
        'On every operation, each filter, or and sort field, a relation’s ' +
        'field as relation.field, and each search key at any depth of $and ' +
        'and $or, is checked by the name the request gives it, without array ' +
        'positions, as a field of the decided resource under the recorded ' +
        'read rules; one the actor may not read is refused with refusal ' +
        'field.',
      dependsOn: [...POLICY_RESTS_ON],
      evidence: { code: [POLICY] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-041',
      status: 'candidate',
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
      status: 'candidate',
      title: 'A query field outside named read allows is refused',
      statement:
        'When the actor may read only named fields, a query field those ' +
        'allows don’t cover, one that does not exist included, is refused ' +
        'with refusal field.',
      dependsOn: [...POLICY_RESTS_ON],
      evidence: { code: [POLICY] },
    },
    {
      kind: 'SEC',
      id: 'ACCESS-SEC-043',
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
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
      status: 'candidate',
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
        'forFeature’s settings, actorResolver and queryServices replace the ' +
        'root’s for its module; with no grantsProvider in either, its ' +
        'grants decide its checks. It registers no application-wide filter ' +
        'or actor overlay.',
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
  ],
  retired: [],
  expectations: { options: [] },
  ports: [],
  adapterSlots: [],
});
