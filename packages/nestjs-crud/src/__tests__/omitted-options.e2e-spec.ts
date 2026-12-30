import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';
import { type DataSource } from 'typeorm';
import { z } from 'zod';

import { type applyDecorators, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getDataSourceToken, TypeOrmModule } from '@nestjs/typeorm';

import { Operation, withNamedComponent } from '@bitwild/nestjs-core';
import {
  getDynamicRepositoryToken,
  RepositoryModule,
  type RepositoryInterface,
  TransactionScope,
  Where,
} from '@bitwild/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@bitwild/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudAllow } from '../infrastructure/decorators/routes/crud-allow.decorator.js';
import { CrudExclude } from '../infrastructure/decorators/routes/crud-exclude.decorator.js';
import { CrudFilter } from '../infrastructure/decorators/routes/crud-filter.decorator.js';
import { CrudJoin } from '../infrastructure/decorators/routes/crud-join.decorator.js';
import { CrudLimit } from '../infrastructure/decorators/routes/crud-limit.decorator.js';
import { CrudMaxLimit } from '../infrastructure/decorators/routes/crud-max-limit.decorator.js';
import { CrudPersist } from '../infrastructure/decorators/routes/crud-persist.decorator.js';
import { CrudSort } from '../infrastructure/decorators/routes/crud-sort.decorator.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';
import { paginatedSchema } from '../infrastructure/schemas/crud-response-paginated.schema.js';
import { type CrudOperationOptions } from '../infrastructure/utils/crud-operation-options.type.js';

import {
  CRUD_TEST_COMPANY_ENTITY_NAME,
  CRUD_TEST_USER_ENTITY_NAME,
} from '../__fixtures__/crud-test.constants.js';
import { CompanyEntity } from '../__fixtures__/typeorm/company/company.entity.js';
import { ProjectEntity } from '../__fixtures__/typeorm/project/project.entity.js';
import { UserEntity } from '../__fixtures__/typeorm/users/user.entity.js';

const PROJECT_KEY = 'omitted-options-project';

/** Every column and the joined relation, each sent only when it was read. */
const companySchema = withNamedComponent(
  z.object({
    id: z.number(),
    name: z.string().optional(),
    domain: z.string().optional(),
    description: z.string().nullish(),
    createdAt: z.date().optional(),
    updatedAt: z.date().optional(),
    deletedAt: z.date().nullish(),
    projects: z.array(z.object({ name: z.string() })).optional(),
  }),
  'OmittedOptionsCompany',
);

const companyPaginatedSchema = withNamedComponent(
  paginatedSchema(companySchema),
  'OmittedOptionsCompanyPaginated',
);

const COLUMNS = [
  'createdAt',
  'deletedAt',
  'description',
  'domain',
  'id',
  'name',
  'updatedAt',
];

/** A list beside the plain one, with one option set. */
const listWith = (
  path: string,
  option: ReturnType<typeof applyDecorators>,
): CrudOperationOptions<CompanyEntity> => ({
  operation: Operation.List,
  methodName: `list-${path}`,
  path,
  extraDecorators: [option],
});

const body = z.object({ name: z.string() });

// What each route option does when neither the route nor its controller gives
// it, beside a route that does. The module's own options, maxLimit and
// requireVersion are covered in their own specs.
describe('route options left out (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let repository: RepositoryInterface<CompanyEntity>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          synchronize: true,
          entities: [CompanyEntity, UserEntity, ProjectEntity],
        }),
        RepositoryModule.forRoot({
          adapters: [
            {
              adapter: TypeOrmSqliteRepositoryModule,
              entities: [
                { key: CRUD_TEST_COMPANY_ENTITY_NAME, entity: CompanyEntity },
                { key: CRUD_TEST_USER_ENTITY_NAME, entity: UserEntity },
                { key: PROJECT_KEY, entity: ProjectEntity },
              ],
            },
          ],
        }),
        CrudModule.forRoot({ requestPolicy: new CrudAllowAllPolicy() }),
        CrudModule.forFeature<CompanyEntity>({
          crud: {
            controller: {
              path: 'company',
              entity: CRUD_TEST_COMPANY_ENTITY_NAME,
              request: { body },
              response: {
                resource: companySchema,
                paginated: companyPaginatedSchema,
              },
            },
            operations: [
              // Before the reads, whose `:id` would match these paths too.
              listWith('allowed', CrudAllow<CompanyEntity>(['name'])),
              listWith('excluded', CrudExclude<CompanyEntity>(['domain'])),
              listWith('persisted', CrudPersist<CompanyEntity>(['domain'])),
              listWith('joined', CrudJoin([{ relation: 'projects' }])),
              listWith('filtered', CrudFilter([Where.eq('name', 'Beta')])),
              listWith(
                'sorted',
                CrudSort<CompanyEntity>([{ field: 'name', order: 'ASC' }]),
              ),
              listWith('limited', CrudLimit(2)),
              listWith('uncapped', CrudMaxLimit(false)),
              { operation: Operation.List },
              { operation: Operation.Read },
              { operation: Operation.Update },
              { operation: Operation.Replace },
              { operation: Operation.Delete },
              { operation: Operation.SoftDelete, path: 'soft/:id' },
              {
                operation: Operation.SoftDelete,
                methodName: 'softDeleteReturning',
                path: 'soft-returning/:id',
                response: { returnDeleted: true },
              },
              { operation: Operation.Restore },
              {
                operation: Operation.Delete,
                methodName: 'deleteInScope',
                path: 'scoped/:id',
                transactional: true,
              },
            ],
          },
        }),
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
    dataSource = app.get(getDataSourceToken());
    repository = app.get(
      getDynamicRepositoryToken(CRUD_TEST_COMPANY_ENTITY_NAME),
      { strict: false },
    );

    const companies = dataSource.getRepository(CompanyEntity);
    for (const name of ['Gamma', 'Beta', 'Alpha']) {
      await companies.save(
        companies.create({ name, domain: `${name}.example` }),
      );
    }
    const projects = dataSource.getRepository(ProjectEntity);
    await projects.save(projects.create({ name: 'Launch', companyId: 1 }));
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await app.close();
  });

  const http = () => supertest(app.getHttpServer());

  const rows = async (path: string) => {
    const res = await http().get(path);
    expect(res.status).toEqual(200);
    return z.array(z.record(z.string(), z.unknown())).parse(res.body.data);
  };

  const names = async (path: string) =>
    (await rows(path)).map((row) => row.name);

  /** The columns each row of a list holds. */
  const columns = async (path: string) => {
    const lists = (await rows(path)).map((row) => Object.keys(row).sort());
    expect(lists).toHaveLength(3);
    expect(new Set(lists.map((list) => list.join())).size).toEqual(1);
    return lists[0];
  };

  /** What the list at a path asks the repository for. */
  const asked = async (path: string) => {
    const find = vi.spyOn(repository, 'findAndCount');
    await rows(path);
    expect(find).toHaveBeenCalledTimes(1);
    const options = find.mock.calls[0]?.[0];
    find.mockRestore();
    return options;
  };

  it(
    'without allow, a route returns every column',
    covers('CRUD-OPT-007', async () => {
      const read = await http().get('/company/1');

      expect(await columns('/company')).toEqual(COLUMNS);
      expect(Object.keys(read.body).sort()).toEqual(COLUMNS);
      expect(await columns('/company/allowed')).toEqual(['id', 'name']);
    }),
  );

  it(
    'without allow, a route returns every column but the ones it excludes',
    covers('CRUD-OPT-007', async () => {
      expect(await columns('/company/excluded')).toEqual(
        COLUMNS.filter((column) => column !== 'domain'),
      );
    }),
  );

  it(
    'without exclude, a route takes no column out',
    covers('CRUD-OPT-008', async () => {
      expect(await columns('/company')).toContain('domain');
      expect(await columns('/company/excluded')).not.toContain('domain');
    }),
  );

  it(
    'without persist, a select adds only the primary column',
    covers('CRUD-OPT-009', async () => {
      const read = await http().get('/company/1?select=name');

      expect(await columns('/company?select=name')).toEqual(['id', 'name']);
      expect(read.body).toEqual({ id: 1, name: 'Gamma' });
      expect(await columns('/company/persisted?select=name')).toEqual([
        'domain',
        'id',
        'name',
      ]);
    }),
  );

  it(
    'without join, no relation is joined',
    covers('CRUD-OPT-010', async () => {
      const read = await http().get('/company/1');

      expect(read.body).not.toHaveProperty('projects');
      expect((await rows('/company'))[0]).not.toHaveProperty('projects');
      expect((await rows('/company/joined'))[0]).toHaveProperty('projects', [
        { name: 'Launch' },
      ]);
    }),
  );

  it(
    'without filter, a list finds every row',
    covers('CRUD-OPT-011', async () => {
      expect((await asked('/company'))?.where).toBeUndefined();
      expect(await names('/company')).toHaveLength(3);
      expect(await names('/company/filtered')).toEqual(['Beta']);
    }),
  );

  it(
    'without sort, a list asks for no order',
    covers('CRUD-OPT-012', async () => {
      expect((await asked('/company'))?.order).toBeUndefined();
      expect((await asked('/company/sorted'))?.order).toEqual([
        { field: 'name', order: 'ASC' },
      ]);
      expect(await names('/company/sorted')).toEqual([
        'Alpha',
        'Beta',
        'Gamma',
      ]);
    }),
  );

  it(
    'without limit, a list takes its maxLimit, or every row with none',
    covers('CRUD-OPT-013', async () => {
      expect((await asked('/company'))?.take).toEqual(100);
      expect((await asked('/company/uncapped'))?.take).toBeUndefined();
      expect((await asked('/company/limited'))?.take).toEqual(2);
      expect(await names('/company/limited')).toHaveLength(2);
    }),
  );

  describe('includeDeleted', () => {
    beforeEach(async () => {
      await dataSource.getRepository(CompanyEntity).softDelete(1);
    });

    it(
      'left out, a list does not hold a soft-deleted row',
      covers('CRUD-OPT-006', async () => {
        expect(await names('/company')).toEqual(['Beta', 'Alpha']);
        expect(await names('/company?includeDeleted=1')).toEqual([
          'Gamma',
          'Beta',
          'Alpha',
        ]);
      }),
    );

    it.for<{
      name: string;
      send: (query: string) => supertest.Test;
      found: number;
    }>([
      {
        name: 'a read',
        send: (query) => http().get(`/company/1${query}`),
        found: 200,
      },
      {
        name: 'an update',
        send: (query) =>
          http().patch(`/company/1${query}`).send({ name: 'Delta' }),
        found: 409,
      },
      {
        name: 'a replace',
        send: (query) =>
          http().put(`/company/1${query}`).send({ name: 'Delta' }),
        found: 409,
      },
      {
        name: 'a delete',
        send: (query) => http().delete(`/company/1${query}`),
        found: 204,
      },
      {
        name: 'a soft delete',
        send: (query) => http().delete(`/company/soft/1${query}`),
        found: 204,
      },
    ])(
      'left out, $name does not find a soft-deleted row',
      ({ send, found }, ctx) =>
        covers('CRUD-OPT-006', async (_ctx: unknown) => {
          expect((await send('')).status).toEqual(404);
          expect((await send('?includeDeleted=1')).status).toEqual(found);
        })(ctx),
    );

    it(
      'left out, a soft delete with returnDeleted still finds its row',
      covers('CRUD-OPT-006', async () => {
        const res = await http().delete('/company/soft-returning/1');

        expect(res.status).toEqual(200);
        expect(res.body.id).toEqual(1);
      }),
    );

    it(
      'left out, a restore still finds its row',
      covers('CRUD-OPT-006', async () => {
        const res = await http().patch('/company/restore/1');

        expect(res.status).toEqual(204);
        expect(await names('/company')).toHaveLength(3);
      }),
    );
  });

  it.for(['/company/1', '/company/soft/1'])(
    'without returnDeleted, DELETE %s answers 204 with no body',
    (path, ctx) =>
      covers('CRUD-OPT-015', async (_ctx: unknown) => {
        const res = await http().delete(path);

        expect({ status: res.status, text: res.text }).toEqual({
          status: 204,
          text: '',
        });
        expect(await names('/company')).toEqual(['Beta', 'Alpha']);
      })(ctx),
  );

  it(
    'without returnRestored, a restore answers 204 with no body',
    covers('CRUD-OPT-016', async () => {
      await dataSource.getRepository(CompanyEntity).softDelete(1);

      const res = await http().patch('/company/restore/1');

      expect({ status: res.status, text: res.text }).toEqual({
        status: 204,
        text: '',
      });
      expect(await names('/company')).toHaveLength(3);
    }),
  );

  it(
    'without transactional, a write starts no transaction scope',
    covers('CRUD-OPT-017', async () => {
      const scopes = vi.spyOn(TransactionScope.prototype, 'run');

      expect((await http().delete('/company/1')).status).toEqual(204);
      expect(scopes).not.toHaveBeenCalled();

      expect((await http().delete('/company/scoped/2')).status).toEqual(204);
      expect(scopes).toHaveBeenCalledTimes(1);
    }),
  );
});
