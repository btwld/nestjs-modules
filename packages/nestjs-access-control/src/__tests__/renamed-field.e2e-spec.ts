import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { z } from 'zod';

import { type INestApplication, Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CoreModule, Operation } from '@concepta/nestjs-core';
import {
  ConfigurableCrudBuilder,
  CrudModule,
  paginatedSchema,
} from '@concepta/nestjs-crud';
import {
  BeforeFindAndCount,
  RepoHook,
  type RepositoryFindOptions,
  RepositoryModule,
} from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { AccessControlModule } from '../access-control.module.js';
import { type AccessGrants } from '../domain/interfaces/access-grants.type.js';
import { AccessControlService } from '../domain/services/access-control.service.js';
import { AccessControlCreateOne } from '../gateways/decorators/access-control-create-one.decorator.js';
import { AccessControlReadMany } from '../gateways/decorators/access-control-read-many.decorator.js';
import { headerActorResolverFixture } from '../gateways/http/__tests__/fixtures/header-actor.resolver.fixture.js';
import { AccessControlCrudPolicy } from '../gateways/http/access-control-crud.policy.js';

const INVOICE = 'renamed-field-invoice';

@Entity('renamed_field_invoice')
class RenamedInvoiceEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  customer!: string;

  @Column({ type: 'integer' })
  amount!: number;

  @Column({ type: 'text', default: '' })
  notes!: string;
}

/** How many list reads reached the repository's hooks. */
let hookRuns = 0;

@RepoHook()
class CountingHook {
  @BeforeFindAndCount()
  count(
    options: RepositoryFindOptions<RenamedInvoiceEntity>,
  ): RepositoryFindOptions<RenamedInvoiceEntity> {
    hookRuns += 1;
    return options;
  }
}

const GRANTS: AccessGrants = {
  // The API calls the amount column `total`; clerks may never read it.
  'role:clerk': [
    { action: 'read', subject: INVOICE },
    { action: 'read', subject: INVOICE, fields: ['total'], inverted: true },
  ],
  // Readers may read only who an invoice is for.
  'role:reader': [
    { action: 'read', subject: INVOICE, fields: ['id', 'customer'] },
  ],
  'role:manager': [{ action: ['create', 'read'], subject: INVOICE }],
};

const record = z.object({
  id: z.string(),
  customer: z.string(),
  amount: z.number(),
  notes: z.string(),
});

/** Renames `amount` to `total`: the output can't be described. */
const renaming = record.transform(({ amount, ...rest }) => ({
  ...rest,
  total: amount,
}));

/** Sends only some columns: the rest are not API paths. */
const narrow = z.object({ id: z.string(), customer: z.string() });

const routes = (path: string, resource: z.ZodType) =>
  new ConfigurableCrudBuilder<RenamedInvoiceEntity>({
    controller: {
      path,
      entity: INVOICE,
      request: {
        body: z.object({
          customer: z.string(),
          amount: z.number(),
          notes: z.string(),
        }),
      },
      response: { resource, paginated: paginatedSchema(resource) },
    },
    operations: [
      {
        operation: Operation.List,
        extraDecorators: [AccessControlReadMany(INVOICE)],
      },
      {
        operation: Operation.Create,
        extraDecorators: [AccessControlCreateOne(INVOICE)],
      },
    ],
  }).build();

const renamingRoutes = routes('invoices', renaming);
const narrowRoutes = routes('narrow-invoices', narrow);

@Module({
  imports: [RepositoryModule.forFeature([INVOICE])],
  controllers: [
    ...Object.values(renamingRoutes.controllers),
    ...Object.values(narrowRoutes.controllers),
  ],
  providers: [...renamingRoutes.providers, ...narrowRoutes.providers],
})
class InvoiceRoutesModule {}

@Module({ providers: [CountingHook], exports: [CountingHook] })
class HookModule {}

describe('a field a response schema renames (e2e)', () => {
  let app: INestApplication;
  const as = (role: string) => ({ 'x-roles': role });
  const http = () => supertest(app.getHttpServer());

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        CoreModule.forRoot({}),
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          synchronize: true,
          entities: [RenamedInvoiceEntity],
        }),
        HookModule,
        RepositoryModule.forRoot({
          adapters: [
            {
              adapter: TypeOrmSqliteRepositoryModule,
              entities: [
                {
                  key: INVOICE,
                  entity: RenamedInvoiceEntity,
                  hooks: [CountingHook],
                },
              ],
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
        InvoiceRoutesModule,
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();

    await http()
      .post('/invoices')
      .set(as('manager'))
      .send({ customer: 'Initech', amount: 1200, notes: '' })
      .expect(201);
  });

  afterAll(() => app.close());

  beforeEach(() => {
    hookRuns = 0;
  });

  it('is left out of the response under its API name', async () => {
    const listed = await http().get('/invoices').set(as('clerk')).expect(200);

    expect(listed.body.data).toEqual([
      { id: expect.any(String), customer: 'Initech', notes: '' },
    ]);
  });

  it(
    'is refused under its API name in a filter',
    covers('ACCESS-SEC-040', async () => {
      await http()
        .get('/invoices?filter=total||$gte||1000')
        .set(as('clerk'))
        .expect(403);
    }),
  );

  it.for([
    { name: 'matched', query: 'filter=amount||$gte||1000' },
    { name: 'sorted on', query: 'sort=amount,DESC' },
  ])(
    'cannot be $name under its column name by a caller with a field deny',
    ({ query }, ctx) =>
      covers('ACCESS-SEC-040', async (_ctx: unknown) => {
        await http().get(`/invoices?${query}`).set(as('clerk')).expect(403);
        expect(hookRuns).toEqual(0);
      })(ctx),
  );

  it(
    'refuses every query field on a renaming route to a caller allowed only some fields',
    covers('ACCESS-SEC-040', async () => {
      await http()
        .get('/invoices?filter=customer||$eq||Initech')
        .set(as('reader'))
        .expect(403);
      expect(hookRuns).toEqual(0);
    }),
  );

  it(
    'lets a caller no field rule limits query a renaming route',
    covers('ACCESS-SEC-040', async () => {
      const listed = await http()
        .get('/invoices?filter=amount||$gte||1000')
        .set(as('manager'))
        .expect(200);

      expect(listed.body.data).toHaveLength(1);
      expect(hookRuns).toEqual(1);
    }),
  );

  it(
    'refuses a column the route does not send, to every caller',
    covers('ACCESS-SEC-040', async () => {
      await http()
        .get('/narrow-invoices?filter=amount||$gte||1000')
        .set(as('manager'))
        .expect(403);
      await http()
        .get('/narrow-invoices?filter=customer||$eq||Initech')
        .set(as('manager'))
        .expect(200);
    }),
  );
});
