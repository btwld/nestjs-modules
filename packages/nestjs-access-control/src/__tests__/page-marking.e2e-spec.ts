import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { type DataSource } from 'typeorm';
import { z } from 'zod';

import {
  ClassSerializerInterceptor,
  Controller,
  Get,
  type INestApplication,
  Module,
  UseInterceptors,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getDataSourceToken } from '@nestjs/typeorm';

import { CoreModule, markPage, Operation } from '@bitwild/nestjs-core';
import {
  ConfigurableCrudBuilder,
  CrudModule,
  paginatedSchema,
} from '@bitwild/nestjs-crud';
import { RepositoryModule } from '@bitwild/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@bitwild/nestjs-repository-typeorm/sqlite';

import { AccessControlModule } from '../access-control.module.js';
import { type AccessGrants } from '../domain/interfaces/access-grants.type.js';
import { AccessControlService } from '../domain/services/access-control.service.js';
import { AccessControlReadMany } from '../gateways/decorators/access-control-read-many.decorator.js';
import { headerActorResolverFixture } from '../gateways/http/__tests__/fixtures/header-actor.resolver.fixture.js';
import { AccessControlCrudPolicy } from '../gateways/http/access-control-crud.policy.js';

const NOTE = 'note';

@Entity('page_marking_note')
class PageNoteEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  title!: string;

  @Column({ type: 'varchar' })
  secret!: string;
}

const noteSchema = z.object({
  id: z.string(),
  title: z.string().optional(),
  secret: z.string().optional(),
});

const { controllers, providers } = new ConfigurableCrudBuilder<PageNoteEntity>({
  controller: {
    path: 'notes',
    entity: NOTE,
    response: { resource: noteSchema, paginated: paginatedSchema(noteSchema) },
  },
  operations: [
    {
      operation: Operation.List,
      extraDecorators: [AccessControlReadMany(NOTE)],
    },
  ],
}).build();

const NOTE_ROW = { id: 'n1', title: 'Plans', secret: 'hidden' };

/** A page a handler builds itself, as a custom list route might. */
const customPage = () => ({
  data: [NOTE_ROW],
  limit: 10,
  count: 1,
  total: 1,
  page: 1,
  pageCount: 1,
});

@Controller('custom')
class CustomPageController {
  @Get('unmarked')
  @AccessControlReadMany(NOTE)
  unmarked() {
    return customPage();
  }

  @Get('marked')
  @AccessControlReadMany(NOTE)
  marked() {
    return markPage(customPage());
  }

  @Get('marked-total')
  @AccessControlReadMany(NOTE)
  markedTotal() {
    return markPage({ data: [NOTE_ROW], total: 1 });
  }

  @Get('unmarked-total')
  @AccessControlReadMany(NOTE)
  unmarkedTotal() {
    return { data: [NOTE_ROW], total: 1 };
  }

  @Get('serialized')
  @AccessControlReadMany(NOTE)
  @UseInterceptors(ClassSerializerInterceptor)
  serialized() {
    return markPage({ data: [NOTE_ROW], total: 1 });
  }
}

@Module({
  imports: [RepositoryModule.forFeature([NOTE])],
  controllers: [...Object.values(controllers), CustomPageController],
  providers,
})
class PageRoutesModule {}

const GRANTS: AccessGrants = {
  // Only the fields an allow names.
  'role:titles': [{ action: 'read', subject: NOTE, fields: ['id', 'title'] }],
  // Everything but the secret.
  'role:discreet': [
    { action: 'read', subject: NOTE },
    { action: 'read', subject: NOTE, fields: ['secret'], inverted: true },
  ],
};

describe('pages under the response filter (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const testModule = await Test.createTestingModule({
      imports: [
        CoreModule.forRoot({}),
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          synchronize: true,
          entities: [PageNoteEntity],
        }),
        RepositoryModule.forRoot({
          adapters: [
            {
              adapter: TypeOrmSqliteRepositoryModule,
              entities: [{ key: NOTE, entity: PageNoteEntity }],
            },
          ],
        }),
        AccessControlModule.forRoot({
          settings: { grants: GRANTS },
          actorResolver: headerActorResolverFixture,
        }),
        CrudModule.forRootAsync({
          inject: [AccessControlService],
          useFactory: (accessControl: AccessControlService) => ({
            requestPolicy: new AccessControlCrudPolicy(accessControl),
          }),
        }),
        PageRoutesModule,
      ],
    }).compile();

    app = testModule.createNestApplication();
    await app.init();
    await app
      .get<DataSource>(getDataSourceToken())
      .getRepository(PageNoteEntity)
      .insert(NOTE_ROW);
  });

  afterAll(() => app.close());

  const http = () => supertest(app.getHttpServer());

  it(
    'keeps a CRUD list’s counters for a reader allowed only some fields',
    covers('ACCESS-SEC-032', async () => {
      const listed = await http()
        .get('/notes')
        .set('x-roles', 'titles')
        .expect(200);

      expect(listed.body).toEqual({
        data: [{ id: 'n1', title: 'Plans' }],
        limit: 100,
        count: 1,
        total: 1,
        page: 1,
        pageCount: 1,
      });
    }),
  );

  it.for([
    '/notes',
    '/custom/unmarked',
    '/custom/marked',
    '/custom/marked-total',
    '/custom/unmarked-total',
    // The route's serializer returns a copy, which isn't marked.
    '/custom/serialized',
  ])('hides a denied field inside the items of %s', (route, ctx) =>
    covers('ACCESS-SEC-032', async (_ctx: unknown) => {
      const listed = await http()
        .get(route)
        .set('x-roles', 'discreet')
        .expect(200);

      expect(listed.body.data).toEqual([{ id: 'n1', title: 'Plans' }]);
    })(ctx),
  );

  it(
    'shows a reader allowed only some fields nothing of an unmarked page, and the page once marked',
    covers('ACCESS-SEC-032', async () => {
      await http()
        .get('/custom/unmarked')
        .set('x-roles', 'titles')
        .expect(200, {});
      // Marked by the handler, but the route's serializer returned a copy.
      await http()
        .get('/custom/serialized')
        .set('x-roles', 'titles')
        .expect(200, {});
      await http()
        .get('/custom/marked')
        .set('x-roles', 'titles')
        .expect(200, {
          ...customPage(),
          data: [{ id: 'n1', title: 'Plans' }],
        });
    }),
  );
});
