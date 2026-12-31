import { covers } from '@tsyche/assurance-ledger/covers';

import { type PlainLiteralObject } from '@nestjs/common';

import { RuntimeException } from '@bitwild/nestjs-core';

import { type EmployeeFixture } from '../../__fixtures__/relation/employee.fixture.js';
import { RecordingRepositoryFixture } from '../../__fixtures__/relation/recording-repository.fixture.js';
import { UnknownColumnException } from '../../exceptions/unknown-column.exception.js';
import {
  type RowScopeInterface,
  type RowScopeQueryParams,
  type RowScopeWriteParams,
} from '../../row-scope/interfaces/row-scope.interface.js';
import { type JoinClause } from '../interfaces/join-clause.interface.js';
import {
  type RepositoryCountOptions,
  type RepositoryFindOptions,
} from '../interfaces/repository-options.interface.js';
import { type RepositoryInterface } from '../interfaces/repository.interface.js';
import { type WhereClause } from '../interfaces/where-clause.interface.js';
import { attachRowScope, bindRepository } from '../repository-adapter.js';
import { SortOrder } from '../repository.types.js';
import { Where } from '../where.helpers.js';

/** Records the options each read hands the adapter. */
class ReadRecordingFixture extends RecordingRepositoryFixture {
  readonly reads: RepositoryFindOptions<EmployeeFixture>[] = [];

  protected override async doFind(
    options: RepositoryFindOptions<EmployeeFixture> = {},
  ): Promise<EmployeeFixture[]> {
    this.reads.push(options);
    return [];
  }
  protected override async doFindOne(
    options: RepositoryFindOptions<EmployeeFixture> = {},
  ): Promise<EmployeeFixture | null> {
    this.reads.push(options);
    return null;
  }
  protected override async doCount(
    options: RepositoryCountOptions = {},
  ): Promise<number> {
    this.reads.push(options);
    return 0;
  }
  protected override async doFindAndCount(
    options: RepositoryFindOptions<EmployeeFixture> = {},
  ): Promise<[EmployeeFixture[], number]> {
    this.reads.push(options);
    return [[], 0];
  }
}

type Read = (
  repo: RepositoryInterface<EmployeeFixture>,
  options: RepositoryFindOptions<EmployeeFixture>,
) => Promise<unknown>;

const READS: [string, Read][] = [
  ['find', (repo, options) => repo.find(options)],
  ['findOne', (repo, options) => repo.findOne(options)],
  ['count', (repo, options) => repo.count(options)],
  ['findAndCount', (repo, options) => repo.findAndCount(options)],
];

/** The reads that return rows, and so take `select` and `order`. */
const ROW_READS = READS.filter(([name]) => name !== 'count');

const JOIN_DEPARTMENT: JoinClause[] = [{ relation: 'department' }];

async function refusal(read: Promise<unknown>): Promise<unknown> {
  return read.then(
    () => undefined,
    (caught: unknown) => caught,
  );
}

describe('what a read may name', () => {
  describe.each(ROW_READS)('%s', (_name, read) => {
    it(
      'passes own columns and joined relations to the adapter',
      covers(
        [
          'REPOSITORY-FEAT-008',
          'REPOSITORY-FEAT-009',
          'REPOSITORY-FEAT-010',
          'REPOSITORY-FEAT-031',
        ],
        async () => {
          const repo = new ReadRecordingFixture('employees');
          bindRepository(repo, {});
          const options: RepositoryFindOptions<EmployeeFixture> = {
            select: ['id', 'name'],
            join: JOIN_DEPARTMENT,
            where: Where.and(
              Where.eq('name', 'Ada'),
              Where.rel('department', Where.eq('title', 'R&D')),
            ),
            order: [
              { field: 'id', order: SortOrder.ASC },
              {
                field: 'title',
                order: SortOrder.DESC,
                relation: 'department',
              },
            ],
          };

          await read(repo, options);

          expect(repo.reads).toEqual([options]);
        },
      ),
    );
  });

  describe.each(READS)('%s', (_name, read) => {
    it.for<[string, RepositoryFindOptions<EmployeeFixture>, string[]]>([
      [
        'a filter on a relation',
        { where: Where.gt('reports', 0) },
        ['reports'],
      ],
      [
        'a filter on a relation nested in a compound',
        { where: Where.or(Where.eq('id', 'e1'), Where.eq('badge', 'b1')) },
        ['badge'],
      ],
      [
        'a filter on an unknown field',
        { where: Where.eq('salary', 1) },
        ['salary'],
      ],
      [
        'a sort on a relation',
        { order: [{ field: 'department', order: SortOrder.ASC }] },
        ['department'],
      ],
      ['a select of a relation', { select: ['id', 'reports'] }, ['reports']],
    ])(
      'refuses %s',
      covers('REPOSITORY-SEC-006', async ([_case, options, properties]) => {
        const repo = new ReadRecordingFixture('employees');
        bindRepository(repo, {});

        const error = await refusal(read(repo, options));

        expect(error).toBeInstanceOf(UnknownColumnException);
        if (error instanceof UnknownColumnException) {
          expect(error.httpStatus).toBe(400);
          expect(error.context).toEqual(
            expect.objectContaining({ entityName: 'Employee', properties }),
          );
        }
        expect(repo.reads).toEqual([]);
      }),
    );

    it.for<[string, RepositoryFindOptions<EmployeeFixture>, string]>([
      [
        'a join on an unknown relation',
        { join: [{ relation: 'manager' }] },
        'Unknown relation "manager" on entity "employees"',
      ],
      [
        'a filter on an unknown relation',
        { where: Where.rel('manager', Where.eq('id', 'e2')) },
        'Unknown relation "manager" on entity "employees"',
      ],
      [
        'a filter on a relation it does not join',
        { where: Where.rel('department', Where.eq('title', 'R&D')) },
        'Cannot filter or sort on relation "department" of employees ' +
          'without joining it. Add it to join.',
      ],
      [
        'a filter on an unjoined relation nested in a compound',
        {
          join: JOIN_DEPARTMENT,
          where: Where.and(
            Where.rel('department', Where.eq('title', 'R&D')),
            Where.or(Where.rel('reports', Where.eq('id', 'e2'))),
          ),
        },
        'Cannot filter or sort on relation "reports" of employees ' +
          'without joining it. Add it to join.',
      ],
      [
        'a sort on a relation it does not join',
        {
          order: [
            { field: 'title', order: SortOrder.ASC, relation: 'department' },
          ],
        },
        'Cannot filter or sort on relation "department" of employees ' +
          'without joining it. Add it to join.',
      ],
      [
        'a sort on a to-many relation',
        {
          join: [{ relation: 'reports' }],
          order: [{ field: 'name', order: SortOrder.ASC, relation: 'reports' }],
        },
        'Cannot sort employees by "reports.name": each row holds many ' +
          'reports, so there is no one value to sort it by. Sort by a ' +
          'to-one relation or an own column',
      ],
    ])(
      'refuses %s',
      covers('REPOSITORY-SEC-007', async ([_case, options, message]) => {
        const repo = new ReadRecordingFixture('employees');
        bindRepository(repo, {});

        const error = await refusal(read(repo, options));

        expect(error).toBeInstanceOf(RuntimeException);
        if (error instanceof RuntimeException) {
          expect(error.httpStatus).toBe(400);
          expect(error.message).toBe(message);
        }
        expect(repo.reads).toEqual([]);
      }),
    );
  });

  it(
    'checks what a row scope resolver returns',
    covers('REPOSITORY-SEC-006', async () => {
      const repo = new ReadRecordingFixture('employees');
      class FiltersOnRelation implements RowScopeInterface {
        scopeQuery<Options extends { where?: WhereClause }>(
          params: RowScopeQueryParams<Options, PlainLiteralObject>,
        ): Options {
          return { ...params.options, where: Where.gt('reports', 0) };
        }
        scopeWrite<Value extends PlainLiteralObject>(
          params: RowScopeWriteParams<Value>,
        ): Value {
          return params.value;
        }
      }
      bindRepository(repo, {
        rowScope: { access: 'scoped', resolver: FiltersOnRelation },
      });
      attachRowScope(repo, new FiltersOnRelation());

      await expect(repo.find()).rejects.toThrow(UnknownColumnException);
      expect(repo.reads).toEqual([]);
    }),
  );
});

describe('a read with withDeleted', () => {
  // Whether the joined relation's soft-deleted rows come back is the
  // adapter's translation, asserted by the conformance suite; here, that
  // the repository hands withDeleted on with the join.
  it.for(ROW_READS)(
    '%s hands the adapter withDeleted with the relations it joins',
    covers('REPOSITORY-FEAT-032', async ([_name, read]) => {
      const repo = new ReadRecordingFixture('employees');
      bindRepository(repo, {});

      await read(repo, { join: JOIN_DEPARTMENT, withDeleted: true });

      expect(repo.reads).toEqual([
        expect.objectContaining({ join: JOIN_DEPARTMENT, withDeleted: true }),
      ]);
    }),
  );
});

describe('what a count may take', () => {
  const MATCHING = {
    join: JOIN_DEPARTMENT,
    where: Where.rel('department', Where.eq('title', 'R&D')),
    withDeleted: true,
  };

  it(
    'hands the adapter only which rows match',
    covers(['REPOSITORY-INV-004', 'REPOSITORY-FEAT-032'], async () => {
      const repo = new ReadRecordingFixture('employees');
      bindRepository(repo, {});

      await repo.count({
        ...MATCHING,
        select: ['id'],
        order: [{ field: 'id', order: SortOrder.ASC }],
        skip: 40,
        take: 20,
      });

      expect(repo.reads).toEqual([MATCHING]);
    }),
  );

  it(
    'hands the adapter only which rows match when a row scope resolver pages',
    covers('REPOSITORY-INV-004', async () => {
      const repo = new ReadRecordingFixture('employees');
      class Pages implements RowScopeInterface {
        scopeQuery<Options extends { where?: WhereClause }>(
          params: RowScopeQueryParams<Options, PlainLiteralObject>,
        ): Options {
          return { ...params.options, take: 1 };
        }
        scopeWrite<Value extends PlainLiteralObject>(
          params: RowScopeWriteParams<Value>,
        ): Value {
          return params.value;
        }
      }
      bindRepository(repo, { rowScope: { access: 'scoped', resolver: Pages } });
      attachRowScope(repo, new Pages());

      await repo.count(MATCHING);

      expect(repo.reads).toEqual([MATCHING]);
    }),
  );
});

describe('the query a read hands the adapter', () => {
  // Each option the checked query may hold, on its own, as the caller gave
  // it: what the adapter then runs is its conformance run's.
  const OPTIONS: [string, RepositoryFindOptions<EmployeeFixture>][] = [
    ['select', { select: ['id', 'name'] }],
    ['where', { where: Where.eq('name', 'Ada') }],
    ['order', { order: [{ field: 'name', order: SortOrder.DESC }] }],
    ['join', { join: JOIN_DEPARTMENT }],
    ['skip', { skip: 10 }],
    ['take', { take: 5 }],
    ['withDeleted', { withDeleted: true }],
  ];

  describe.each(ROW_READS)('%s', (_name, read) => {
    it.for(OPTIONS)('hands on %s unchanged', ([, options], ctx) =>
      covers(
        ['REPOSITORY-SEC-078', 'REPOSITORY-OPT-005'],
        async (_ctx: unknown) => {
          const repo = new ReadRecordingFixture('employees');
          bindRepository(repo, {});

          await read(repo, options);

          expect(repo.reads).toEqual([options]);
        },
      )(ctx),
    );
  });

  // A count takes only which rows match.
  it.for(
    OPTIONS.filter(([name]) => ['where', 'join', 'withDeleted'].includes(name)),
  )('count hands on %s unchanged', ([, options], ctx) =>
    covers('REPOSITORY-SEC-078', async (_ctx: unknown) => {
      const repo = new ReadRecordingFixture('employees');
      bindRepository(repo, {});

      await repo.count(options);

      expect(repo.reads).toEqual([options]);
    })(ctx),
  );

  /** The options a read handed the adapter that hold a value. */
  const given = (reads: object[]) =>
    reads.map((handed) =>
      Object.entries(handed)
        .filter(([, value]) => value !== undefined)
        .map(([key]) => key),
    );

  // A call with no options: no select, join, take, skip, order or
  // withDeleted of the repository's own.
  it.for<[string, (repo: ReadRecordingFixture) => Promise<unknown>]>([
    ['find', (repo) => repo.find()],
    ['findOne', (repo) => repo.findOne({})],
    ['findAndCount', (repo) => repo.findAndCount()],
    ['count', (repo) => repo.count()],
  ])('%s with no options hands on nothing added', ([, call], ctx) =>
    covers('REPOSITORY-SEC-078', async (_ctx: unknown) => {
      const repo = new ReadRecordingFixture('employees');
      bindRepository(repo, {});

      await call(repo);

      expect(given(repo.reads)).toEqual([[]]);
    })(ctx),
  );
});
