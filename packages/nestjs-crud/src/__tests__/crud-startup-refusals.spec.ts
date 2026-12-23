import { covers } from '@tsyche/assurance-ledger/covers';
import { z } from 'zod';

import { Operation, withNamedComponent } from '@concepta/nestjs-core';

import { CrudCreateCommand } from '../application/commands/impl/crud-create.command.js';
import { CrudReadQuery } from '../application/queries/impl/crud-read.query.js';
import { CrudController } from '../infrastructure/decorators/controller/crud-controller.decorator.js';
import { CrudInit } from '../infrastructure/decorators/controller/crud-init.decorator.js';
import { CrudApiOperation } from '../infrastructure/decorators/openapi/crud-api-operation.decorator.js';
import { CrudCreate } from '../infrastructure/decorators/operations/crud-create.decorator.js';
import { CrudRead } from '../infrastructure/decorators/operations/crud-read.decorator.js';
import { CrudBody } from '../infrastructure/decorators/params/crud-body.decorator.js';
import { CrudCommandHandler } from '../infrastructure/decorators/routes/crud-command-handler.decorator.js';
import { CrudCommand } from '../infrastructure/decorators/routes/crud-command.decorator.js';
import { CrudOperation } from '../infrastructure/decorators/routes/crud-operation.decorator.js';
import { CrudQueryHandler } from '../infrastructure/decorators/routes/crud-query-handler.decorator.js';
import { CrudQuery } from '../infrastructure/decorators/routes/crud-query.decorator.js';
import { CrudException } from '../infrastructure/exceptions/crud.exception.js';
import { ConfigurableCrudBuilder } from '../infrastructure/utils/configurable-crud.builder.js';

const ENTITY = 'refusal';

/** What a call throws: its errorCode, else its message. */
const thrown = (call: () => unknown) => {
  try {
    call();
    return 'nothing thrown';
  } catch (error: unknown) {
    if (error instanceof CrudException) return error.errorCode;
    return error instanceof Error ? error.message : String(error);
  }
};

describe('ConfigurableCrudBuilder options', () => {
  // Options that arrive untyped, from configuration.
  it.for<{ name: string; options: string }>([
    { name: 'no operations', options: '{"controller":{"entity":"refusal"}}' },
    {
      name: 'operations that are not an array',
      options: '{"controller":{"entity":"refusal"},"operations":{}}',
    },
  ])(
    'with neither a class nor operations ($name) are refused',
    ({ options }, ctx) =>
      covers('CRUD-INV-018', async (_ctx: unknown) => {
        const builder = new ConfigurableCrudBuilder(JSON.parse(options));

        expect(thrown(() => builder.build())).toEqual(
          'Invalid options: expected operations array',
        );
      })(ctx),
  );
});

describe('CrudInit', () => {
  // Operation decorators built by hand, each missing one piece.
  it.for<{
    name: string;
    decorators: MethodDecorator[];
    message: RegExp;
    withoutEntity?: boolean;
  }>([
    {
      name: 'a query with neither a class nor a template',
      decorators: [CrudOperation(Operation.Read), CrudQuery({})],
      message: /requires either query or queryTemplate/,
    },
    {
      name: 'a query with no handler options',
      decorators: [
        CrudOperation(Operation.Read),
        CrudQuery({ query: CrudReadQuery }),
      ],
      message: /requires handler options/,
    },
    {
      name: 'a query handler with neither a class nor a template',
      decorators: [
        CrudOperation(Operation.Read),
        CrudQuery({ query: CrudReadQuery }),
        CrudQueryHandler({}),
      ],
      message: /CrudQueryHandler .* requires/,
    },
    {
      name: 'a command with neither a class nor a template',
      decorators: [CrudOperation(Operation.Create), CrudCommand({})],
      message: /requires either command or commandTemplate/,
    },
    {
      name: 'a command with no handler options',
      decorators: [
        CrudOperation(Operation.Create),
        CrudCommand({ command: CrudCreateCommand }),
      ],
      message: /requires handler options/,
    },
    {
      name: 'a command handler with neither a class nor a template',
      decorators: [
        CrudOperation(Operation.Create),
        CrudCommand({ command: CrudCreateCommand }),
        CrudCommandHandler({}),
      ],
      message: /CrudCommandHandler .* requires/,
    },
    {
      name: 'a command on a controller with no entity',
      decorators: [CrudOperation(Operation.Create), CrudCommand({})],
      message: /CrudCommand .* requires controller entity/,
      withoutEntity: true,
    },
  ])('refuses $name', ({ decorators, message, withoutEntity }, ctx) =>
    covers('CRUD-INV-019', async (_ctx: unknown) => {
      // The method decorators go on before the class decorator runs.
      const decorate = () => {
        class Probe {
          handle() {
            return undefined;
          }
        }
        const descriptor = Object.getOwnPropertyDescriptor(
          Probe.prototype,
          'handle',
        );
        for (const decorator of decorators) {
          decorator(Probe.prototype, 'handle', descriptor ?? {});
        }
        if (withoutEntity) {
          CrudInit()(Probe);
        } else {
          CrudController({ path: 'refusal', entity: ENTITY })(Probe);
        }
      };

      let error: unknown;
      try {
        decorate();
      } catch (caught: unknown) {
        error = caught;
      }

      expect({
        errorCode: error instanceof CrudException ? error.errorCode : 'none',
        message: error instanceof Error ? error.message : 'nothing thrown',
      }).toEqual({
        errorCode: 'CRUD_DECORATOR_ERROR',
        message: expect.stringMatching(message),
      });
    })(ctx),
  );
});

/** A schema from a Zod without the JSON Schema bridge. */
const unbridged = () => {
  const schema = z.object({ id: z.string() });
  Reflect.deleteProperty(schema['~standard'], 'jsonSchema');
  return schema;
};

describe('a schema without the JSON Schema bridge', () => {
  it(
    'as a response schema is refused when the decorators are applied',
    covers('CRUD-INV-020', async () => {
      const resource = unbridged();

      expect(
        thrown(() => {
          @CrudController({
            path: 'refusal',
            entity: ENTITY,
            response: { resource },
          })
          class ResponseController {
            @CrudRead()
            read() {
              return undefined;
            }
          }
          return ResponseController;
        }),
      ).toEqual('CRUD_ERROR');
    }),
  );

  it(
    'as a request body schema is refused when the decorators are applied',
    covers('CRUD-INV-020', async () => {
      const resource = withNamedComponent(
        z.object({ id: z.string() }),
        'RefusalResource',
      );
      const body = unbridged();

      expect(
        thrown(() => {
          @CrudController({
            path: 'refusal',
            entity: ENTITY,
            response: { resource },
          })
          class BodyController {
            @CrudCreate({ request: { body } })
            create() {
              return undefined;
            }
          }
          return BodyController;
        }),
      ).toEqual('CRUD_ERROR');
    }),
  );
});

describe('CrudApiOperation', () => {
  it(
    'refuses a property the target does not own',
    covers('CRUD-INV-021', async () => {
      class Base {
        read() {
          return undefined;
        }
      }
      class Inherits extends Base {}
      const inherited = Object.getOwnPropertyDescriptor(Base.prototype, 'read');

      expect(
        thrown(() =>
          CrudApiOperation()(Inherits.prototype, 'read', inherited ?? {}),
        ),
      ).toEqual('CRUD_ERROR');
      expect(
        thrown(() =>
          CrudApiOperation()(Base.prototype, 'read', inherited ?? {}),
        ),
      ).toEqual('nothing thrown');
    }),
  );
});

describe('CrudBody', () => {
  it.for<{ name: string; target: object; key: string }>([
    {
      name: 'a property the target does not have',
      target: Object.create(null),
      key: 'missing',
    },
    {
      name: 'a property that holds a value',
      target: { title: 'x' },
      key: 'title',
    },
  ])('refuses $name', ({ target, key }, ctx) =>
    covers('CRUD-INV-022', async (_ctx: unknown) => {
      expect(thrown(() => CrudBody()(target, key, 0))).toEqual(
        'CRUD_DECORATOR_ERROR',
      );
    })(ctx),
  );

  it('binds a method’s parameter', () => {
    class Bound {
      create(_body: unknown) {
        return undefined;
      }
    }

    expect(thrown(() => CrudBody()(Bound.prototype, 'create', 0))).toEqual(
      'nothing thrown',
    );
  });
});
