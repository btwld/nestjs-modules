import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';
import { type DataSource } from 'typeorm';
import { z } from 'zod';

import { Inject, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getDataSourceToken } from '@nestjs/typeorm';

import { Ctx, Operation } from '@concepta/nestjs-core';
import { RepositoryModule } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudController } from '../infrastructure/decorators/controller/crud-controller.decorator.js';
import { CrudUpdate } from '../infrastructure/decorators/operations/crud-update.decorator.js';
import { CrudBody } from '../infrastructure/decorators/params/crud-body.decorator.js';
import { CrudCtx } from '../infrastructure/interceptors/crud-context.overlay.js';
import { type CrudContextInterface } from '../infrastructure/interceptors/interfaces/crud-context.interface.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';
import { CrudAdapterResolver } from '../infrastructure/resolvers/crud-adapter.resolver.js';
import { type CrudResolverInterface } from '../infrastructure/resolvers/interfaces/crud-resolver.interface.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { photoPaginatedSchema } from '../__fixtures__/photo/schemas/photo-paginated.schema.fixture.js';
import { photoSchema } from '../__fixtures__/photo/schemas/photo.schema.fixture.js';

/** The method's own body schema: only a string name. */
const renameSchema = z.object({ name: z.string() }).strict();

/** A hybrid base that declares update with its own validated body. */
@CrudController({
  path: 'photo',
  entity: CRUD_TEST_PHOTO_ENTITY_NAME,
  response: { resource: photoSchema, paginated: photoPaginatedSchema },
})
class OwnBodyController {
  constructor(
    @Inject(CrudAdapterResolver)
    private readonly resolver: CrudResolverInterface,
  ) {}

  @CrudUpdate()
  async update(
    @Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>,
    @CrudBody({ schema: renameSchema }) dto: Partial<PhotoFixture>,
  ) {
    return this.resolver.update(ctx, dto);
  }
}

describe('a hybrid entry for a method with its own body schema', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeEach(async () => {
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
            controller: { class: OwnBodyController },
            operations: [{ operation: Operation.Update }],
          },
        }),
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
    dataSource = app.get(getDataSourceToken());
  });

  afterEach(() => app.close());

  const seed = async () => {
    const photos = dataSource.getRepository(PhotoFixture);
    return photos.save(
      photos.create({
        name: 'Sunset',
        description: 'Over the bay',
        filename: 'sunset.jpg',
        isPublished: true,
        views: 2,
      }),
    );
  };

  it(
    'still validates the body against the method’s schema',
    covers('CRUD-SEC-029', async () => {
      const photo = await seed();

      const res = await supertest(app.getHttpServer())
        .patch(`/photo/${photo.id}`)
        .send({ name: 'Dusk', views: 999 });

      expect(res.status).toEqual(400);
      expect(
        await dataSource
          .getRepository(PhotoFixture)
          .findOneByOrFail({ id: photo.id }),
      ).toEqual(photo);
    }),
  );

  it(
    'runs a body the method’s schema accepts',
    covers('CRUD-SEC-029', async () => {
      const photo = await seed();

      const res = await supertest(app.getHttpServer())
        .patch(`/photo/${photo.id}`)
        .send({ name: 'Dusk' });

      expect(res.status).toEqual(200);
      expect(res.body.name).toEqual('Dusk');
    }),
  );
});
