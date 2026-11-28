import { z } from 'zod';

import { Operation, withNamedComponent } from '@concepta/nestjs-core';

import { CrudApiBody } from '../infrastructure/decorators/openapi/crud-api-body.decorator.js';
import { CrudApiParam } from '../infrastructure/decorators/openapi/crud-api-param.decorator.js';
import { CrudApiQuery } from '../infrastructure/decorators/openapi/crud-api-query.decorator.js';
import { CrudApiResponse } from '../infrastructure/decorators/openapi/crud-api-response.decorator.js';
import { CrudBody } from '../infrastructure/decorators/params/crud-body.decorator.js';
import { CrudAdapter } from '../infrastructure/decorators/routes/crud-adapter.decorator.js';
import { CrudAllow } from '../infrastructure/decorators/routes/crud-allow.decorator.js';
import { CrudCache } from '../infrastructure/decorators/routes/crud-cache.decorator.js';
import { CrudCommandHandler } from '../infrastructure/decorators/routes/crud-command-handler.decorator.js';
import { CrudCommand } from '../infrastructure/decorators/routes/crud-command.decorator.js';
import { CrudEntity } from '../infrastructure/decorators/routes/crud-entity.decorator.js';
import { CrudExclude } from '../infrastructure/decorators/routes/crud-exclude.decorator.js';
import { CrudFilter } from '../infrastructure/decorators/routes/crud-filter.decorator.js';
import { CrudJoin } from '../infrastructure/decorators/routes/crud-join.decorator.js';
import { CrudLimit } from '../infrastructure/decorators/routes/crud-limit.decorator.js';
import { CrudMaxLimit } from '../infrastructure/decorators/routes/crud-max-limit.decorator.js';
import { CrudName } from '../infrastructure/decorators/routes/crud-name.decorator.js';
import { CrudOperation } from '../infrastructure/decorators/routes/crud-operation.decorator.js';
import { CrudParams } from '../infrastructure/decorators/routes/crud-params.decorator.js';
import { CrudPersist } from '../infrastructure/decorators/routes/crud-persist.decorator.js';
import { CrudQueryHandler } from '../infrastructure/decorators/routes/crud-query-handler.decorator.js';
import { CrudQuery } from '../infrastructure/decorators/routes/crud-query.decorator.js';
import { CrudRequestBodyBatch } from '../infrastructure/decorators/routes/crud-request-body-batch.decorator.js';
import { CrudRequestBody } from '../infrastructure/decorators/routes/crud-request-body.decorator.js';
import { CrudRequireVersion } from '../infrastructure/decorators/routes/crud-require-version.decorator.js';
import { CrudResolver } from '../infrastructure/decorators/routes/crud-resolver.decorator.js';
import { CrudResponsePaginated } from '../infrastructure/decorators/routes/crud-response-paginated.decorator.js';
import { CrudResponseResource } from '../infrastructure/decorators/routes/crud-response-resource.decorator.js';
import { CrudReturnDeleted } from '../infrastructure/decorators/routes/crud-return-deleted.decorator.js';
import { CrudReturnRestored } from '../infrastructure/decorators/routes/crud-return-restored.decorator.js';
import { CrudSerialize } from '../infrastructure/decorators/routes/crud-serialize.decorator.js';
import { CrudSort } from '../infrastructure/decorators/routes/crud-sort.decorator.js';
import { CrudValidate } from '../infrastructure/decorators/routes/crud-validate.decorator.js';
import { CrudAdapterResolver } from '../infrastructure/resolvers/crud-adapter.resolver.js';
import { covers } from '../manifest.covers.js';

const schema = withNamedComponent(z.object({ id: z.string() }), 'Refused');

/** A class to decorate in the wrong place. */
class Target {
  read(_id: string) {
    return undefined;
  }
}

type Place = 'class' | 'method' | 'parameter' | 'constructor parameter';

/** The arguments a decorator is called with in each place. */
const argsFor = (place: Place): unknown[] => {
  switch (place) {
    case 'class':
      return [Target];
    case 'method':
      return [
        Target.prototype,
        'read',
        Object.getOwnPropertyDescriptor(Target.prototype, 'read'),
      ];
    case 'parameter':
      return [Target.prototype, 'read', 0];
    case 'constructor parameter':
      return [Target, undefined, 0];
  }
};

/** The errorCode a decorator refuses with in a place, if it refuses. */
const refusalIn = (decorator: () => unknown, place: Place) => {
  try {
    Reflect.apply(Function.prototype.call, decorator(), [
      undefined,
      ...argsFor(place),
    ]);
    return 'applied';
  } catch (error: unknown) {
    return error instanceof Error && 'errorCode' in error
      ? error.errorCode
      : String(error);
  }
};

const classOnly = {
  CrudAdapter: () => CrudAdapter(),
  CrudEntity: () => CrudEntity('photo'),
  CrudName: () => CrudName('photo'),
  CrudResolver: () => CrudResolver(CrudAdapterResolver),
};

const methodOnly = {
  CrudApiBody: () => CrudApiBody({}),
  CrudApiParam: () => CrudApiParam({ name: 'id' }),
  CrudApiQuery: () => CrudApiQuery([]),
  CrudApiResponse: () => CrudApiResponse({ status: 200 }),
  CrudCommand: () => CrudCommand({}),
  CrudCommandHandler: () => CrudCommandHandler({}),
  CrudOperation: () => CrudOperation(Operation.Read),
  CrudQuery: () => CrudQuery({}),
  CrudQueryHandler: () => CrudQueryHandler({}),
};

const methodOrClass = {
  CrudAllow: () => CrudAllow(['id']),
  CrudCache: () => CrudCache(1000),
  CrudExclude: () => CrudExclude(['id']),
  CrudFilter: () => CrudFilter([]),
  CrudJoin: () => CrudJoin([]),
  CrudLimit: () => CrudLimit(10),
  CrudMaxLimit: () => CrudMaxLimit(10),
  CrudParams: () => CrudParams({}),
  CrudPersist: () => CrudPersist(['id']),
  CrudRequestBody: () => CrudRequestBody(schema),
  CrudRequestBodyBatch: () => CrudRequestBodyBatch(schema),
  CrudRequireVersion: () => CrudRequireVersion(true),
  CrudResponsePaginated: () => CrudResponsePaginated(schema),
  CrudResponseResource: () => CrudResponseResource(schema),
  CrudReturnDeleted: () => CrudReturnDeleted(true),
  CrudReturnRestored: () => CrudReturnRestored(true),
  CrudSerialize: () => CrudSerialize({}),
  CrudSort: () => CrudSort([]),
  CrudValidate: () => CrudValidate({}),
};

const parameterOnly = {
  CrudBody: () => CrudBody(),
};

interface Row {
  name: string;
  decorator: () => unknown;
  place: Place;
}

/** A row for each decorator in each place it does not apply to. */
const rowsFor = (
  decorators: Record<string, () => unknown>,
  wrong: Place[],
): Row[] =>
  Object.entries(decorators).flatMap(([name, decorator]) =>
    wrong.map((place) => ({ name, decorator, place })),
  );

const rows: Row[] = [
  ...rowsFor(classOnly, ['method', 'parameter', 'constructor parameter']),
  ...rowsFor(methodOnly, ['class', 'parameter', 'constructor parameter']),
  ...rowsFor(methodOrClass, ['parameter', 'constructor parameter']),
  ...rowsFor(parameterOnly, ['class', 'method', 'constructor parameter']),
];

describe('a CRUD metadata decorator in the wrong place', () => {
  it.for(rows)('$name on a $place is refused', ({ decorator, place }, ctx) =>
    covers('CRUD-INV-013', async (_ctx: unknown) => {
      expect(refusalIn(decorator, place)).toEqual('CRUD_DECORATOR_ERROR');
    })(ctx),
  );
});
