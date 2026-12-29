import { covers } from '@tsyche/assurance-ledger/covers';

import { type CustomDecorator, type PlainLiteralObject } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Operation } from '@concepta/nestjs-core';
import { RepositoryModule } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudAdapter } from '../infrastructure/adapters/crud.adapter.js';
import { CrudAllow } from '../infrastructure/decorators/routes/crud-allow.decorator.js';
import { CrudExclude } from '../infrastructure/decorators/routes/crud-exclude.decorator.js';
import { CrudParams } from '../infrastructure/decorators/routes/crud-params.decorator.js';
import { CrudDecoratorException } from '../infrastructure/exceptions/crud-decorator.exception.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { photoPaginatedSchema } from '../__fixtures__/photo/schemas/photo-paginated.schema.fixture.js';
import { photoSchema } from '../__fixtures__/photo/schemas/photo.schema.fixture.js';

/** A CRUD adapter whose entity has no primary key column. */
class KeylessCrudAdapter<
  Entity extends PlainLiteralObject,
> extends CrudAdapter<Entity> {
  override defaultParams(): undefined {
    return undefined;
  }
}

const boot = async (
  operation: Operation,
  decorators: CustomDecorator[],
  adapter: typeof CrudAdapter = CrudAdapter,
) => {
  const moduleRef = await Test.createTestingModule({
    imports: [
      TypeOrmModule.forRoot(ormConfig),
      RepositoryModule.forRoot({
        adapters: [
          {
            adapter: TypeOrmSqliteRepositoryModule,
            entities: [
              { key: CRUD_TEST_PHOTO_ENTITY_NAME, entity: PhotoFixture },
            ],
          },
        ],
      }),
      CrudModule.forRoot({ requestPolicy: new CrudAllowAllPolicy() }),
      CrudModule.forFeature<PhotoFixture>({
        crud: {
          controller: {
            path: 'photo',
            entity: CRUD_TEST_PHOTO_ENTITY_NAME,
            adapter,
            response: {
              resource: photoSchema,
              paginated: photoPaginatedSchema,
            },
          },
          operations: [{ operation, extraDecorators: decorators }],
        },
      }),
    ],
  }).compile();

  const app = moduleRef.createNestApplication();
  try {
    await app.init();
  } finally {
    await app.close();
  }
};

describe('a route whose allow and exclude leave no column', () => {
  test.for([Operation.List, Operation.Read])(
    'refuses a %s route at startup when its allow names no column',
    covers('CRUD-SEC-034', async (operation) => {
      await expect(boot(operation, [CrudAllow(['nmae'])])).rejects.toThrow(
        CrudDecoratorException,
      );
    }),
  );

  it(
    'refuses a route at startup when its exclude removes every allowed column',
    covers('CRUD-SEC-034', async () => {
      await expect(
        boot(Operation.List, [CrudAllow(['name']), CrudExclude(['name'])]),
      ).rejects.toThrow(CrudDecoratorException);
    }),
  );

  it(
    'starts a route that leaves a column',
    covers('CRUD-SEC-034', async () => {
      await expect(
        boot(Operation.List, [CrudAllow(['name'])]),
      ).resolves.toBeUndefined();
    }),
  );
});

describe('a route taking an id on an entity with no primary key column', () => {
  test.for([
    Operation.Read,
    Operation.Update,
    Operation.Replace,
    Operation.Delete,
    Operation.SoftDelete,
    Operation.Restore,
  ])(
    'refuses a %s route at startup when no params are configured',
    covers('CRUD-INV-025', async (operation) => {
      await expect(boot(operation, [], KeylessCrudAdapter)).rejects.toThrow(
        CrudDecoratorException,
      );
    }),
  );

  it(
    'starts a route that takes no id',
    covers('CRUD-INV-025', async () => {
      await expect(
        boot(Operation.List, [], KeylessCrudAdapter),
      ).resolves.toBeUndefined();
    }),
  );

  it(
    'starts a route whose params are configured',
    covers('CRUD-INV-025', async () => {
      await expect(
        boot(
          Operation.Read,
          [CrudParams({ id: { field: 'id', type: 'uuid', primary: true } })],
          KeylessCrudAdapter,
        ),
      ).resolves.toBeUndefined();
    }),
  );
});
