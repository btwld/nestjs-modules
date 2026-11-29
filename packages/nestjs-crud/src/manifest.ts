/**
 * `@concepta/nestjs-crud/manifest`
 *
 * The CRUD module's manifest: its security invariants, behavioural
 * invariants, feature commitments and registered overrides, each linked to
 * the tests that cover it, plus the options an app declares and the code an
 * app supplies. Read by tooling; checked against the code, the decision
 * records and the test results.
 */
import { defineManifest } from '@concepta/nestjs-core/manifest-tools';

export const manifest = defineManifest({
  schemaVersion: 1,
  module: 'CRUD',
  package: '@concepta/nestjs-crud',
  baseline: 'adc089af12af44e088b92f3b674d09c1963ebe08',
  asvsVersion: '5.0.0',
  entries: [
    {
      kind: 'SEC',
      id: 'CRUD-SEC-001',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-002',
      title: 'The request policy is asked before every operation',
      statement:
        'Each built-in resolver (adapter, operation and CQRS) awaits the ' +
        'request policy before dispatching list, read, create, createBatch, ' +
        'update, replace, delete, softDelete or restore. A policy that throws ' +
        'stops the operation with its own status, and nothing is written.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/resolvers/crud-adapter.resolver.ts',
            symbol: 'CrudAdapterResolver',
          },
          {
            file: 'src/infrastructure/resolvers/crud-operation.resolver.ts',
            symbol: 'CrudOperationResolver',
          },
          {
            file: 'src/infrastructure/resolvers/crud-cqrs.resolver.ts',
            symbol: 'CrudCqrsResolver',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-002',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-002',
      title: 'What the request policy is handed',
      statement:
        'The policy is handed the CRUD context, whose operation is the ' +
        'route’s, and the request body on create, update and replace, or ' +
        '{ bulk } on createBatch; no body on list, read, delete, softDelete ' +
        'or restore.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/policies/interfaces/crud-request.interface.ts',
            symbol: 'CrudRequestInterface',
          },
          {
            file: 'src/infrastructure/resolvers/crud-adapter.resolver.ts',
            symbol: 'CrudAdapterResolver',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-003',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-009',
      title: 'A registered module’s own request policy replaces the root’s',
      statement:
        'A forRoot, forRootAsync, register, registerAsync or forFeature ' +
        'module provides the request policy that the resolvers it provides ' +
        'require, the default resolver included for forFeature: its own ' +
        'requestPolicy, else the root’s. Its own is used instead of the ' +
        'root’s, never combined with it.',
      evidence: {
        code: [
          {
            file: 'src/crud.module-definition.ts',
            symbol: 'createCrudProviders',
          },
          {
            file: 'src/crud.module-definition.ts',
            symbol: 'createCrudRootRequestPolicyProvider',
          },
          {
            file: 'src/crud.module-definition.ts',
            symbol: 'createCrudFeatureRequestPolicyProvider',
          },
          {
            file: 'src/crud.module.ts',
            symbol: 'CrudModule#forFeature',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-004',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-001',
      title: 'An unknown filter field is refused before the repository',
      statement:
        'In the CRUD adapter, a root field of filter, or, s, a path param or ' +
        'the route’s default filter that is not a reported column of the ' +
        'entity is refused with 400 before the repository is called, on ' +
        'list, read and every write’s pre-read, inside compound conditions ' +
        'too. A relation-tagged field, and a column the caller may not read, ' +
        'are left to the repository to refuse.',
      dependsOn: [
        'REPOSITORY-SEC-006',
        'REPOSITORY-SEC-007',
        'REPOSITORY-SEC-020',
      ],
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#validateWhereFields',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-005',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-001',
      title: 'An unknown sort field is refused before the repository',
      statement:
        'In the CRUD adapter, on list, a sort field, or the route’s default ' +
        'sort field, that is not a reported column of the entity is refused ' +
        'with 400 before the repository is called. A relation-tagged sort ' +
        'key is left to the repository to refuse.',
      dependsOn: ['REPOSITORY-SEC-006', 'REPOSITORY-SEC-007'],
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#validateSortFields',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-006',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-001',
      title: 'An unknown select field is refused before the repository',
      statement:
        'In the CRUD adapter, on list and read, a select field that is not a ' +
        'column of the entity is refused with 400 before the repository is ' +
        'called. A selected column the route’s allow or exclude leaves out ' +
        'is not passed on, except the primary and persist columns, which are ' +
        'always added.',
      dependsOn: ['REPOSITORY-SEC-020', 'REPOSITORY-SEC-022'],
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#getSelectFields',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-007',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-005',
      title: 'List and read narrow through select or within',
      statement:
        'In the CRUD adapter, list and read pass a request’s select fields, ' +
        'with the persist and primary columns, to the repository as select. ' +
        'Without select fields they pass the route’s columns, with the ' +
        'persist and primary columns, as within, when that list is not empty.',
      dependsOn: [
        'REPOSITORY-FEAT-031',
        'REPOSITORY-SEC-022',
        'REPOSITORY-SEC-020',
        'REPOSITORY-SEC-009',
      ],
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#getReadColumns',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-008',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-004',
      title: 'Only supported filter operators are accepted',
      statement:
        'A filter or or condition whose operator is not one of the ' +
        'supported comparison operators is refused with 400 ' +
        'CRUD_QUERY_VALIDATOR_ERROR.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-query.validator.ts',
            symbol: 'validateComparisonOperator',
          },
          {
            file: 'src/infrastructure/request/crud-query.parser.ts',
            symbol: 'CrudQueryParser#conditionParser',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-009',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-004',
      title: 'A filter value is required and typed',
      statement:
        'A filter or or condition must carry a value, except with $null and ' +
        '$nnull, and each value must be a non-empty string, a number, a ' +
        'boolean or an ISO date, or it is refused with 400 ' +
        'CRUD_QUERY_PARSER_ERROR.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-query.parser.ts',
            symbol: 'CrudQueryParser#conditionParser',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-010',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-001',
      title: 'A dotted filter field names one relation and one field',
      statement:
        'A dotted filter field must be exactly relation.field, both parts ' +
        'non-empty, or it is refused with 400 CRUD_QUERY_PARSER_ERROR.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-query.parser.ts',
            symbol: 'CrudQueryParser#conditionParser',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-011',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-004',
      title: 'A search must be a JSON object',
      statement:
        'An s parameter that is not valid JSON, or not a JSON object, is ' +
        'refused with 400 CRUD_QUERY_PARSER_ERROR.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-query.parser.ts',
            symbol: 'CrudQueryParser#parseSearchQueryParam',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-012',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-004',
      title: 'Search operators take arguments of the right shape',
      statement:
        'In an s parameter, and in a default filter given in search form, ' +
        '$in and $nin need an array, $between a two-element array, and a ' +
        'field’s operator object a known operator, or the request is ' +
        'refused with 400.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-scondition.converter.ts',
            symbol: 'SConditionConverter',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-013',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-022',
      title: 'Numeric query parameters must be numbers',
      statement:
        'limit, offset, page and includeDeleted must parse as numbers that ' +
        'read back exactly as given, or the request is refused with 400 ' +
        'CRUD_QUERY_VALIDATOR_ERROR.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-query.parser.ts',
            symbol: 'CrudQueryParser#numericParser',
          },
          {
            file: 'src/infrastructure/request/crud-query.validator.ts',
            symbol: 'validateNumeric',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-014',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-005',
      title: 'A route maxLimit caps a larger limit',
      statement:
        'In the CRUD adapter, on a route with maxLimit, a limit (from the ' +
        'request, else the route) above maxLimit is taken as maxLimit, and ' +
        'list takes maxLimit when neither gives one.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#getTake',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-015',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-011',
      title: 'Path params must be configured and typed',
      statement:
        'A path param must be configured with a field and a type through ' +
        '@CrudParams or the controller’s request.params, or the request ' +
        'is refused with 400 CRUD_QUERY_VALIDATOR_ERROR; a ' +
        'number or uuid param that does not parse as one is refused the ' +
        'same way.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-query.parser.ts',
            symbol: 'CrudQueryParser#paramParser',
          },
          {
            file: 'src/infrastructure/request/crud-query.validator.ts',
            symbol: 'validateParamOption',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-016',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-011',
      title: 'Path params pin the row and override the body',
      statement:
        'In the CRUD adapter, each path param configured through @CrudParams ' +
        'or the controller’s request.params is ANDed as an equality into ' +
        'the where of list, read and every write’s pre-read, and its value ' +
        'replaces the body’s value for the same key on create, createBatch, ' +
        'update and replace.',
      dependsOn: ['REPOSITORY-SEC-001', 'REPOSITORY-SEC-024'],
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#buildWhere',
          },
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#prepareEntityBeforeSave',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-017',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-004',
      title: 'Caller text in a refusal message is sanitized',
      statement:
        'Caller text echoed in a CRUD 400 message is passed through ' +
        'sanitizeForMessage, which removes markup and quote characters, ' +
        'every control character and the line and paragraph separators, ' +
        'and keeps at most 100 characters.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/validation.ts',
            symbol: 'sanitizeForMessage',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-018',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-007',
      title: 'An unexpected handler error is an internal 500',
      statement:
        'The built-in list and read handlers rethrow an HTTP exception ' +
        'unchanged and wrap any other error as CRUD_QUERY_ERROR, a 500 with ' +
        'fault internal.',
      evidence: {
        code: [
          {
            file: 'src/application/queries/handlers/crud-list.handler.ts',
            symbol: 'CrudListHandler',
          },
          {
            file: 'src/application/queries/handlers/crud-read.handler.ts',
            symbol: 'CrudReadHandler',
          },
          {
            file: 'src/infrastructure/exceptions/crud-query.exception.ts',
            symbol: 'CrudQueryException',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-019',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-007',
      title: 'An object response goes through its response schema',
      statement:
        'Every object response a CRUD route returns, other than a file ' +
        'stream, is validated against the route’s response schema (the ' +
        'paginated one for a page, else the resource one), and the ' +
        'schema’s validated output is what is sent.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/interceptors/crud-serialize.interceptor.ts',
            symbol: 'CrudSerializeInterceptor#serialize',
          },
          {
            file: 'src/infrastructure/interceptors/crud-serialize.interceptor.ts',
            symbol: 'CrudSerializeInterceptor#toSchema',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-020',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-012',
      title: 'A response that fails its schema is an internal 500',
      statement:
        'A response that fails its schema is refused with a 500 CRUD_ERROR ' +
        'of fault internal and is not sent. The schema’s issues are in ' +
        'neither its message nor its safe message, only in its original ' +
        'error.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/interceptors/crud-serialize.interceptor.ts',
            symbol: 'CrudSerializeInterceptor#toSchema',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-021',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-007',
      title: 'An object response with no schema is not sent',
      statement:
        'An object response for which no response schema resolves is ' +
        'refused with a 500 CRUD_ERROR instead of being sent.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/interceptors/crud-serialize.interceptor.ts',
            symbol: 'CrudSerializeInterceptor#serialize',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-022',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-007',
      title: 'Serialization options resolve per handler',
      statement:
        'A handler’s serialization schemas resolve per call, an ' +
        'operation’s own over the controller’s, without changing the stored ' +
        'decorator metadata, so one handler’s resolution never reaches ' +
        'another.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/interceptors/crud-serialize.interceptor.ts',
            symbol: 'CrudSerializeInterceptor#getOptions',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-023',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-008',
      title: 'Repository calls carry the request’s CRUD context',
      statement:
        'Every repository call the CRUD adapter makes carries the request’s ' +
        'CRUD context as ctx.',
      dependsOn: [
        'REPOSITORY-SEC-015',
        'REPOSITORY-SEC-016',
        'REPOSITORY-SEC-041',
      ],
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-024',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-008',
      title: 'Each operation maps to one action category',
      statement:
        'operationToAction maps create and createBatch to CREATE, list and ' +
        'read to READ, update, replace and restore to UPDATE, and delete and ' +
        'softDelete to DELETE; the CRUD context’s action is set from it, and ' +
        'CrudActionCategory admits only those four.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/crud-infra.utils.ts',
            symbol: 'operationToAction',
          },
          {
            file: 'src/infrastructure/specifications/interfaces/crud-action-category.type.ts',
            symbol: 'CrudActionCategory',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-025',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-008',
      title: 'forFeature builds its adapter over the entity’s repository',
      statement:
        'The adapter provider forFeature creates is constructed with the ' +
        'repository registered under the controller’s entity key, and that ' +
        'key is imported from the repository module; a key the root does not ' +
        'register fails startup.',
      dependsOn: ['REPOSITORY-SEC-075', 'REPOSITORY-SEC-069'],
      evidence: {
        code: [
          { file: 'src/crud.module.ts', symbol: 'CrudModule' },
          {
            file: 'src/infrastructure/utils/create-crud-adapter-provider.ts',
            symbol: 'createCrudAdapterProvider',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-026',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-006',
      title: 'A CRUD body is validated against its resolved schema',
      statement:
        'Each CrudBody parameter is validated against the schema its ' +
        'decorator metadata resolves (the parameter’s own, else the ' +
        'method’s, else the class’s; the batch schema on createBatch), with ' +
        'the validation options resolved the same way; allowEmpty: false ' +
        'refuses an empty object.',
      dependsOn: ['REPOSITORY-SEC-001', 'REPOSITORY-SEC-024'],
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/controller/crud-init-validation.decorator.ts',
            symbol: 'CrudInitValidation',
          },
          {
            file: 'src/infrastructure/utils/crud-empty-body-guard.util.ts',
            symbol: 'withEmptyBodyGuard',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-027',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-013',
      title: 'A write’s pre-read is not narrowed',
      statement:
        'The row update, replace, delete, softDelete and restore read ' +
        'before writing is read with no select, within or join.',
      dependsOn: ['REPOSITORY-SEC-002'],
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#getOneOrFail',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-028',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-014',
      title: 'A search keeps every key of every branch',
      statement:
        'In an s parameter, and in a default filter given in search form, ' +
        'the keys of an object, of each $and branch and of each $or branch ' +
        'are ANDed; $and branches are ANDed together and $or branches ORed, ' +
        'and keys beside $or are ANDed with it. $and and $or that are not ' +
        'arrays, and any key beside $and, are refused with 400.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-scondition.converter.ts',
            symbol: 'SConditionConverter',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-031',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-020',
      title: 'A list is capped at 100 unless opted out',
      statement:
        'A list route with no maxLimit of its own takes the maxLimit in ' +
        'forRoot’s settings, else 100, whatever order CRUD modules are ' +
        'imported in: only forRoot takes settings. A maxLimit of false, on ' +
        'the route or in forRoot’s settings, is the only way a list is ' +
        'left uncapped.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/interceptors/crud-context.overlay.ts',
            symbol: 'CrudContextOverlay',
          },
          {
            file: 'src/crud.module-definition.ts',
            symbol: 'createCrudSettingsProvider',
          },
          {
            file: 'src/crud.module-definition.ts',
            symbol: 'createCrudRootSettingsReader',
          },
          {
            file: 'src/infrastructure/decorators/routes/crud-max-limit.decorator.ts',
            symbol: 'CrudMaxLimit',
          },
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#getTake',
          },
        ],
      },
    },
    {
      kind: 'OVR',
      id: 'CRUD-OVR-001',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-020',
      title: 'A maxLimit of false leaves a list uncapped',
      statement:
        'A maxLimit of false in forRoot’s settings leaves every list route ' +
        'with no maxLimit of its own uncapped, and @CrudMaxLimit(false) ' +
        'leaves its route uncapped. A list with no limit then returns every ' +
        'row.',
      relaxes: 'CRUD-SEC-031',
      option: 'forRoot.settings.maxLimit',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/interceptors/crud-context.overlay.ts',
            symbol: 'CrudContextOverlay',
          },
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#getTake',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-032',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-021',
      title: 'Paging values are whole and non-negative',
      statement:
        'limit, offset and page must be whole numbers of zero or more, or ' +
        'the request is refused with 400 CRUD_QUERY_VALIDATOR_ERROR.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-query.parser.ts',
            symbol: 'CrudQueryParser#pagingParser',
          },
          {
            file: 'src/infrastructure/request/crud-query.validator.ts',
            symbol: 'validatePaging',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-033',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-023',
      title: 'A $between gives two values',
      statement: `A filter or or condition, or an s search, with $between must give exactly two values, or it is refused with 400 CRUD_QUERY_PARSER_ERROR.`,
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-query.parser.ts',
            symbol: 'CrudQueryParser#conditionParser',
          },
          {
            file: 'src/infrastructure/request/crud-scondition.converter.ts',
            symbol: 'SConditionConverter',
          },
        ],
        decisions: ['CRUD-DEC-023'],
        findings: ['CRUD-FND-067'],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-034',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-021',
      title: 'A read is always limited to the route’s columns',
      statement:
        'A CRUD route whose allow and exclude leave none of its entity’s ' +
        'columns is refused at startup with CRUD_DECORATOR_ERROR. On list, ' +
        'read and a write’s narrowed read, a read with no select is still ' +
        'limited to the route’s columns, even when none is left, and a ' +
        'select the route’s allow and exclude leave with no column is ' +
        'refused with 400.',
      dependsOn: ['REPOSITORY-SEC-022'],
      evidence: {
        code: [
          {
            file: 'src/infrastructure/services/crud-route-columns.check.ts',
            symbol: 'CrudRouteColumnsCheck',
          },
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#getReadColumns',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-035',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-021',
      title: 'An entity key has one CRUD adapter',
      statement:
        'Each entity key, case kept, has its own CRUD adapter token. Two or ' +
        'more adapters registered for one key are refused at startup with ' +
        'CRUD_DECORATOR_ERROR unless CRUD built every one from the same ' +
        'class over the same repository, so every route of the key is ' +
        'served alike.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/services/crud-adapter-registration.check.ts',
            symbol: 'CrudAdapterRegistrationCheck',
          },
          {
            file: 'src/infrastructure/utils/crud-infra.utils.ts',
            symbol: 'getDynamicAdapterToken',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-036',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-021',
      title: 'An operation’s own params pin its row',
      statement:
        'An operation’s own request.params, given on its decorator or its ' +
        'operations entry, replace the controller’s for that route and pin ' +
        'its row the same way.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/get-route-option-decorators.ts',
            symbol: 'getRouteOptionDecorators',
          },
          {
            file: 'src/infrastructure/utils/configurable-crud.builder.ts',
            symbol: 'ConfigurableCrudBuilder#applyGivenOptions',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-030',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-016',
      title: 'A soft delete or restore answers with a narrowed read',
      statement:
        'With returnDeleted or returnRestored, softDelete and restore answer ' +
        'with the row read again after the write, narrowed by the route as a ' +
        'read is, never with the row read before it. Without them, nothing ' +
        'more is read.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#softDelete',
          },
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#restore',
          },
        ],
      },
    },
    {
      kind: 'SEC',
      id: 'CRUD-SEC-029',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-019',
      title: 'The builder applies every option it is given',
      statement:
        'ConfigurableCrudBuilder applies the controller’s extraDecorators ' +
        'on every path, after setExtras transforms the options. A hybrid ' +
        'entry for a method the class already has applies each route option ' +
        'it gives (extraDecorators, path, request body, validation, ' +
        'requireVersion, serialization, transactional, API docs, query or ' +
        'command class and handler) and keeps the method’s own setting for ' +
        'each option it doesn’t give. Options for a method the class ' +
        'inherits are refused at startup with CRUD_DECORATOR_ERROR. The ' +
        'builder binds only the parameters a method doesn’t bind itself, and refuses ' +
        'at startup an inherited method that would need any binding or a ' +
        'given handler.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/configurable-crud.builder.ts',
            symbol: 'ConfigurableCrudBuilder',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-001',
      status: 'observed',
      title: 'A missing row is a 404 on update and read',
      statement:
        'Update and read answer with a 404 NotFoundException when no row ' +
        'matches the request.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#getOneOrFail',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-002',
      status: 'observed',
      title: 'Restore finds a soft-deleted row',
      statement:
        'Restore looks up its row with soft-deleted rows included, without ' +
        'includeDeleted being sent.',
      dependsOn: ['REPOSITORY-SEC-039'],
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#restore',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-003',
      status: 'observed',
      title: 'Create needs an object body',
      statement: 'Create refuses a body that is not an object with a 400.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#create',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-004',
      status: 'observed',
      title: 'CreateBatch needs a non-empty bulk',
      statement:
        'CreateBatch refuses with a 400 a body that is not an object, a bulk ' +
        'that is empty, and a bulk any of whose elements is not an object, ' +
        'so it writes every element or none.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#createBatch',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-005',
      status: 'observed',
      title: 'If-Match is checked only on writes',
      statement:
        'If-Match is not evaluated on a read. On update, a weak tag, a tag ' +
        'list, a non-numeric tag or an unquoted value is refused with 400.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-precondition.parser.ts',
            symbol: 'parseIfMatch',
          },
          {
            file: 'src/infrastructure/interceptors/crud-context.overlay.ts',
            symbol: 'CrudContextOverlay#resolve',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-006',
      status: 'observed',
      title: 'requireVersion needs a versioned If-Match',
      statement:
        'On a route with requireVersion, a write without an If-Match naming ' +
        'a version is refused with 428; If-Match: * names none.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/interceptors/crud-context.overlay.ts',
            symbol: 'CrudContextOverlay#resolve',
          },
          {
            file: 'src/infrastructure/exceptions/crud-precondition-required.exception.ts',
            symbol: 'CrudPreconditionRequiredException',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-007',
      status: 'observed',
      title: 'A versioned If-Match needs a version column',
      statement:
        'An If-Match naming a version on an entity with no version column ' +
        'is refused with 400.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/interceptors/crud-context.overlay.ts',
            symbol: 'CrudContextOverlay#resolve',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-008',
      status: 'observed',
      title: 'A stale If-Match conflicts',
      statement:
        'On update, delete and softDelete, an If-Match naming a version the ' +
        'row has moved past is refused with 409.',
      dependsOn: ['REPOSITORY-INV-002', 'REPOSITORY-FEAT-033'],
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#update',
          },
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#delete',
          },
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#softDelete',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-009',
      status: 'observed',
      title: 'A strong ETag only on a single resource',
      statement:
        'Read sends a strong ETag of the row’s version; list, and a read ' +
        'narrowed with select, send no strong ETag.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/interceptors/crud-etag.interceptor.ts',
            symbol: 'CrudETagInterceptor#applyETag',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-010',
      status: 'observed',
      title: 'A context failure is an internal 500',
      statement:
        'A failure that is not an HTTP exception while the CRUD context is ' +
        'built is a 500 CRUD_CONTEXT_ERROR; an HTTP exception passes ' +
        'unchanged.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/interceptors/crud-context.overlay.ts',
            symbol: 'CrudContextOverlay#resolve',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-011',
      status: 'observed',
      title: 'The CRUD context exists only on CRUD handlers',
      statement:
        'The CRUD context is attached only to a handler whose controller ' +
        'has an entity and which has a CRUD operation.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/interceptors/crud-context.overlay.ts',
            symbol: 'CrudContextOverlay#attach',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-012',
      status: 'observed',
      title: 'An unconfigured route fails before the policy',
      statement:
        'The operation and CQRS resolvers throw, before asking the request ' +
        'policy, for a route whose query or command (or handler) is not ' +
        'configured.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/resolvers/crud-operation.resolver.ts',
            symbol: 'CrudOperationResolver',
          },
          {
            file: 'src/infrastructure/resolvers/crud-cqrs.resolver.ts',
            symbol: 'CrudCqrsResolver',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-013',
      status: 'observed',
      title: 'CRUD decorators refuse a wrong target',
      statement:
        'Each CRUD metadata decorator refuses, with CRUD_DECORATOR_ERROR, a ' +
        'target it does not apply to (class, method or parameter).',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/util/apply-assert-target.decorator.ts',
            symbol: 'applyAssertTarget',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-014',
      status: 'observed',
      title: 'The builder needs an entity',
      statement:
        'ConfigurableCrudBuilder refuses, with CRUD_DECORATOR_ERROR, a ' +
        'controller class with no entity metadata.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/configurable-crud.builder.ts',
            symbol: 'ConfigurableCrudBuilder#build',
          },
          {
            file: 'src/infrastructure/utils/configurable-crud.builder.ts',
            symbol: 'ConfigurableCrudBuilder#buildHybrid',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-015',
      status: 'observed',
      title: 'The builder needs CRUD operations or an adapter',
      statement:
        'ConfigurableCrudBuilder refuses, with CRUD_DECORATOR_ERROR, a ' +
        'controller class with an entity but no resolved CRUD operations and ' +
        'no adapter, as @CrudEntity without @CrudController leaves it.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/configurable-crud.builder.ts',
            symbol: 'ConfigurableCrudBuilder#build',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-016',
      status: 'observed',
      title: 'One method per generated operation',
      statement:
        'ConfigurableCrudBuilder refuses generated operations that resolve ' +
        'to the same method name.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/configurable-crud.builder.ts',
            symbol: 'ConfigurableCrudBuilder#validateOperations',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-017',
      status: 'observed',
      title: 'A hybrid entry may not take over another operation’s method',
      statement:
        'ConfigurableCrudBuilder refuses a hybrid operations entry whose ' +
        'method already exists with a different operation.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/configurable-crud.builder.ts',
            symbol: 'ConfigurableCrudBuilder#buildHybrid',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-018',
      status: 'observed',
      title: 'Builder options need a class or operations',
      statement:
        'ConfigurableCrudBuilder refuses options that give neither a ' +
        'controller class nor an operations array.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/configurable-crud.builder.ts',
            symbol: 'ConfigurableCrudBuilder#build',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-019',
      status: 'observed',
      title: 'Every operation method resolves its query or command',
      statement:
        'CrudInit refuses an operation method whose query or command class, ' +
        'or handler, cannot be resolved.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/controller/crud-init-query.decorator.ts',
            symbol: 'CrudInitQuery',
          },
          {
            file: 'src/infrastructure/decorators/controller/crud-init-command.decorator.ts',
            symbol: 'CrudInitCommand',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-020',
      status: 'observed',
      title: 'Documented schemas need the JSON Schema bridge',
      statement:
        'A response schema, or (with @nestjs/swagger installed) a request ' +
        'body schema, without the JSON Schema bridge is refused when the ' +
        'decorators are applied.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/util/apply-api-response.decorator.ts',
            symbol: 'applyApiResponse',
          },
          {
            file: 'src/infrastructure/decorators/controller/crud-init-api-body.decorator.ts',
            symbol: 'CrudInitApiBody',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-021',
      status: 'observed',
      title: 'CrudApiOperation needs an own property',
      statement:
        'CrudApiOperation refuses a property the decorated target does not ' +
        'own.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/openapi/crud-api-operation.decorator.ts',
            symbol: 'CrudApiOperation',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-022',
      status: 'observed',
      title: 'CrudBody needs a method',
      statement: 'CrudBody refuses a property that is not a method.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/crud-infra.utils.ts',
            symbol: 'getMethodHandler',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-023',
      status: 'observed',
      title: 'Deduplicated metadata needs objects',
      statement:
        'Reading metadata deduplicated by a property (joins by relation, ' +
        'sorts by field) refuses an element that is not an object.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/services/crud-metadata.service.ts',
            symbol: 'CrudMetadata',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-024',
      status: 'candidate',
      title: 'How route metadata resolves',
      statement:
        'A route’s restrictions only combine: its filter is the method’s ' +
        'ANDed with the class’s, its allow is the columns both name, and ' +
        'its exclude, persist, sort and join are the union of the method’s ' +
        'and the class’s. Its other options resolve from the method, then ' +
        'the class and its ancestors, the first defined winning.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/services/crud-metaview.service.ts',
            symbol: 'CrudMetaview#getContextOptions',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-025',
      status: 'candidate',
      title: 'Default path params',
      statement:
        'With no params configured, a route under @CrudController uses an ' +
        'id param of type string as the primary key; a route with no ' +
        'CrudParams anywhere, without @CrudController, uses an id param of ' +
        'type number.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/services/crud-metaview.service.ts',
            symbol: 'CrudMetaview#getContextOptions',
          },
          {
            file: 'src/infrastructure/decorators/controller/crud-controller.decorator.ts',
            symbol: 'CrudController',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-026',
      status: 'observed',
      title: 'A generated controller’s transactional setting',
      statement:
        'A generated controller with transactional set makes its operations ' +
        'transactional and its list and read not; an operation’s own ' +
        'transactional setting wins.',
      dependsOn: ['REPOSITORY-SEC-081'],
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/configurable-crud.builder.ts',
            symbol: 'ConfigurableCrudBuilder#getTransactionalDecorator',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-027',
      status: 'observed',
      title: 'Page and batch schema shapes',
      statement:
        'paginatedSchema strips keys it does not declare and refuses an item ' +
        'that fails the item schema; createBatchSchema refuses an empty ' +
        'bulk.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/schemas/crud-response-paginated.schema.ts',
            symbol: 'paginatedSchema',
          },
          {
            file: 'src/infrastructure/schemas/crud-create-batch.schema.ts',
            symbol: 'createBatchSchema',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-028',
      status: 'observed',
      title: 'A search replaces filter and or',
      statement:
        'When an s parameter is present, the filter and or parameters are ' +
        'not parsed.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-query.parser.ts',
            symbol: 'CrudQueryParser#parseQuery',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-029',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-010',
      title: 'A CRUD write that names a row needs read permission',
      statement:
        'Update, replace, delete, softDelete and restore read the row they ' +
        'name before writing it, as the caller, so the caller needs read ' +
        'permission as well as the write’s own action. Without it, the read ' +
        'is refused and nothing is written, whether or not the route returns ' +
        'the row.',
      dependsOn: ['REPOSITORY-SEC-015'],
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#getOneOrFail',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-030',
      status: 'observed',
      title: 'A list route’s page is marked as a page',
      statement:
        'On a list route, the response schema’s output for a page is marked ' +
        'with markPage, so isPage is true of the value sent. Nothing else ' +
        'CrudSerializeInterceptor sends is marked: not a list route’s ' +
        'other values, nor a page-shaped value from any other route.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/interceptors/crud-serialize.interceptor.ts',
            symbol: 'CrudSerializeInterceptor#serialize',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-031',
      status: 'observed',
      title: 'A request carries its route’s response paths',
      statement:
        'A CRUD request’s context holds responsePaths: every field path ' +
        'of one record the route’s response schema sends, without array ' +
        'positions. It is undefined when that schema’s output can’t be ' +
        'described in full, as when it transforms the record or passes ' +
        'unknown keys through. The array is frozen, and each read of the ' +
        'context gets its own copy, so code that runs before a request ' +
        'policy can’t change the paths the policy reads.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/crud-response-paths.util.ts',
            symbol: 'crudResponsePaths',
          },
          {
            file: 'src/infrastructure/interceptors/crud-context.overlay.ts',
            symbol: 'CrudContextOverlay',
          },
        ],
      },
    },
    {
      kind: 'INV',
      id: 'CRUD-INV-032',
      status: 'observed',
      title: 'A malformed search is a parser refusal',
      statement: `Every malformed s search is refused with 400 CRUD_QUERY_PARSER_ERROR: one that is not JSON or not an object, a non-array $and or $or, an $and beside other keys, an empty operator object, an unknown operator, and an $in, $nin or $between not given the values it takes.`,
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-scondition.converter.ts',
            symbol: 'SConditionConverter',
          },
          {
            file: 'src/infrastructure/request/crud-query.parser.ts',
            symbol: 'CrudQueryParser#parseSearchQueryParam',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-001',
      status: 'observed',
      commitment: 'will',
      title: 'List',
      statement:
        'A list route returns a page of rows with data, count, total, page, pageCount and limit.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/operations/crud-list.decorator.ts',
            symbol: 'CrudList',
          },
        ],
      },
      boundedBy: [
        'CRUD-SEC-001',
        'CRUD-SEC-004',
        'CRUD-SEC-005',
        'CRUD-SEC-007',
        'CRUD-SEC-014',
      ],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-002',
      status: 'observed',
      commitment: 'will',
      title: 'Read',
      statement:
        'A read route returns the one row its path params and query name.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/operations/crud-read.decorator.ts',
            symbol: 'CrudRead',
          },
        ],
      },
      boundedBy: [
        'CRUD-SEC-001',
        'CRUD-SEC-004',
        'CRUD-SEC-007',
        'CRUD-INV-001',
      ],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-003',
      status: 'observed',
      commitment: 'will',
      title: 'Create',
      statement:
        'A create route writes one row from the request body and returns it.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/operations/crud-create.decorator.ts',
            symbol: 'CrudCreate',
          },
        ],
      },
      boundedBy: [
        'CRUD-SEC-001',
        'CRUD-SEC-016',
        'CRUD-SEC-026',
        'CRUD-INV-003',
      ],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-004',
      status: 'observed',
      commitment: 'will',
      title: 'CreateBatch',
      statement:
        'A createBatch route writes the rows of the request’s bulk and returns them.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/operations/crud-create-batch.decorator.ts',
            symbol: 'CrudCreateBatch',
          },
        ],
      },
      boundedBy: [
        'CRUD-SEC-001',
        'CRUD-SEC-016',
        'CRUD-SEC-026',
        'CRUD-INV-004',
      ],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-005',
      status: 'observed',
      commitment: 'will',
      title: 'Update',
      statement:
        'An update route merges the request body into the row it names and returns the row.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/operations/crud-update.decorator.ts',
            symbol: 'CrudUpdate',
          },
        ],
      },
      boundedBy: [
        'CRUD-SEC-001',
        'CRUD-SEC-016',
        'CRUD-SEC-027',
        'CRUD-INV-001',
      ],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-006',
      status: 'observed',
      commitment: 'will',
      title: 'Replace',
      statement:
        'A replace route writes the request body over the row it names and returns the row.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/operations/crud-replace.decorator.ts',
            symbol: 'CrudReplace',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-001', 'CRUD-SEC-016', 'CRUD-SEC-027'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-007',
      status: 'observed',
      commitment: 'will',
      title: 'Delete',
      statement: 'A delete route removes the row it names and answers 204.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/operations/crud-delete.decorator.ts',
            symbol: 'CrudDelete',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-001', 'CRUD-SEC-027'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-008',
      status: 'observed',
      commitment: 'will',
      title: 'SoftDelete',
      statement:
        'A softDelete route soft deletes the row it names and answers 204.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/operations/crud-soft-delete.decorator.ts',
            symbol: 'CrudSoftDelete',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-001', 'CRUD-SEC-027'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-009',
      status: 'observed',
      commitment: 'will',
      title: 'Restore',
      statement: 'A restore route restores the soft-deleted row it names.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/operations/crud-restore.decorator.ts',
            symbol: 'CrudRestore',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-001', 'CRUD-SEC-027', 'CRUD-INV-002'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-010',
      status: 'observed',
      commitment: 'will',
      title: 'filter and or query parameters',
      statement:
        'filter conditions (field||$operator||value) narrow a list, and or conditions widen it.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-query.parser.ts',
            symbol: 'CrudQueryParser#conditionParser',
          },
        ],
      },
      boundedBy: [
        'CRUD-SEC-004',
        'CRUD-SEC-008',
        'CRUD-SEC-009',
        'CRUD-SEC-010',
      ],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-011',
      status: 'observed',
      commitment: 'will',
      title: 'Search parameter',
      statement:
        'An s parameter gives a JSON condition for a list, in place of filter and or.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-query.parser.ts',
            symbol: 'CrudQueryParser#parseSearchQueryParam',
          },
        ],
      },
      boundedBy: [
        'CRUD-SEC-004',
        'CRUD-SEC-011',
        'CRUD-SEC-012',
        'CRUD-INV-028',
      ],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-012',
      status: 'observed',
      commitment: 'will',
      title: 'sort query parameter',
      statement: 'sort parameters (field,ASC|DESC) order a list.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-query.parser.ts',
            symbol: 'CrudQueryParser#sortParser',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-005'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-013',
      status: 'observed',
      commitment: 'will',
      title: 'Paging',
      statement:
        'limit and page page a list, and the page envelope reports count, total, page and pageCount.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#getTake',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-013', 'CRUD-SEC-014'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-014',
      status: 'observed',
      commitment: 'will',
      title: 'select query parameter',
      statement:
        'select fields narrow a list or read to those columns, with the primary and persist columns.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#getSelectFields',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-006', 'CRUD-SEC-007'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-015',
      status: 'observed',
      commitment: 'will',
      title: 'allow and exclude',
      statement:
        '@CrudAllow and @CrudExclude narrow the columns a list or read returns.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/routes/crud-allow.decorator.ts',
            symbol: 'CrudAllow',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-006', 'CRUD-SEC-007'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-016',
      status: 'observed',
      commitment: 'will',
      title: 'persist',
      statement: '@CrudPersist columns are always read by a list or read.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/routes/crud-persist.decorator.ts',
            symbol: 'CrudPersist',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-007'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-017',
      status: 'accepted',
      decidedIn: 'CRUD-DEC-003',
      commitment: 'will',
      title: 'includeDeleted',
      statement:
        'includeDeleted=1 includes soft-deleted rows in a list or read of an entity with a delete date column.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/adapters/crud.adapter.ts',
            symbol: 'CrudAdapter#buildFindOptions',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-013'],
      dependsOn: ['REPOSITORY-SEC-005'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-018',
      status: 'observed',
      commitment: 'will',
      title: 'Route default filter',
      statement: '@CrudFilter gives a condition that narrows a list.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/routes/crud-filter.decorator.ts',
            symbol: 'CrudFilter',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-004', 'CRUD-SEC-012'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-019',
      status: 'observed',
      commitment: 'will',
      title: 'Route joins',
      statement:
        'A route’s join option, set with @CrudJoin, joins the named relations into a list.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/routes/crud-join.decorator.ts',
            symbol: 'CrudJoin',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-004'],
      dependsOn: ['REPOSITORY-SEC-007'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-020',
      status: 'observed',
      commitment: 'will',
      title: 'Path params',
      statement:
        '@CrudParams declares the path params, each with a field and a type, that name the row.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/routes/crud-params.decorator.ts',
            symbol: 'CrudParams',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-015', 'CRUD-SEC-016'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-021',
      status: 'observed',
      commitment: 'will',
      title: 'If-Match',
      statement:
        'An update with an If-Match naming the row’s current version succeeds and advances the version.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/request/crud-precondition.parser.ts',
            symbol: 'parseIfMatch',
          },
        ],
      },
      boundedBy: ['CRUD-INV-005', 'CRUD-INV-007', 'CRUD-INV-008'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-022',
      status: 'observed',
      commitment: 'will',
      title: 'requireVersion',
      statement:
        '@CrudRequireVersion makes a versioned If-Match required on a route’s writes; a write that sends one succeeds.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/routes/crud-require-version.decorator.ts',
            symbol: 'CrudRequireVersion',
          },
        ],
      },
      boundedBy: ['CRUD-INV-006'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-023',
      status: 'observed',
      commitment: 'will',
      title: 'ETag',
      statement:
        'A read of a versioned entity sends the row’s version as a strong ETag.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/interceptors/crud-etag.interceptor.ts',
            symbol: 'CrudETagInterceptor#applyETag',
          },
        ],
      },
      boundedBy: ['CRUD-INV-009'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-024',
      status: 'observed',
      commitment: 'will',
      title: 'Response serialization',
      statement:
        'A route’s response is shaped by its resource or paginated schema.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/routes/crud-serialize.decorator.ts',
            symbol: 'CrudSerialize',
          },
        ],
      },
      boundedBy: [
        'CRUD-SEC-019',
        'CRUD-SEC-020',
        'CRUD-SEC-021',
        'CRUD-SEC-022',
      ],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-025',
      status: 'observed',
      commitment: 'will',
      title: 'Page and batch schemas',
      statement:
        'paginatedSchema builds a page schema from an item schema, and createBatchSchema a bulk body schema.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/schemas/crud-response-paginated.schema.ts',
            symbol: 'paginatedSchema',
          },
        ],
      },
      boundedBy: ['CRUD-INV-027'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-026',
      status: 'observed',
      commitment: 'will',
      title: 'returnDeleted and returnRestored',
      statement:
        'With returnDeleted, delete returns the row it removed; with ' +
        'returnRestored, restore returns the row. Set on the controller, ' +
        'each reaches every route that sets none, and an inherited method ' +
        'whose status it would change is refused at startup with ' +
        'CRUD_DECORATOR_ERROR.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/routes/crud-return-restored.decorator.ts',
            symbol: 'CrudReturnRestored',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-027'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-027',
      status: 'observed',
      commitment: 'will',
      title: 'The CRUD context',
      statement:
        'A CRUD handler is given the CRUD context, with the path params parsed to their declared types.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/interceptors/crud-context.overlay.ts',
            symbol: 'CrudCtx',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-024', 'CRUD-INV-011'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-028',
      status: 'observed',
      commitment: 'will',
      title: 'requestPolicy option',
      statement:
        'forRoot, forRootAsync, register, registerAsync and forFeature take ' +
        'a requestPolicy that decides whether each CRUD request may run; with ' +
        'none given anywhere, an allow-all policy lets every request run.',
      evidence: {
        code: [
          {
            file: 'src/crud.module-definition.ts',
            symbol: 'createCrudProviders',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-001', 'CRUD-SEC-002', 'CRUD-SEC-003'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-029',
      status: 'observed',
      commitment: 'will',
      title: 'Resolver kinds',
      statement:
        'A route dispatches through the adapter resolver, or the operation or CQRS resolver it names.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/routes/crud-resolver.decorator.ts',
            symbol: 'CrudResolver',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-001', 'CRUD-INV-012'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-030',
      status: 'observed',
      commitment: 'will',
      title: 'forRoot and register',
      statement:
        'CrudModule.forRoot provides the CRUD module and its settings globally, and register provides the CRUD providers within one module.',
      evidence: {
        code: [{ file: 'src/crud.module.ts', symbol: 'CrudModule' }],
      },
      boundedBy: ['CRUD-SEC-003'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-031',
      status: 'observed',
      commitment: 'will',
      title: 'forFeature',
      statement:
        'CrudModule.forFeature builds a controller from its crud options and imports the entity’s repository.',
      evidence: {
        code: [{ file: 'src/crud.module.ts', symbol: 'CrudModule' }],
      },
      boundedBy: ['CRUD-SEC-025'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-032',
      status: 'observed',
      commitment: 'will',
      title: 'ConfigurableCrudBuilder',
      statement:
        'ConfigurableCrudBuilder generates a controller from options, completes a decorated one, or adds operations to one; setExtras transforms the options first.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/configurable-crud.builder.ts',
            symbol: 'ConfigurableCrudBuilder',
          },
        ],
      },
      boundedBy: [
        'CRUD-INV-014',
        'CRUD-INV-015',
        'CRUD-INV-016',
        'CRUD-INV-017',
      ],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-033',
      status: 'observed',
      commitment: 'will',
      title: 'Controller options',
      statement: `@CrudController sets a controller’s path, entity, name, adapter, resolver, request and response options, and passes host, version, scope and durable to Nest’s @Controller().`,
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/controller/crud-controller.decorator.ts',
            symbol: 'CrudController',
          },
        ],
      },
      boundedBy: ['CRUD-INV-025'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-034',
      status: 'observed',
      commitment: 'will',
      title: 'Per-operation options',
      statement: 'A generated operation can name its own command handler.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/configurable-crud.builder.ts',
            symbol: 'ConfigurableCrudBuilder',
          },
        ],
      },
      boundedBy: ['CRUD-INV-016'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-035',
      status: 'observed',
      commitment: 'will',
      title: 'OpenAPI documentation',
      statement:
        'The CRUD decorators document each route’s responses and body, and CrudApiBody adds body options.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/openapi/crud-api-body.decorator.ts',
            symbol: 'CrudApiBody',
          },
        ],
      },
      boundedBy: ['CRUD-INV-020'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-036',
      status: 'observed',
      commitment: 'will',
      title: 'CrudSpec',
      statement:
        'CrudSpec gives hook specifications that match on a request’s operation or action.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/specifications/crud-spec.factory.ts',
            symbol: 'CrudSpec',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-024'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-037',
      status: 'observed',
      commitment: 'will',
      title: 'Adapter wiring',
      statement: 'createCrudAdapterProvider provides an entity’s CRUD adapter.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/utils/create-crud-adapter-provider.ts',
            symbol: 'createCrudAdapterProvider',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-025'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-038',
      status: 'observed',
      commitment: 'will',
      title: 'Body schemas',
      statement: 'An operation’s body schema validates its request body.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/controller/crud-init-validation.decorator.ts',
            symbol: 'CrudInitValidation',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-026'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-039',
      status: 'observed',
      commitment: 'will',
      title: 'CrudQueryParams',
      statement:
        '@CrudQueryParams gives a hand-written route the parsed CRUD query.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/decorators/params/crud-query-params.decorator.ts',
            symbol: 'CrudQueryParams',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-008', 'CRUD-SEC-011', 'CRUD-SEC-013'],
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-040',
      status: 'observed',
      commitment: 'wont',
      title: '@nestjs/cqrs only behind optional/cqrs',
      statement:
        'The package imports @nestjs/cqrs only from its ./optional/cqrs entry ' +
        'point, where CrudCqrsResolver is exported.',
      evidence: {
        code: [
          {
            file: 'src/infrastructure/resolvers/crud-cqrs.resolver.ts',
            symbol: 'CrudCqrsResolver',
          },
        ],
      },
    },
    {
      kind: 'FEAT',
      id: 'CRUD-FEAT-041',
      status: 'observed',
      commitment: 'will',
      title: 'A startup warning when no request policy is set',
      statement:
        'When neither forRoot nor a module registering CRUD gives a ' +
        'requestPolicy, startup logs one warning that every CRUD request ' +
        'runs. A policy given anywhere, including an allow-all one, logs ' +
        'none.',
      evidence: {
        code: [
          {
            file: 'src/crud.module-definition.ts',
            symbol: 'createCrudProviders',
          },
          {
            file: 'src/crud.module-definition.ts',
            symbol: 'createCrudRootRequestPolicyProvider',
          },
        ],
      },
      boundedBy: ['CRUD-SEC-003'],
    },
  ],
  retired: [],
  expectations: {
    options: [
      {
        path: 'forRoot.requestPolicy',
        absentMeans:
          'The root provides an allow-all policy: every CRUD request runs ' +
          'unless a module registering CRUD gives its own, and startup ' +
          'warns (CRUD-FEAT-028, CRUD-FEAT-041).',
        classification: 'feature-switch',
        entry: 'CRUD-FEAT-028',
      },
      {
        path: 'forRoot.settings.maxLimit',
        absentMeans:
          'A list route with no maxLimit of its own is capped at 100 ' +
          '(CRUD-SEC-031).',
        classification: 'override',
        entry: 'CRUD-OVR-001',
      },
      {
        path: 'register.requestPolicy',
        absentMeans:
          'The module’s resolvers use the root’s policy (CRUD-SEC-003), ' +
          'else an allow-all policy, and startup warns (CRUD-FEAT-028, ' +
          'CRUD-FEAT-041).',
        classification: 'feature-switch',
        entry: 'CRUD-FEAT-028',
      },
      {
        path: 'forFeature.requestPolicy',
        absentMeans:
          'The feature’s controllers run the root’s policy (CRUD-SEC-003).',
        classification: 'feature-switch',
        entry: 'CRUD-FEAT-028',
      },
      {
        path: 'route.query.maxLimit',
        absentMeans:
          'The settings’ maxLimit applies, else 100 (CRUD-SEC-014, ' +
          'CRUD-SEC-031).',
        classification: 'override',
        entry: 'CRUD-OVR-001',
      },
      {
        path: 'query.includeDeleted',
        absentMeans:
          'Soft-deleted rows are left out of a list or read; with ' +
          'includeDeleted=1 they are read on any route of an entity with a ' +
          'delete date column.',
        classification: 'unclassified',
      },
      {
        path: 'route.query.allow',
        absentMeans:
          'The route’s columns are every reported column of the entity, less ' +
          'exclude.',
        classification: 'feature-switch',
        entry: 'CRUD-FEAT-015',
      },
      {
        path: 'route.query.exclude',
        absentMeans: 'No column is taken out of the route’s columns.',
        classification: 'feature-switch',
        entry: 'CRUD-FEAT-015',
      },
      {
        path: 'route.query.persist',
        absentMeans: 'Only the primary columns are added to a narrowed read.',
        classification: 'feature-switch',
        entry: 'CRUD-FEAT-016',
      },
      {
        path: 'route.query.join',
        absentMeans: 'A list or read joins no relation.',
        classification: 'feature-switch',
        entry: 'CRUD-FEAT-019',
      },
      {
        path: 'route.query.filter',
        absentMeans: 'No route filter is added to a read’s where.',
        classification: 'feature-switch',
        entry: 'CRUD-FEAT-018',
      },
      {
        path: 'route.query.sort',
        absentMeans: 'A list with no ?sort= passes no order.',
        classification: 'feature-switch',
        entry: 'CRUD-FEAT-012',
      },
      {
        path: 'route.query.limit',
        absentMeans:
          'A list with no ?limit= takes its maxLimit (100 by default), or ' +
          'every row when maxLimit is false.',
        classification: 'feature-switch',
        entry: 'CRUD-FEAT-013',
      },
      {
        path: 'route.request.requireVersion',
        absentMeans: 'If-Match is optional.',
        classification: 'feature-switch',
        entry: 'CRUD-FEAT-022',
      },
      {
        path: 'route.response.returnDeleted',
        absentMeans: 'Delete and soft delete answer 204 with no body.',
        classification: 'feature-switch',
        entry: 'CRUD-FEAT-026',
      },
      {
        path: 'route.response.returnRestored',
        absentMeans: 'Restore answers 204 with no body.',
        classification: 'feature-switch',
        entry: 'CRUD-FEAT-026',
      },
      {
        path: 'route.transactional',
        absentMeans: 'The operation adds no transactional decorator.',
        classification: 'feature-switch',
        entry: 'CRUD-FEAT-034',
      },
    ],
  },
  ports: [],
  adapterSlots: [],
});
