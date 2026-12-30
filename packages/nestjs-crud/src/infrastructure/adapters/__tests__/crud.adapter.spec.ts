import { covers } from '@tsyche/assurance-ledger/covers';

import { BadRequestException, type PlainLiteralObject } from '@nestjs/common';

import { Where, WhereOperator } from '@bitwild/nestjs-repository';
import { createMockRepository } from '@bitwild/nestjs-repository/testing';

import { TestCrudAdapter } from '../../../__fixtures__/crud/adapters/test-crud.adapter.js';
import { mockCrudContext } from '../../../__fixtures__/crud/mocks/crud-context.mock.js';
import { mockCrudParsedQuery } from '../../../__fixtures__/crud/mocks/crud-parsed-query.mock.js';
import { type CrudContextOptionsInterface } from '../../interceptors/interfaces/crud-context-options.interface.js';

interface TestEntity {
  id: string;
  name: string;
  age: number;
}

class TestEntityClass {
  id!: string;
  name!: string;
  age!: number;
}

/**
 * An adapter over an untyped entity: a query string can name any field, so
 * refusals of unknown ones are made against this.
 */
function untypedAdapter() {
  const repository = createMockRepository<PlainLiteralObject>({
    name: 'TestEntity',
    type: TestEntityClass,
    columns: [
      { name: 'id', isPrimary: true, isRemoveDate: false, isVersion: false },
      { name: 'name', isPrimary: false, isRemoveDate: false, isVersion: false },
      { name: 'age', isPrimary: false, isRemoveDate: false, isVersion: false },
    ],
  });
  return { repository, adapter: new TestCrudAdapter(repository) };
}

type Untyped = ReturnType<typeof untypedAdapter>['adapter'];
type Context = ReturnType<typeof mockCrudContext>;

describe('CrudAdapter', () => {
  let adapter: TestCrudAdapter<TestEntity>;

  beforeAll(() => {
    const repo = createMockRepository<TestEntity>({
      name: 'TestEntity',
      type: TestEntityClass,
      columns: [
        { name: 'id', isPrimary: true, isRemoveDate: false, isVersion: false },
        {
          name: 'name',
          isPrimary: false,
          isRemoveDate: false,
          isVersion: false,
        },
        {
          name: 'age',
          isPrimary: false,
          isRemoveDate: false,
          isVersion: false,
        },
      ],
    });
    adapter = new TestCrudAdapter(repo);
  });

  describe('entityType', () => {
    it('should return repository metadata type', () => {
      expect(adapter.entityType()).toEqual(TestEntityClass);
    });
  });

  describe('createPageInfo', () => {
    it('should calculate page and pageCount from limit and offset', () => {
      const result = adapter.createPageInfo([], 100, 10, 10);
      expect(result).toEqual({
        data: [],
        limit: 10,
        count: 0,
        total: 100,
        page: 2,
        pageCount: 10,
      });
    });

    it('should default limit to 1 and total to 0 when undefined', () => {
      const result = adapter.createPageInfo(
        [],
        undefined,
        undefined,
        undefined,
      );
      expect(result).toEqual({
        data: [],
        limit: 1,
        count: 0,
        total: 0,
        page: 1,
        pageCount: 1,
      });
    });

    it('should report count as data array length', () => {
      const data = [{ id: '1' }, { id: '2' }] as TestEntity[];
      const result = adapter.createPageInfo(data, 50, 10, 0);
      expect(result.count).toEqual(2);
      expect(result.data).toEqual(data);
    });

    it('should calculate page 1 when offset is 0', () => {
      const result = adapter.createPageInfo([], 50, 10, 0);
      expect(result.page).toEqual(1);
    });

    it('should report pageCount 1 when total is falsy', () => {
      expect(adapter.createPageInfo([], 0, 10, 0).pageCount).toEqual(1);
      expect(adapter.createPageInfo([], undefined, 10, 0).pageCount).toEqual(1);
    });
  });

  describe('getTake', () => {
    it('should return query.limit when no maxLimit', () => {
      expect(adapter.getTake(mockCrudParsedQuery({ limit: 25 }), {})).toEqual(
        25,
      );
    });

    it(
      'should cap query.limit to maxLimit',
      covers('CRUD-SEC-014', () => {
        expect(
          adapter.getTake(mockCrudParsedQuery({ limit: 100 }), {
            maxLimit: 50,
          }),
        ).toEqual(50);
      }),
    );

    it('should return query.limit when under maxLimit', () => {
      expect(
        adapter.getTake(mockCrudParsedQuery({ limit: 10 }), { maxLimit: 50 }),
      ).toEqual(10);
    });

    it('should fall back to options.limit when no query.limit', () => {
      expect(adapter.getTake(mockCrudParsedQuery(), { limit: 20 })).toEqual(20);
    });

    it('should cap options.limit to maxLimit', () => {
      expect(
        adapter.getTake(mockCrudParsedQuery(), { limit: 100, maxLimit: 50 }),
      ).toEqual(50);
    });

    it('should return options.limit when under maxLimit', () => {
      expect(
        adapter.getTake(mockCrudParsedQuery(), { limit: 10, maxLimit: 50 }),
      ).toEqual(10);
    });

    it(
      'should return maxLimit when no query.limit and no options.limit',
      covers('CRUD-SEC-014', () => {
        expect(
          adapter.getTake(mockCrudParsedQuery(), { maxLimit: 50 }),
        ).toEqual(50);
      }),
    );

    it('should return null when no limits set', () => {
      expect(adapter.getTake(mockCrudParsedQuery(), {})).toBeNull();
    });

    it(
      'should take a query.limit of 0 as no limit given',
      covers('CRUD-SEC-014', () => {
        expect(
          adapter.getTake(mockCrudParsedQuery({ limit: 0 }), { maxLimit: 50 }),
        ).toEqual(50);
        expect(
          adapter.getTake(mockCrudParsedQuery({ limit: 0 }), {
            limit: 20,
            maxLimit: 50,
          }),
        ).toEqual(20);
      }),
    );
  });

  describe('getSkip', () => {
    it('should calculate skip from page and take', () => {
      expect(adapter.getSkip(mockCrudParsedQuery({ page: 3 }), 10)).toEqual(20);
    });

    it('should return offset when no page', () => {
      expect(adapter.getSkip(mockCrudParsedQuery({ offset: 15 }), 10)).toEqual(
        15,
      );
    });

    it('should return null when no page and no offset', () => {
      expect(adapter.getSkip(mockCrudParsedQuery(), 10)).toBeNull();
    });

    it('should return null when page is set but take is null', () => {
      expect(
        adapter.getSkip(mockCrudParsedQuery({ page: 2 }), null),
      ).toBeNull();
    });
  });

  describe('defaultParams', () => {
    const keyed = (kind?: 'number' | 'uuid' | 'string') =>
      new TestCrudAdapter(
        createMockRepository<PlainLiteralObject>({
          name: 'TestEntity',
          type: TestEntityClass,
          columns: [
            {
              name: 'key',
              isPrimary: true,
              isRemoveDate: false,
              isVersion: false,
              kind,
            },
            {
              name: 'name',
              isPrimary: false,
              isRemoveDate: false,
              isVersion: false,
              kind: 'number',
            },
          ],
        }),
      );

    it.for([
      ['number', 'number'],
      ['uuid', 'uuid'],
      ['string', 'string'],
      [undefined, 'string'],
    ] as const)(
      'names the primary key column of kind %s as an id of type %s',
      ([kind, type], ctx) =>
        covers('CRUD-INV-025', async (_ctx: unknown) => {
          expect(keyed(kind).defaultParams()).toEqual({
            id: { field: 'key', type, primary: true },
          });
        })(ctx),
    );

    it(
      'has none for an entity with no primary key column',
      covers('CRUD-INV-025', () => {
        const keyless = new TestCrudAdapter(
          createMockRepository<PlainLiteralObject>({
            name: 'TestEntity',
            type: TestEntityClass,
            columns: [
              {
                name: 'name',
                isPrimary: false,
                isRemoveDate: false,
                isVersion: false,
              },
            ],
          }),
        );

        expect(keyless.defaultParams()).toBeUndefined();
      }),
    );
  });

  describe('getPrimaryParams', () => {
    it('should return primary param fields', () => {
      const options: CrudContextOptionsInterface<TestEntity> = {
        params: {
          id: { field: 'id', type: 'uuid', primary: true },
        },
      };
      expect(adapter.getPrimaryParams(options)).toEqual(['id']);
    });

    it('should exclude non-primary params', () => {
      const options: CrudContextOptionsInterface<TestEntity> = {
        params: {
          id: { field: 'id', type: 'uuid', primary: true },
          name: { field: 'name', type: 'string', primary: false },
        },
      };
      expect(adapter.getPrimaryParams(options)).toEqual(['id']);
    });

    it('should return empty array when no params defined', () => {
      expect(adapter.getPrimaryParams({})).toEqual([]);
    });

    it('should filter out params with undefined field', () => {
      const options: CrudContextOptionsInterface<TestEntity> = {
        params: {
          id: { type: 'uuid', primary: true },
        },
      };
      expect(adapter.getPrimaryParams(options)).toEqual([]);
    });
  });

  describe('getAllowedColumns', () => {
    const allColumns: (keyof TestEntity & string)[] = ['id', 'name', 'age'];

    it('should return all columns when no allow or exclude', () => {
      expect(adapter.getAllowedColumns(allColumns, {})).toEqual(allColumns);
    });

    it('should return all columns when allow and exclude are empty', () => {
      expect(
        adapter.getAllowedColumns(allColumns, { allow: [], exclude: [] }),
      ).toEqual(allColumns);
    });

    it('should filter to only allowed columns', () => {
      expect(
        adapter.getAllowedColumns(allColumns, { allow: ['id', 'name'] }),
      ).toEqual(['id', 'name']);
    });

    it('should remove excluded columns', () => {
      expect(
        adapter.getAllowedColumns(allColumns, { exclude: ['age'] }),
      ).toEqual(['id', 'name']);
    });

    it('should apply both allow and exclude', () => {
      expect(
        adapter.getAllowedColumns(allColumns, {
          allow: ['id', 'name'],
          exclude: ['name'],
        }),
      ).toEqual(['id']);
    });
  });

  describe('getSelectFields', () => {
    it(
      'should refuse a field that is not a column',
      covers('CRUD-SEC-006', () => {
        // Parsed from a query string, so any field name can arrive.
        const untyped = new TestCrudAdapter<PlainLiteralObject>(
          createMockRepository<PlainLiteralObject>({
            name: 'TestEntity',
            type: TestEntityClass,
            columns: [
              {
                name: 'id',
                isPrimary: true,
                isRemoveDate: false,
                isVersion: false,
              },
              {
                name: 'name',
                isPrimary: false,
                isRemoveDate: false,
                isVersion: false,
              },
            ],
          }),
        );

        expect(() =>
          untyped.exposedGetSelectFields(
            'TestEntity',
            { ...mockCrudParsedQuery(), fields: ['name', 'nickname'] },
            {},
          ),
        ).toThrow(
          new BadRequestException(
            "Invalid select field 'nickname' for entity 'TestEntity'",
          ),
        );
      }),
    );

    it(
      'should leave out a column the route does not allow',
      covers('CRUD-SEC-006', () => {
        expect(
          adapter.exposedGetSelectFields(
            'TestEntity',
            { ...mockCrudParsedQuery(), fields: ['name', 'age'] },
            { exclude: ['age'] },
          ),
        ).toEqual(['name', 'id']);
      }),
    );
  });

  describe('the read columns of an entity with no primary column', () => {
    const keyless = new TestCrudAdapter<PlainLiteralObject>(
      createMockRepository<PlainLiteralObject>({
        name: 'TestEntity',
        type: TestEntityClass,
        columns: [
          {
            name: 'name',
            isPrimary: false,
            isRemoveDate: false,
            isVersion: false,
          },
          {
            name: 'age',
            isPrimary: false,
            isRemoveDate: false,
            isVersion: false,
          },
        ],
      }),
    );
    const optionsFor = (
      fields: string[],
      query: CrudContextOptionsInterface<PlainLiteralObject>['query'],
    ) =>
      keyless.exposedBuildFindOptions(
        mockCrudContext<PlainLiteralObject>({
          query: { ...mockCrudParsedQuery(), fields },
          options: { query },
        }),
      );

    it(
      'still limits a read to the route’s columns when the route allows none',
      covers('CRUD-SEC-034', () => {
        const options = optionsFor([], { exclude: ['name', 'age'] });

        expect(options.select).toBeUndefined();
        expect(options.within).toEqual([]);
      }),
    );

    it(
      'refuses a select the route leaves with no column',
      covers('CRUD-SEC-034', () => {
        expect(() => optionsFor(['age'], { exclude: ['age'] })).toThrow(
          new BadRequestException(
            "No selected field may be read on this route for entity 'TestEntity'",
          ),
        );
      }),
    );

    it(
      'selects what the route lets through',
      covers('CRUD-SEC-034', () => {
        const options = optionsFor(['name', 'age'], { exclude: ['age'] });

        expect(options.select).toEqual(['name']);
        expect(options.within).toBeUndefined();
      }),
    );
  });

  describe('buildFindOptions', () => {
    const optionsFor = (
      fields: (keyof TestEntity)[],
      query: CrudContextOptionsInterface<PlainLiteralObject>['query'] = {},
    ) =>
      adapter.exposedBuildFindOptions(
        mockCrudContext<TestEntity>({
          query: { ...mockCrudParsedQuery(), fields },
          options: { query },
        }),
      );

    it(
      'should leave the route’s columns to the repository to narrow when the caller selects none',
      covers('CRUD-SEC-007', () => {
        const options = optionsFor([]);

        expect(options.select).toBeUndefined();
        expect(options.within).toEqual(['id', 'name', 'age']);
      }),
    );

    it('should keep the route’s own narrowing in what the repository narrows within', () => {
      const options = optionsFor([], { exclude: ['age'] });

      expect(options.select).toBeUndefined();
      expect(options.within).toEqual(['id', 'name']);
    });

    it(
      'should select what the caller asks for, which the repository checks strictly',
      covers('CRUD-SEC-007', () => {
        const options = optionsFor(['name']);

        expect(options.select).toEqual(['name', 'id']);
        expect(options.within).toBeUndefined();
      }),
    );

    it(
      'should refuse a sort field that is not a column',
      covers('CRUD-SEC-005', () => {
        const { adapter: untyped } = untypedAdapter();

        expect(() =>
          untyped.exposedBuildFindOptions(
            mockCrudContext({
              query: {
                ...mockCrudParsedQuery(),
                sort: [{ field: 'nickname', order: 'ASC' }],
              },
            }),
          ),
        ).toThrow(
          new BadRequestException(
            "Invalid sort field 'nickname' for entity 'TestEntity'",
          ),
        );
      }),
    );

    it(
      'should refuse a route default sort field that is not a column',
      covers('CRUD-SEC-005', () => {
        const { adapter: untyped } = untypedAdapter();

        expect(() =>
          untyped.exposedBuildFindOptions(
            mockCrudContext({
              options: {
                query: { sort: [{ field: 'nickname', order: 'DESC' }] },
              },
            }),
          ),
        ).toThrow(
          new BadRequestException(
            "Invalid sort field 'nickname' for entity 'TestEntity'",
          ),
        );
      }),
    );

    it('should pass a sort on a column through to the repository', () => {
      const options = adapter.exposedBuildFindOptions(
        mockCrudContext<TestEntity>({
          query: {
            ...mockCrudParsedQuery(),
            sort: [{ field: 'name', order: 'ASC' }],
          },
        }),
      );

      expect(options.order).toEqual([{ field: 'name', order: 'ASC' }]);
    });

    it(
      'should leave a relation-tagged sort to the repository',
      covers('CRUD-SEC-005', () => {
        const { adapter: untyped } = untypedAdapter();

        const options = untyped.exposedBuildFindOptions(
          mockCrudContext({
            query: {
              ...mockCrudParsedQuery(),
              sort: [{ field: 'title', order: 'ASC', relation: 'posts' }],
            },
          }),
        );

        expect(options.order).toEqual([
          { field: 'title', order: 'ASC', relation: 'posts' },
        ]);
      }),
    );
  });

  describe('includeDeleted', () => {
    /** An adapter over an entity with, or without, a delete date column. */
    const adapterWith = (deleteDate: boolean) => {
      const repository = createMockRepository<PlainLiteralObject>({
        name: 'TestEntity',
        type: TestEntityClass,
        columns: [
          {
            name: 'id',
            isPrimary: true,
            isRemoveDate: false,
            isVersion: false,
          },
          {
            name: 'deletedAt',
            isPrimary: false,
            isRemoveDate: deleteDate,
            isVersion: false,
          },
        ],
      });
      repository.findOne.mockResolvedValue({ id: '1' });
      repository.findAndCount.mockResolvedValue([[{ id: '1' }], 1]);
      return { repository, adapter: new TestCrudAdapter(repository) };
    };

    test.for([
      { deleteDate: true, includeDeleted: 1, withDeleted: true },
      { deleteDate: true, includeDeleted: undefined, withDeleted: undefined },
      { deleteDate: false, includeDeleted: 1, withDeleted: undefined },
    ])(
      'of $includeDeleted, with a delete date column $deleteDate, asks a list and a read for withDeleted $withDeleted',
      covers(
        'CRUD-FEAT-017',
        async ({ deleteDate, includeDeleted, withDeleted }) => {
          const { adapter: untyped, repository } = adapterWith(deleteDate);
          const context = mockCrudContext({
            query: { ...mockCrudParsedQuery(), includeDeleted },
          });

          await untyped.list(context);
          await untyped.read(context);

          expect([
            repository.findAndCount.mock.calls[0][0]?.withDeleted,
            repository.findOne.mock.calls[0][0].withDeleted,
          ]).toEqual([withDeleted, withDeleted]);
        },
      ),
    );
  });

  describe('a field that is not a column', () => {
    const unknown = {
      field: 'nickname',
      operator: WhereOperator.EQ,
      value: 'x',
    } as const;

    /** Each place a request, or its route, can name a filter field. */
    const sources: Record<string, Parameters<typeof mockCrudContext>[0]> = {
      filter: { query: mockCrudParsedQuery({ filter: [unknown] }) },
      or: { query: mockCrudParsedQuery({ or: [unknown] }) },
      s: { query: mockCrudParsedQuery({ search: { nickname: 'x' } }) },
      'a nested s': {
        query: mockCrudParsedQuery({
          search: { $or: [{ name: 'Alice' }, { nickname: 'x' }] },
        }),
      },
      'a path param': { params: { nickname: 'x' } },
      'the default filter': { options: { query: { filter: [unknown] } } },
      'the default filter in search form': {
        options: { query: { filter: { nickname: 'x' } } },
      },
    };

    const operations: Record<
      string,
      (a: Untyped, ctx: Context) => Promise<unknown>
    > = {
      list: (a, ctx) => a.list(ctx),
      read: (a, ctx) => a.read(ctx),
      update: (a, ctx) => a.update(ctx, { name: 'Bob' }),
      replace: (a, ctx) => a.replace(ctx, { name: 'Bob' }),
      delete: (a, ctx) => a.delete(ctx),
      softDelete: (a, ctx) => a.softDelete(ctx),
      restore: (a, ctx) => a.restore(ctx),
    };

    test.for(
      Object.keys(operations).flatMap((operation) =>
        Object.keys(sources).map((source) => ({ operation, source })),
      ),
    )(
      'should refuse one $operation gets from $source before the repository is called',
      covers('CRUD-SEC-004', async ({ operation, source }) => {
        const { adapter: untyped, repository } = untypedAdapter();

        await expect(
          operations[operation](untyped, mockCrudContext(sources[source])),
        ).rejects.toThrow(
          new BadRequestException(
            "Invalid filter field 'nickname' for entity 'TestEntity'",
          ),
        );
        expect(repository.findAndCount).not.toHaveBeenCalled();
        expect(repository.findOne).not.toHaveBeenCalled();
      }),
    );

    test.for(['list', 'read'])(
      'should refuse one %s selects before the repository is called',
      covers('CRUD-SEC-006', async (operation) => {
        const { adapter: untyped, repository } = untypedAdapter();

        await expect(
          operations[operation](
            untyped,
            mockCrudContext({
              query: { ...mockCrudParsedQuery(), fields: ['nickname'] },
            }),
          ),
        ).rejects.toThrow(
          new BadRequestException(
            "Invalid select field 'nickname' for entity 'TestEntity'",
          ),
        );
        expect(repository.findAndCount).not.toHaveBeenCalled();
        expect(repository.findOne).not.toHaveBeenCalled();
      }),
    );
  });

  describe('path params', () => {
    const row = { id: '1', name: 'Alice', age: 3 };
    const pinned = Where.and(Where.eq('id', '1'), Where.eq('name', 'Alice'));

    /** Each operation, its body, and the write that must hold the param. */
    test.for<{
      operation: string;
      run: (a: Untyped, ctx: Context) => Promise<unknown>;
    }>([
      { operation: 'list', run: (a, ctx) => a.list(ctx) },
      { operation: 'read', run: (a, ctx) => a.read(ctx) },
      { operation: 'update', run: (a, ctx) => a.update(ctx, {}) },
      { operation: 'replace', run: (a, ctx) => a.replace(ctx, {}) },
      { operation: 'delete', run: (a, ctx) => a.delete(ctx) },
      { operation: 'softDelete', run: (a, ctx) => a.softDelete(ctx) },
      { operation: 'restore', run: (a, ctx) => a.restore(ctx) },
    ])(
      '$operation: ANDs the param with the request’s filter',
      covers('CRUD-SEC-016', async ({ run }) => {
        const { adapter: untyped, repository } = untypedAdapter();
        repository.findOne.mockResolvedValue(row);
        repository.findAndCount.mockResolvedValue([[row], 1]);

        await run(
          untyped,
          mockCrudContext({
            params: { id: '1' },
            query: mockCrudParsedQuery({
              filter: [
                { field: 'name', operator: WhereOperator.EQ, value: 'Alice' },
              ],
            }),
          }),
        );

        const [first] = [
          ...repository.findOne.mock.calls,
          ...repository.findAndCount.mock.calls,
        ];
        expect(first[0]?.where).toEqual(pinned);
      }),
    );

    it(
      'replaces the body’s value for the same key on every write with a body',
      covers('CRUD-SEC-016', async () => {
        const { adapter: untyped, repository } = untypedAdapter();
        repository.findOne.mockResolvedValue(row);
        const context = mockCrudContext({ params: { age: 7 } });
        const body = { name: 'Bob', age: 99 };
        const written = { name: 'Bob', age: 7 };

        await untyped.create(context, body);
        await untyped.createBatch(context, { bulk: [body, body] });
        await untyped.update(context, body);
        await untyped.replace(context, body);

        expect({
          create: repository.create.mock.calls[0][0],
          createBatch: repository.createMany.mock.calls[0][0],
          update: repository.update.mock.calls[0][1],
          replace: repository.replace.mock.calls[0][1],
        }).toEqual({
          create: written,
          createBatch: [written, written],
          update: written,
          replace: written,
        });
      }),
    );
  });

  describe('list', () => {
    it(
      'should refuse an unknown sort field before the repository is called',
      covers('CRUD-SEC-005', async () => {
        const { adapter: untyped, repository } = untypedAdapter();

        await expect(
          untyped.list(
            mockCrudContext({
              query: {
                ...mockCrudParsedQuery(),
                sort: [{ field: 'nickname', order: 'ASC' }],
              },
            }),
          ),
        ).rejects.toThrow(
          new BadRequestException(
            "Invalid sort field 'nickname' for entity 'TestEntity'",
          ),
        );
        expect(repository.findAndCount).not.toHaveBeenCalled();
      }),
    );
  });

  describe('read', () => {
    const readWith = async (
      fields: string[],
      query: CrudContextOptionsInterface<PlainLiteralObject>['query'] = {},
    ) => {
      const { adapter: untyped, repository } = untypedAdapter();
      repository.findOne.mockResolvedValue({ id: '1', name: 'Alice' });

      await untyped.read(
        mockCrudContext({
          query: { ...mockCrudParsedQuery(), fields },
          options: { query },
        }),
      );

      expect(repository.findOne).toHaveBeenCalledTimes(1);
      return repository.findOne.mock.calls[0][0];
    };

    it('should leave the route’s columns to the repository to narrow when the caller selects none', async () => {
      const options = await readWith([]);

      expect(options.select).toBeUndefined();
      expect(options.within).toEqual(['id', 'name', 'age']);
    });

    it('should keep the route’s own narrowing in what the repository narrows within', async () => {
      const options = await readWith([], { exclude: ['age'] });

      expect(options.select).toBeUndefined();
      expect(options.within).toEqual(['id', 'name']);
    });

    it(
      'should select what the caller asks for, with the key and persisted columns, even ones the route excludes',
      covers('CRUD-SEC-006', async () => {
        const options = await readWith(['name'], {
          persist: ['age'],
          exclude: ['age', 'id'],
        });

        expect(options.select).toEqual(['age', 'name', 'id']);
        expect(options.within).toBeUndefined();
      }),
    );

    test.for([
      {
        operation: 'update',
        run: (a: Untyped, ctx: Context) => a.update(ctx, { name: 'Bob' }),
      },
      {
        operation: 'replace',
        run: (a: Untyped, ctx: Context) => a.replace(ctx, { name: 'Bob' }),
      },
      {
        operation: 'delete',
        run: (a: Untyped, ctx: Context) => a.delete(ctx),
      },
      {
        operation: 'softDelete',
        run: (a: Untyped, ctx: Context) => a.softDelete(ctx),
      },
      {
        operation: 'restore',
        run: (a: Untyped, ctx: Context) => a.restore(ctx),
      },
    ])(
      '$operation: should not narrow the row it reads first',
      covers('CRUD-SEC-027', async ({ run }) => {
        const { adapter: untyped, repository } = untypedAdapter();
        const row = { id: '1', name: 'Alice' };
        repository.findOne.mockResolvedValue(row);
        repository.update.mockResolvedValue(row);
        repository.replace.mockResolvedValue(row);
        repository.delete.mockResolvedValue(row);
        repository.softDelete.mockResolvedValue(row);
        repository.restore.mockResolvedValue(row);

        await run(
          untyped,
          mockCrudContext({
            query: { ...mockCrudParsedQuery(), fields: ['name'] },
            options: {
              query: { exclude: ['name'], join: [{ relation: 'owner' }] },
            },
          }),
        );

        const options = repository.findOne.mock.calls[0][0];
        expect(options.select).toBeUndefined();
        expect(options.within).toBeUndefined();
        expect(options.join).toBeUndefined();
      }),
    );
  });

  describe('the answer of a soft delete or restore', () => {
    const stored = { id: '1', name: 'Alice', age: 30 };
    const narrowed = { id: '1', name: 'Alice' };

    test.for([
      {
        operation: 'softDelete',
        route: { returnDeleted: true },
        withDeleted: true,
      },
      {
        operation: 'restore',
        route: { returnRestored: true },
        withDeleted: undefined,
      },
    ])(
      '$operation: is a read narrowed by the route, never the row read first',
      covers('CRUD-SEC-030', async ({ operation, route, withDeleted }) => {
        const { adapter: untyped, repository } = untypedAdapter();
        repository.findOne
          .mockResolvedValueOnce({ ...stored })
          .mockResolvedValueOnce(narrowed);
        // A no-op write answers with the row it was given.
        repository.softDelete.mockImplementation(async (row) => row);
        repository.restore.mockImplementation(async (row) => row);

        const context = mockCrudContext({
          params: { id: '1' },
          options: {
            route,
            query: { exclude: ['age'], join: [{ relation: 'owner' }] },
          },
        });
        const answer =
          operation === 'softDelete'
            ? await untyped.softDelete(context)
            : await untyped.restore(context);

        expect(answer).toBe(narrowed);
        expect(repository.findOne).toHaveBeenCalledTimes(2);
        const options = repository.findOne.mock.calls[1][0];
        expect(options.where).toEqual(Where.eq('id', '1'));
        expect(options.join).toBeUndefined();
        expect(options.within).toEqual(['id', 'name']);
        expect(options.withDeleted).toEqual(withDeleted);
      }),
    );

    test.for([
      { returnDeleted: true, withDeleted: true },
      { returnDeleted: false, withDeleted: undefined },
    ])(
      'softDelete with returnDeleted $returnDeleted: finds the row with withDeleted $withDeleted before the write',
      covers('CRUD-INV-029', async ({ returnDeleted, withDeleted }) => {
        const { adapter: untyped, repository } = untypedAdapter();
        repository.findOne.mockResolvedValue({ ...stored });
        repository.softDelete.mockImplementation(async (row) => row);

        await untyped.softDelete(
          mockCrudContext({ options: { route: { returnDeleted } } }),
        );

        const [first] = repository.findOne.mock.calls[0];
        expect(first.withDeleted).toEqual(withDeleted);
        expect(repository.findOne.mock.invocationCallOrder[0]).toBeLessThan(
          repository.softDelete.mock.invocationCallOrder[0],
        );
      }),
    );

    test.for(['softDelete', 'restore'])(
      '%s: reads nothing more when the route returns nothing',
      covers('CRUD-SEC-030', async (operation) => {
        const { adapter: untyped, repository } = untypedAdapter();
        repository.findOne.mockResolvedValue({ ...stored });
        repository.softDelete.mockImplementation(async (row) => row);
        repository.restore.mockImplementation(async (row) => row);

        const context = mockCrudContext();
        const answer =
          operation === 'softDelete'
            ? await untyped.softDelete(context)
            : await untyped.restore(context);

        expect(answer).toBeNull();
        expect(repository.findOne).toHaveBeenCalledTimes(1);
      }),
    );
  });

  describe('caller text in refusal messages', () => {
    /** A field name carrying markup, a quote and an escape character. */
    const tainted = `na<m>e'${String.fromCharCode(0x1b)}`;

    test.for<{
      name: string;
      run: (a: ReturnType<typeof untypedAdapter>['adapter']) => unknown;
      message: string;
    }>([
      {
        name: 'a select field',
        run: (a) =>
          a.read(
            mockCrudContext({
              query: { ...mockCrudParsedQuery(), fields: [tainted] },
            }),
          ),
        message: "Invalid select field 'name' for entity 'TestEntity'",
      },
      {
        name: 'a filter field',
        run: (a) =>
          a.list(
            mockCrudContext({
              query: {
                ...mockCrudParsedQuery(),
                filter: [
                  { field: tainted, operator: WhereOperator.EQ, value: 'x' },
                ],
              },
            }),
          ),
        message: "Invalid filter field 'name' for entity 'TestEntity'",
      },
      {
        name: 'a sort field',
        run: (a) =>
          a.list(
            mockCrudContext({
              query: {
                ...mockCrudParsedQuery(),
                sort: [{ field: tainted, order: 'ASC' }],
              },
            }),
          ),
        message: "Invalid sort field 'name' for entity 'TestEntity'",
      },
      {
        name: 'an array filter value',
        run: (a) =>
          a.checkFilterIsArray({
            field: tainted,
            operator: WhereOperator.IN,
            value: [],
          }),
        message: "Invalid column 'name' value",
      },
    ])(
      'should sanitize $name it echoes',
      covers('CRUD-SEC-017', async ({ run, message }) => {
        const { adapter: untyped } = untypedAdapter();

        await expect(async () => run(untyped)).rejects.toThrow(
          new BadRequestException(message),
        );
      }),
    );
  });

  describe('repository calls', () => {
    type Untyped = ReturnType<typeof untypedAdapter>['adapter'];
    type Ctx = ReturnType<typeof mockCrudContext>;

    test.for<{
      operation: string;
      run: (adapter: Untyped, ctx: Ctx) => Promise<unknown>;
    }>([
      { operation: 'create', run: (a, ctx) => a.create(ctx, { name: 'A' }) },
      {
        operation: 'createBatch',
        run: (a, ctx) => a.createBatch(ctx, { bulk: [{ name: 'A' }] }),
      },
      { operation: 'update', run: (a, ctx) => a.update(ctx, { name: 'B' }) },
      { operation: 'replace', run: (a, ctx) => a.replace(ctx, { name: 'B' }) },
      { operation: 'delete', run: (a, ctx) => a.delete(ctx) },
      { operation: 'softDelete', run: (a, ctx) => a.softDelete(ctx) },
      { operation: 'restore', run: (a, ctx) => a.restore(ctx) },
      { operation: 'list', run: (a, ctx) => a.list(ctx) },
      { operation: 'read', run: (a, ctx) => a.read(ctx) },
    ])(
      '$operation: every repository call carries the request’s CRUD context as ctx',
      covers('CRUD-SEC-023', async ({ run }) => {
        const { adapter: untyped, repository } = untypedAdapter();
        const row = { id: '1', name: 'Alice', age: 1 };
        repository.findOne.mockResolvedValue(row);
        repository.findAndCount.mockResolvedValue([[row], 1]);
        repository.create.mockResolvedValue(row);
        repository.createMany.mockResolvedValue([row]);
        repository.update.mockResolvedValue(row);
        repository.replace.mockResolvedValue(row);
        repository.delete.mockResolvedValue(row);
        repository.softDelete.mockResolvedValue(row);
        repository.restore.mockResolvedValue(row);
        // Returning the row makes softDelete and restore read once more.
        const ctx = mockCrudContext({
          params: { id: '1' },
          options: { route: { returnDeleted: true, returnRestored: true } },
        });

        await run(untyped, ctx);

        const calls = [
          ...repository.findOne.mock.calls,
          ...repository.findAndCount.mock.calls,
          ...repository.create.mock.calls,
          ...repository.createMany.mock.calls,
          ...repository.update.mock.calls,
          ...repository.replace.mock.calls,
          ...repository.delete.mock.calls,
          ...repository.softDelete.mock.calls,
          ...repository.restore.mock.calls,
        ];
        expect(calls.length).toBeGreaterThan(0);
        for (const args of calls) {
          expect(args.at(-1)).toHaveProperty('ctx');
          expect(Reflect.get(Object(args.at(-1)), 'ctx')).toBe(ctx);
        }
      }),
    );
  });

  describe('checkFilterIsArray', () => {
    it('should return true for non-empty array value', () => {
      const cond = {
        field: 'id' as keyof TestEntity,
        operator: WhereOperator.IN,
        value: ['a', 'b'],
      };
      expect(adapter.checkFilterIsArray(cond)).toEqual(true);
    });

    it('should throw BadRequestException for empty array', () => {
      const cond = {
        field: 'id' as keyof TestEntity,
        operator: WhereOperator.IN,
        value: [],
      };
      expect(() => adapter.checkFilterIsArray(cond)).toThrow(
        BadRequestException,
      );
    });
  });

  describe('prepareEntityBeforeSave', () => {
    it('should return undefined for non-object input', () => {
      const ctx = mockCrudContext();
      expect(
        // @ts-expect-error a body that is not an object, as a client may send
        adapter.prepareEntityBeforeSave(null, ctx),
      ).toBeUndefined();
    });

    it('should return an empty payload for an empty object (#466)', () => {
      const ctx = mockCrudContext();
      expect(adapter.prepareEntityBeforeSave({}, ctx)).toEqual({});
    });

    it('should return the dto field values', () => {
      const dto = { id: '1', name: 'Test' } as TestEntity;
      const ctx = mockCrudContext();
      const result = adapter.prepareEntityBeforeSave(dto, ctx);
      expect(result).toBeDefined();
      expect(result?.id).toEqual('1');
      expect(result?.name).toEqual('Test');
    });

    it(
      'should apply matching route params over the dto',
      covers('CRUD-SEC-016', () => {
        const dto = { id: '1', name: 'Test' } as TestEntity;
        const context = mockCrudContext({ params: { id: 'overridden' } });
        const result = adapter.prepareEntityBeforeSave(dto, context);
        expect(result).toBeDefined();
        expect(result?.id).toEqual('overridden');
      }),
    );

    it('should apply route params not present in dto (matches update/replace)', () => {
      const dto = { name: 'Test' } as TestEntity;
      const context = mockCrudContext({
        params: { id: 'from-route' },
      });
      const result = adapter.prepareEntityBeforeSave(dto, context);
      expect(result).toBeDefined();
      expect(result?.id).toEqual('from-route');
      expect(result?.name).toEqual('Test');
    });
  });

  describe('buildWhere', () => {
    it('should return undefined when no conditions exist', () => {
      const ctx = mockCrudContext();
      expect(adapter.exposedBuildWhere(ctx)).toBeUndefined();
    });

    it(
      'should convert single param to eq condition',
      covers('CRUD-SEC-016', () => {
        const ctx = mockCrudContext({ params: { id: '5' } });
        expect(adapter.exposedBuildWhere(ctx)).toEqual(Where.eq('id', '5'));
      }),
    );

    it('should combine multiple params with and', () => {
      const ctx = mockCrudContext({ params: { id: '1', name: 'test' } });
      expect(adapter.exposedBuildWhere(ctx)).toEqual(
        Where.and(Where.eq('id', '1'), Where.eq('name', 'test')),
      );
    });

    it('should combine params and query.filter with and', () => {
      const ctx = mockCrudContext({
        params: { id: '5' },
        query: mockCrudParsedQuery({
          filter: [{ field: 'name', operator: WhereOperator.EQ, value: 'foo' }],
        }),
      });
      expect(adapter.exposedBuildWhere(ctx)).toEqual(
        Where.and(Where.eq('id', '5'), Where.eq('name', 'foo')),
      );
    });

    describe('options.query.filter', () => {
      it('should convert WhereCondition[] to where conditions', () => {
        const ctx = mockCrudContext<TestEntity>({
          options: {
            query: {
              filter: [
                { field: 'name', operator: WhereOperator.EQ, value: 'admin' },
              ],
            },
          },
        });
        expect(adapter.exposedBuildWhere(ctx)).toEqual(
          Where.eq('name', 'admin'),
        );
      });

      it('should treat non-array truthy filter as SCondition', () => {
        const ctx = mockCrudContext({
          options: {
            query: {
              filter: { name: { $eq: 'admin' } },
            },
          },
        });
        expect(adapter.exposedBuildWhere(ctx)).toEqual(
          Where.eq('name', 'admin'),
        );
      });

      it(
        'should keep each branch of a search-form default filter whole, ANDed with the caller’s search',
        covers('CRUD-SEC-028', () => {
          const ctx = mockCrudContext({
            query: mockCrudParsedQuery({ search: { age: 3 } }),
            options: {
              query: {
                filter: {
                  $or: [{ name: 'admin', status: 'active' }, { name: 'owner' }],
                },
              },
            },
          });
          expect(adapter.exposedBuildWhere(ctx)).toEqual(
            Where.and(
              Where.or(
                Where.and(
                  Where.eq('name', 'admin'),
                  Where.eq('status', 'active'),
                ),
                Where.eq('name', 'owner'),
              ),
              Where.eq('age', 3),
            ),
          );
        }),
      );

      it(
        'should refuse a malformed search-form default filter',
        covers('CRUD-SEC-028', () => {
          const ctx = mockCrudContext({
            options: {
              query: {
                filter: { $and: [{ name: 'admin' }], status: 'active' },
              },
            },
          });
          expect(() => adapter.exposedBuildWhere(ctx)).toThrow(
            'Invalid search: $and cannot have other keys beside it',
          );
        }),
      );

      it('should ignore empty WhereCondition[] options filter', () => {
        const ctx = mockCrudContext({
          options: { query: { filter: [] } },
        });
        expect(adapter.exposedBuildWhere(ctx)).toBeUndefined();
      });
    });

    describe('query.search', () => {
      it('should convert query.search SCondition to where', () => {
        const ctx = mockCrudContext({
          query: mockCrudParsedQuery({
            search: { name: { $contains: 'foo' } },
          }),
        });
        expect(adapter.exposedBuildWhere(ctx)).toEqual(
          Where.contains('name', 'foo'),
        );
      });

      it('should use query.search even when filters are present', () => {
        const ctx = mockCrudContext<TestEntity>({
          query: mockCrudParsedQuery<TestEntity>({
            search: { name: { $contains: 'foo' } },
            filter: [{ field: 'id', operator: WhereOperator.EQ, value: 1 }],
          }),
        });
        // search takes precedence, filter is ignored
        expect(adapter.exposedBuildWhere(ctx)).toEqual(
          Where.contains('name', 'foo'),
        );
      });
    });

    describe('query.filter', () => {
      it('should convert single filter to where', () => {
        const ctx = mockCrudContext({
          query: mockCrudParsedQuery({
            filter: [
              { field: 'name', operator: WhereOperator.EQ, value: 'foo' },
            ],
          }),
        });
        expect(adapter.exposedBuildWhere(ctx)).toEqual(Where.eq('name', 'foo'));
      });

      it('should convert multiple filters to and where', () => {
        const ctx = mockCrudContext({
          query: mockCrudParsedQuery({
            filter: [
              { field: 'name', operator: WhereOperator.EQ, value: 'foo' },
              { field: 'id', operator: WhereOperator.GT, value: 5 },
            ],
          }),
        });
        expect(adapter.exposedBuildWhere(ctx)).toEqual(
          Where.and(Where.eq('name', 'foo'), Where.gt('id', 5)),
        );
      });
    });

    describe('query.or', () => {
      it('should convert single or to where', () => {
        const ctx = mockCrudContext({
          query: mockCrudParsedQuery({
            or: [{ field: 'name', operator: WhereOperator.EQ, value: 'bar' }],
          }),
        });
        expect(adapter.exposedBuildWhere(ctx)).toEqual(Where.eq('name', 'bar'));
      });
    });

    describe('filter + or combined', () => {
      it('should create or with single filter and single or', () => {
        const ctx = mockCrudContext({
          query: mockCrudParsedQuery({
            filter: [
              { field: 'name', operator: WhereOperator.EQ, value: 'foo' },
            ],
            or: [{ field: 'name', operator: WhereOperator.EQ, value: 'bar' }],
          }),
        });
        expect(adapter.exposedBuildWhere(ctx)).toEqual(
          Where.or(Where.eq('name', 'foo'), Where.eq('name', 'bar')),
        );
      });

      it('should create or with and groups for multiple filters and ors', () => {
        const ctx = mockCrudContext({
          query: mockCrudParsedQuery({
            filter: [
              { field: 'name', operator: WhereOperator.EQ, value: 'foo' },
              { field: 'id', operator: WhereOperator.GT, value: 1 },
            ],
            or: [
              { field: 'name', operator: WhereOperator.EQ, value: 'bar' },
              { field: 'id', operator: WhereOperator.LT, value: 10 },
            ],
          }),
        });
        expect(adapter.exposedBuildWhere(ctx)).toEqual(
          Where.or(
            Where.and(Where.eq('name', 'foo'), Where.gt('id', 1)),
            Where.and(Where.eq('name', 'bar'), Where.lt('id', 10)),
          ),
        );
      });
    });
  });

  describe('validateWhereFields', () => {
    it('should not throw for undefined clause', () => {
      expect(() =>
        adapter.exposedValidateWhereFields('TestEntity', undefined),
      ).not.toThrow();
    });

    it('should not throw for valid root entity field', () => {
      expect(() =>
        adapter.exposedValidateWhereFields(
          'TestEntity',
          Where.eq('name', 'foo'),
        ),
      ).not.toThrow();
    });

    it(
      'should throw for invalid root entity field',
      covers('CRUD-SEC-004', () => {
        expect(() =>
          adapter.exposedValidateWhereFields(
            'TestEntity',
            Where.eq('unknown', 'foo'),
          ),
        ).toThrow(BadRequestException);
      }),
    );

    it(
      'should skip validation for relation-tagged condition',
      covers('CRUD-SEC-004', () => {
        const condition = Where.rel('posts', Where.eq('title', 'hello'));
        expect(() =>
          adapter.exposedValidateWhereFields('TestEntity', condition),
        ).not.toThrow();
      }),
    );

    it(
      'should validate compound clause recursively',
      covers('CRUD-SEC-004', () => {
        const clause = Where.and(
          Where.eq('name', 'foo'),
          Where.eq('invalid', 'bar'),
        );
        expect(() =>
          adapter.exposedValidateWhereFields('TestEntity', clause),
        ).toThrow(BadRequestException);
      }),
    );

    it('should pass compound clause mixing relation and valid root conditions', () => {
      const clause = Where.and(
        Where.eq('name', 'foo'),
        Where.rel('posts', Where.eq('title', 'hello')),
      );
      expect(() =>
        adapter.exposedValidateWhereFields('TestEntity', clause),
      ).not.toThrow();
    });

    it('should throw for invalid field inside compound with relation conditions', () => {
      const clause = Where.and(
        Where.eq('unknown', 'foo'),
        Where.rel('posts', Where.eq('title', 'hello')),
      );
      expect(() =>
        adapter.exposedValidateWhereFields('TestEntity', clause),
      ).toThrow(BadRequestException);
    });

    it('should not throw for a never clause — it has no field to validate', () => {
      expect(() =>
        adapter.exposedValidateWhereFields('TestEntity', Where.never()),
      ).not.toThrow();
    });

    it('should not throw for a never clause nested inside a compound', () => {
      const clause = Where.and(Where.eq('name', 'foo'), Where.never());
      expect(() =>
        adapter.exposedValidateWhereFields('TestEntity', clause),
      ).not.toThrow();
    });
  });
});
