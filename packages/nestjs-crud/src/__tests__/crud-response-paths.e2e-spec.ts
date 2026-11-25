import supertest from 'supertest';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { z } from 'zod';

import { type INestApplication, Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Operation } from '@concepta/nestjs-core';
import { RepositoryModule } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { paginatedSchema } from '../infrastructure/schemas/crud-response-paginated.schema.js';
import { ConfigurableCrudBuilder } from '../infrastructure/utils/configurable-crud.builder.js';
import { covers } from '../manifest.covers.js';

const INVOICE = 'response-paths-invoice';

@Entity('response_paths_invoice')
class ResponsePathsInvoiceEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'integer' })
  amount!: number;
}

const plain = z.object({ id: z.string(), amount: z.number() });
const renaming = plain.transform(({ amount, ...rest }) => ({
  ...rest,
  total: amount,
}));

const routes = (path: string, resource: z.ZodType) =>
  new ConfigurableCrudBuilder<ResponsePathsInvoiceEntity>({
    controller: {
      path,
      entity: INVOICE,
      response: {
        resource,
        paginated: paginatedSchema(resource),
      },
    },
    operations: [{ operation: Operation.List }, { operation: Operation.Read }],
  }).build();

const plainRoutes = routes('plain', plain);
const renamingRoutes = routes('renaming', renaming);

/** A read whose own serialization schema sends less than the controller's. */
const narrowRoutes = new ConfigurableCrudBuilder<ResponsePathsInvoiceEntity>({
  controller: {
    path: 'narrow',
    entity: INVOICE,
    response: { resource: plain, paginated: paginatedSchema(plain) },
  },
  operations: [
    {
      operation: Operation.Read,
      response: { serialization: { resource: z.object({ id: z.string() }) } },
    },
  ],
}).build();

/** The response paths each request the policy was asked about carried. */
const seen: (readonly string[] | undefined)[] = [];

@Module({
  imports: [RepositoryModule.forFeature([INVOICE])],
  controllers: [
    ...Object.values(plainRoutes.controllers),
    ...Object.values(renamingRoutes.controllers),
    ...Object.values(narrowRoutes.controllers),
  ],
  providers: [
    ...plainRoutes.providers,
    ...renamingRoutes.providers,
    ...narrowRoutes.providers,
  ],
})
class RoutesModule {}

describe('the response paths a CRUD request carries (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          synchronize: true,
          entities: [ResponsePathsInvoiceEntity],
        }),
        RepositoryModule.forRoot({
          adapters: [
            {
              adapter: TypeOrmSqliteRepositoryModule,
              entities: [{ key: INVOICE, entity: ResponsePathsInvoiceEntity }],
            },
          ],
        }),
        CrudModule.forRoot({
          requestPolicy: {
            check: (request) => {
              seen.push(request.ctx.responsePaths);
            },
          },
        }),
        RoutesModule,
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(() => app.close());

  beforeEach(() => {
    seen.length = 0;
  });

  it.for(['/plain', '/plain/00000000-0000-0000-0000-000000000000'])(
    'are the fields of one record the route sends: GET %s',
    (url, ctx) =>
      covers('CRUD-INV-031', async (_ctx: unknown) => {
        await supertest(app.getHttpServer()).get(url);

        expect(seen).toEqual([['id', 'amount']]);
      })(ctx),
  );

  it(
    'follow an operation’s own serialization schema',
    covers('CRUD-INV-031', async () => {
      await supertest(app.getHttpServer()).get(
        '/narrow/00000000-0000-0000-0000-000000000000',
      );

      expect(seen).toEqual([['id']]);
    }),
  );

  it(
    'are undefined when the response schema transforms the record',
    covers('CRUD-INV-031', async () => {
      await supertest(app.getHttpServer()).get('/renaming').expect(200);

      expect(seen).toEqual([undefined]);
    }),
  );
});
