import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';
import { type DataSource } from 'typeorm';
import { z } from 'zod';

import { Inject, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getDataSourceToken } from '@nestjs/typeorm';

import { Ctx, withNamedComponent } from '@concepta/nestjs-core';
import { RepositoryModule, Where } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudController } from '../infrastructure/decorators/controller/crud-controller.decorator.js';
import { CrudList } from '../infrastructure/decorators/operations/crud-list.decorator.js';
import { CrudAllow } from '../infrastructure/decorators/routes/crud-allow.decorator.js';
import { CrudFilter } from '../infrastructure/decorators/routes/crud-filter.decorator.js';
import { CrudCtx } from '../infrastructure/interceptors/crud-context.overlay.js';
import { type CrudContextInterface } from '../infrastructure/interceptors/interfaces/crud-context.interface.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';
import { CrudAdapterResolver } from '../infrastructure/resolvers/crud-adapter.resolver.js';
import { type CrudResolverInterface } from '../infrastructure/resolvers/interfaces/crud-resolver.interface.js';
import { paginatedSchema } from '../infrastructure/schemas/crud-response-paginated.schema.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';

/** Rows narrowed to some columns: every column but the id is optional. */
const narrowPhotoSchema = withNamedComponent(
  z.object({
    id: z.string(),
    name: z.string().optional(),
    description: z.string().optional(),
    views: z.number().optional(),
  }),
  'NarrowPhoto',
);

/** The controller shows published photos only, and only some columns. */
@CrudController({
  path: 'photo',
  entity: CRUD_TEST_PHOTO_ENTITY_NAME,
  response: {
    resource: narrowPhotoSchema,
    paginated: withNamedComponent(
      paginatedSchema(narrowPhotoSchema),
      'NarrowPhotoPaginated',
    ),
  },
})
@CrudFilter<PhotoFixture>([Where.eq('isPublished', true)])
@CrudAllow<PhotoFixture>(['id', 'name', 'views'])
class PublishedPhotoController {
  constructor(
    @Inject(CrudAdapterResolver)
    private readonly resolver: CrudResolverInterface,
  ) {}

  /** A route that narrows further: popular photos, and fewer columns. */
  @CrudList({ path: 'popular' })
  @CrudFilter<PhotoFixture>({ views: { $gt: 1 } })
  @CrudAllow<PhotoFixture>(['id', 'views', 'description'])
  async popular(@Ctx(CrudCtx) ctx: CrudContextInterface<PhotoFixture>) {
    return this.resolver.list(ctx);
  }
}

describe('a method’s route restrictions combine with the controller’s', () => {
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
          crud: { controller: { class: PublishedPhotoController } },
        }),
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
    dataSource = app.get(getDataSourceToken());
  });

  afterEach(() => app.close());

  const seed = (name: string, views: number, isPublished: boolean) => {
    const photos = dataSource.getRepository(PhotoFixture);
    return photos.save(
      photos.create({
        name,
        description: `${name} described`,
        filename: `${name}.jpg`,
        isPublished,
        views,
      }),
    );
  };

  it(
    'keeps the controller filter under the method filter',
    covers('CRUD-INV-024', async () => {
      const popular = await seed('Popular', 5, true);
      await seed('Hidden', 9, false);
      await seed('Quiet', 0, true);

      const res = await supertest(app.getHttpServer()).get('/photo/popular');

      expect(res.status).toEqual(200);
      expect(res.body.data).toEqual([{ id: popular.id, views: 5 }]);
    }),
  );
});
