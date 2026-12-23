import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { z } from 'zod';

import {
  type CallHandler,
  type ExecutionContext,
  type INestApplication,
  Injectable,
  Module,
  type NestInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Operation, requireAppContext } from '@concepta/nestjs-core';
import { RepositoryModule } from '@concepta/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@concepta/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudCtx } from '../infrastructure/interceptors/crud-context.overlay.js';
import { paginatedSchema } from '../infrastructure/schemas/crud-response-paginated.schema.js';
import { ConfigurableCrudBuilder } from '../infrastructure/utils/configurable-crud.builder.js';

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

/** What each attempt to change the paths, before the policy, returned. */
const attempts: boolean[] = [];

/** A route interceptor, which runs before the policy, changing the paths. */
@Injectable()
class TamperingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const ctx = requireAppContext(context).with(CrudCtx);
    const paths = ctx.responsePaths;

    // The array is shared with every other read of the context: refused.
    attempts.push(
      paths !== undefined && Reflect.set(paths, 0, 'secret'),
      paths !== undefined && Reflect.set(paths, paths.length, 'secret'),
    );
    // This read's own copy: changing it reaches no other read.
    Reflect.set(ctx, 'responsePaths', ['secret']);

    return next.handle();
  }
}

const tamperedRoutes = new ConfigurableCrudBuilder<ResponsePathsInvoiceEntity>({
  controller: {
    path: 'tampered',
    entity: INVOICE,
    response: { resource: plain, paginated: paginatedSchema(plain) },
  },
  operations: [
    {
      operation: Operation.List,
      extraDecorators: [UseInterceptors(TamperingInterceptor)],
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
    ...Object.values(tamperedRoutes.controllers),
  ],
  providers: [
    ...plainRoutes.providers,
    ...renamingRoutes.providers,
    ...narrowRoutes.providers,
    ...tamperedRoutes.providers,
    TamperingInterceptor,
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
    attempts.length = 0;
  });

  it(
    'cannot be changed by code that runs before the policy',
    covers('CRUD-INV-031', async () => {
      await supertest(app.getHttpServer()).get('/tampered').expect(200);

      expect(attempts).toEqual([false, false]);
      expect(seen).toEqual([['id', 'amount']]);
    }),
  );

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
