import { covers } from '@tsyche/assurance-ledger/covers';

import { HttpStatus, type PlainLiteralObject } from '@nestjs/common';

import { type DeepPartial } from '@bitwild/nestjs-core';

import { columnFixture } from '../../__fixtures__/column-metadata.fixture.js';
import { sentBody } from '../../__fixtures__/message-sending-filter.fixture.js';
import {
  EMPLOYEE_COLUMNS,
  EMPLOYEE_METADATA,
  type EmployeeFixture,
} from '../../__fixtures__/relation/employee.fixture.js';
import { RecordingRepositoryFixture } from '../../__fixtures__/relation/recording-repository.fixture.js';
import { RepositoryBootException } from '../../exceptions/repository-boot.exception.js';
import { RepositoryQueryException } from '../../exceptions/repository-query.exception.js';
import { UnknownColumnException } from '../../exceptions/unknown-column.exception.js';
import {
  type RowScopeInterface,
  type RowScopeQueryParams,
  type RowScopeWriteParams,
} from '../../row-scope/interfaces/row-scope.interface.js';
import { type JoinClause } from '../interfaces/join-clause.interface.js';
import { type RepositoryMetadataInterface } from '../interfaces/repository-metadata.interface.js';
import { type RepositoryFindOptions } from '../interfaces/repository-options.interface.js';
import { type WhereClause } from '../interfaces/where-clause.interface.js';
import { attachRowScope, bindRepository } from '../repository-adapter.js';
import { SortOrder } from '../repository.types.js';
import { Where } from '../where.helpers.js';

/**
 * Answers every read with `rows`, and every write with `writeResult`, so a
 * test decides exactly what the adapter hands back.
 */
class ResultFixture extends RecordingRepositoryFixture {
  override readonly metadata: RepositoryMetadataInterface<EmployeeFixture> = {
    ...EMPLOYEE_METADATA,
    columns: [
      ...EMPLOYEE_COLUMNS,
      columnFixture('dateDeleted', { isRemoveDate: true }),
    ],
  };
  rows: EmployeeFixture[] = [];
  writeResult: EmployeeFixture | undefined;
  readonly reads: RepositoryFindOptions<EmployeeFixture>[] = [];

  protected override async doFind(
    options: RepositoryFindOptions<EmployeeFixture> = {},
  ): Promise<EmployeeFixture[]> {
    this.reads.push(options);
    return this.rows;
  }
  protected override async doFindOne(
    options: RepositoryFindOptions<EmployeeFixture> = {},
  ): Promise<EmployeeFixture | null> {
    this.reads.push(options);
    return this.rows[0] ?? null;
  }
  protected override async doFindAndCount(
    options: RepositoryFindOptions<EmployeeFixture> = {},
  ): Promise<[EmployeeFixture[], number]> {
    this.reads.push(options);
    return [this.rows, this.rows.length];
  }
  protected override async doCreate(
    entity: DeepPartial<EmployeeFixture>,
  ): Promise<EmployeeFixture> {
    return this.writeResult ?? this.toRow(entity);
  }
  protected override async doUpdate(
    entity: EmployeeFixture,
  ): Promise<EmployeeFixture> {
    return this.writeResult ?? entity;
  }
  protected override async doDelete(
    entity: EmployeeFixture,
  ): Promise<EmployeeFixture> {
    return this.writeResult ?? entity;
  }
  protected override async doCreateMany(
    entities: DeepPartial<EmployeeFixture>[],
  ): Promise<EmployeeFixture[]> {
    return entities.map((entity) => this.writeResult ?? this.toRow(entity));
  }
  protected override async doUpsert(
    entity: DeepPartial<EmployeeFixture>,
  ): Promise<EmployeeFixture> {
    return this.writeResult ?? this.toRow(entity);
  }
  protected override async doReplace(
    entity: EmployeeFixture,
  ): Promise<EmployeeFixture> {
    return this.writeResult ?? entity;
  }
  protected override async doDeleteMany(
    entities: EmployeeFixture[],
  ): Promise<EmployeeFixture[]> {
    return entities.map((entity) => this.writeResult ?? entity);
  }
  protected override async doSoftDelete(
    entity: EmployeeFixture,
  ): Promise<EmployeeFixture> {
    return this.writeResult ?? entity;
  }
  protected override async doRestore(
    entity: EmployeeFixture,
  ): Promise<EmployeeFixture> {
    return this.writeResult ?? entity;
  }
}

const JOIN_DEPARTMENT: JoinClause[] = [{ relation: 'department' }];

/** A read, answering with the rows it returned. */
type Read = (
  repo: ResultFixture,
  join?: JoinClause[],
  select?: (keyof EmployeeFixture)[],
) => Promise<(EmployeeFixture | null)[]>;

const READS: [string, Read][] = [
  ['find', (repo, join, select) => repo.find({ join, select })],
  [
    'findOne',
    async (repo, join, select) => [await repo.findOne({ join, select })],
  ],
  [
    'findAndCount',
    async (repo, join, select) =>
      (await repo.findAndCount({ join, select }))[0],
  ],
];

/** Hands back the read without its select, so it would read every column. */
class DropsSelect implements RowScopeInterface {
  scopeQuery<Options extends { where?: WhereClause }>(
    params: RowScopeQueryParams<Options, PlainLiteralObject>,
  ): Options {
    return { ...params.options, select: undefined };
  }
  scopeWrite<Value extends PlainLiteralObject>(
    params: RowScopeWriteParams<Value>,
  ): Value {
    return params.value;
  }
}

/** Hands back the read selecting one more column than it was handed. */
class WidensSelect implements RowScopeInterface {
  scopeQuery<Options extends { where?: WhereClause }>(
    params: RowScopeQueryParams<Options, PlainLiteralObject>,
  ): Options {
    return { ...params.options, select: ['id', 'name', 'departmentId'] };
  }
  scopeWrite<Value extends PlainLiteralObject>(
    params: RowScopeWriteParams<Value>,
  ): Value {
    return params.value;
  }
}

async function refusal(call: Promise<unknown>): Promise<unknown> {
  return call.then(
    () => undefined,
    (caught: unknown) => caught,
  );
}

/**
 * The refusal a result carrying `property` gets: its message names no
 * property, which only its context holds.
 */
async function expectUnasked(
  call: Promise<unknown>,
  property: string,
): Promise<void> {
  const error = await refusal(call);
  expect(error).toBeInstanceOf(RepositoryQueryException);
  if (error instanceof RepositoryQueryException) {
    expect(error.fault).toBe('internal');
    expect(sentBody(error)).toEqual({
      statusCode: 500,
      message: "Result for 'employees' holds properties nothing asked for",
    });
    expect(error.context).toEqual({
      entityKey: 'employees',
      entityName: 'Employee',
      properties: [property],
    });
  }
}

describe('what a result may hold', () => {
  describe.each(READS)('%s', (_name, read) => {
    it('returns a row holding its own columns', async () => {
      const repo = new ResultFixture('employees');
      bindRepository(repo, {});
      repo.rows = [{ id: 'e1', name: 'Ada', departmentId: 'd1' }];

      await expect(read(repo)).resolves.toEqual(repo.rows);
    });

    it(
      'refuses a row holding a property that is not a column',
      covers('REPOSITORY-SEC-009', async () => {
        const repo = new ResultFixture('employees');
        bindRepository(repo, {});
        repo.rows = [{ id: 'e1', nickname: 'Ace' }];

        await expectUnasked(read(repo), 'nickname');
      }),
    );

    it(
      'sends no name of a hidden column the driver returned',
      covers('REPOSITORY-SEC-009', async () => {
        const repo = new ResultFixture('employees');
        bindRepository(repo, {});
        repo.rows = [{ id: 'e1', passwordHash: 'x' }];

        const error = await refusal(read(repo));

        expect(error).toBeInstanceOf(RepositoryQueryException);
        if (error instanceof RepositoryQueryException) {
          expect(sentBody(error).message).not.toContain('passwordHash');
          expect(error.context).toEqual({
            entityKey: 'employees',
            entityName: 'Employee',
            properties: ['passwordHash'],
          });
        }
      }),
    );

    it('returns a row holding the columns its read selects', async () => {
      const repo = new ResultFixture('employees');
      bindRepository(repo, {});
      repo.rows = [{ id: 'e1', name: 'Ada' }];

      await expect(read(repo, undefined, ['id', 'name'])).resolves.toEqual(
        repo.rows,
      );
    });

    it(
      'refuses a row holding an own column its read did not select',
      covers('REPOSITORY-SEC-009', async () => {
        const repo = new ResultFixture('employees');
        bindRepository(repo, {});
        // An adapter that ignored the select.
        repo.rows = [{ id: 'e1', name: 'Ada', departmentId: 'd1' }];

        await expectUnasked(
          read(repo, undefined, ['id', 'name']),
          'departmentId',
        );
      }),
    );

    it.for<[string, new () => RowScopeInterface, string]>([
      ['drops the select', DropsSelect, 'every column'],
      ['selects a column it was not handed', WidensSelect, 'departmentId'],
    ])(
      'refuses a row scope resolver that %s',
      covers('REPOSITORY-SEC-009', async ([_case, resolver, widened]) => {
        const repo = new ResultFixture('employees');
        bindRepository(repo, { rowScope: { access: 'scoped', resolver } });
        attachRowScope(repo, new resolver());

        const error = await refusal(read(repo, undefined, ['id', 'name']));

        expect(error).toBeInstanceOf(RepositoryQueryException);
        if (error instanceof RepositoryQueryException) {
          expect(error.fault).toBe('usage');
          expect(sentBody(error)).toEqual({
            statusCode: 500,
            message:
              'The row scope resolver of employees widened the columns a ' +
              `read selects: ${widened}`,
          });
          expect(error.context).toEqual({
            entityKey: 'employees',
            entityName: 'Employee',
          });
        }
        expect(repo.reads).toEqual([]);
      }),
    );

    it(
      'refuses a relation the read did not join',
      covers(
        ['REPOSITORY-SEC-009', 'REPOSITORY-FEAT-001', 'REPOSITORY-OPT-003'],
        async () => {
          const repo = new ResultFixture('employees');
          bindRepository(repo, {});
          repo.rows = [{ id: 'e1', department: { id: 'd1', title: 'R&D' } }];

          await expectUnasked(read(repo), 'department');
        },
      ),
    );

    it.for<[string, JoinClause[] | undefined, EmployeeFixture, string]>([
      [
        'a relation loaded eagerly',
        undefined,
        { id: 'e1', department: { id: 'd1', title: 'R&D' } },
        'department',
      ],
      [
        'a relation joined beside the one the read joins',
        JOIN_DEPARTMENT,
        {
          id: 'e1',
          department: { id: 'd1', title: 'R&D' },
          reports: [{ id: 'e2' }],
        },
        'reports',
      ],
      [
        'a count behind a field name',
        undefined,
        { id: 'e1', reportsCount: 2 },
        'reportsCount',
      ],
    ])(
      'refuses what an adapter adds on its own: %s',
      covers(
        ['REPOSITORY-FEAT-007', 'REPOSITORY-SEC-009'],
        async ([_case, join, row, property]) => {
          const repo = new ResultFixture('employees');
          bindRepository(repo, {});
          repo.rows = [row];

          await expectUnasked(read(repo, join), property);
        },
      ),
    );

    it('returns a joined relation holding its own columns', async () => {
      const repo = new ResultFixture('employees');
      bindRepository(repo, {});
      repo.rows = [{ id: 'e1', department: { id: 'd1', title: 'R&D' } }];

      await expect(read(repo, JOIN_DEPARTMENT)).resolves.toEqual(repo.rows);
    });

    it('returns a joined relation that matched nothing', async () => {
      const repo = new ResultFixture('employees');
      bindRepository(repo, {});
      repo.rows = [{ id: 'e1', department: null }];

      await expect(read(repo, JOIN_DEPARTMENT)).resolves.toEqual(repo.rows);
    });

    it.for<[string, EmployeeFixture]>([
      ['left off the row', { id: 'e1' }],
      ['set to undefined', { id: 'e1', department: undefined }],
    ])(
      'refuses a joined relation %s',
      covers('REPOSITORY-SEC-009', async ([_case, row]) => {
        const repo = new ResultFixture('employees');
        bindRepository(repo, {});
        repo.rows = [row];

        const error = await refusal(read(repo, JOIN_DEPARTMENT));

        expect(error).toBeInstanceOf(RepositoryQueryException);
        if (error instanceof RepositoryQueryException) {
          expect(error.fault).toBe('internal');
          expect(sentBody(error)).toEqual({
            statusCode: 500,
            message:
              'The driver returned employees rows without relations their ' +
              'read joins: department',
          });
          expect(error.context).toEqual({
            entityKey: 'employees',
            entityName: 'Employee',
          });
        }
      }),
    );

    it(
      'refuses a joined relation holding more than its own columns',
      covers('REPOSITORY-SEC-009', async () => {
        const repo = new ResultFixture('employees');
        bindRepository(repo, {});
        repo.rows = [
          { id: 'e1', department: { id: 'd1', title: 'R&D', budget: 9 } },
        ];

        await expectUnasked(read(repo, JOIN_DEPARTMENT), 'department.budget');
      }),
    );

    it(
      'refuses a joined to-many relation holding more than its own columns',
      covers('REPOSITORY-SEC-009', async () => {
        const repo = new ResultFixture('employees');
        bindRepository(repo, {});
        repo.rows = [{ id: 'e1', reports: [{ id: 'e2', salary: 1 }] }];

        await expectUnasked(
          read(repo, [{ relation: 'reports' }]),
          'reports.salary',
        );
      }),
    );

    it('ignores a property with no value', async () => {
      const repo = new ResultFixture('employees');
      bindRepository(repo, {});
      repo.rows = [{ id: 'e1', nickname: undefined }];

      await expect(read(repo)).resolves.toEqual(repo.rows);
    });
  });

  describe('a write result', () => {
    const employee: EmployeeFixture = {
      id: 'e1',
      name: 'Ada',
      dateDeleted: null,
    };

    it.for<[string, (repo: ResultFixture) => Promise<unknown>]>([
      ['create', (repo: ResultFixture) => repo.create({ id: 'e1' })],
      ['createMany', (repo: ResultFixture) => repo.createMany([{ id: 'e1' }])],
      [
        'update',
        (repo: ResultFixture) => repo.update(employee, { name: 'Bo' }),
      ],
      ['upsert', (repo: ResultFixture) => repo.upsert({ id: 'e1' })],
      [
        'replace',
        (repo: ResultFixture) => repo.replace(employee, { name: 'Bo' }),
      ],
      ['delete', (repo: ResultFixture) => repo.delete(employee)],
      ['deleteMany', (repo: ResultFixture) => repo.deleteMany([employee])],
      ['softDelete', (repo: ResultFixture) => repo.softDelete(employee)],
      [
        'restore',
        (repo: ResultFixture) =>
          repo.restore({ ...employee, dateDeleted: new Date() }),
      ],
    ])(
      'is refused on %s when it holds more than its columns',
      covers('REPOSITORY-SEC-009', async ([_n, write]) => {
        const repo = new ResultFixture('employees');
        bindRepository(repo, {});
        repo.writeResult = { id: 'e1', department: { id: 'd1' } };

        await expectUnasked(write(repo), 'department');
      }),
    );
  });

  describe('with allowEagerRelations', () => {
    function eagerRepository(): ResultFixture {
      const repo = new ResultFixture('employees');
      bindRepository(repo, { allowEagerRelations: true });
      return repo;
    }

    it(
      'returns a declared relation nobody joined, holding its own columns',
      covers('REPOSITORY-OVR-001', async () => {
        const repo = eagerRepository();
        repo.rows = [{ id: 'e1', department: { id: 'd1', title: 'R&D' } }];

        await expect(repo.find()).resolves.toEqual(repo.rows);
      }),
    );

    it(
      'refuses an unjoined relation holding more than its own columns',
      covers('REPOSITORY-OVR-001', async () => {
        const repo = eagerRepository();
        repo.rows = [
          { id: 'e1', department: { id: 'd1', title: 'R&D', budget: 9 } },
        ];

        await expectUnasked(repo.find(), 'department.budget');
      }),
    );

    it(
      'refuses an unjoined relation holding a value that is not a row',
      covers('REPOSITORY-OVR-001', async () => {
        const repo = eagerRepository();
        repo.rows = [{ id: 'e1', department: 'd1' }];

        await expectUnasked(repo.find(), 'department');
      }),
    );

    it(
      'refuses a relation loaded eagerly inside an unjoined relation',
      covers('REPOSITORY-OVR-001', async () => {
        // The nested relation was read by no repository, so nothing scoped or
        // checked it.
        const repo = eagerRepository();
        repo.rows = [
          { id: 'e1', reports: [{ id: 'e2', manager: { id: 'e1' } }] },
        ];

        await expectUnasked(repo.find(), 'reports.manager');
      }),
    );

    it(
      'still refuses a property that is not a relation',
      covers('REPOSITORY-OVR-001', async () => {
        const repo = eagerRepository();
        repo.rows = [{ id: 'e1', nickname: 'Ace' }];

        await expectUnasked(repo.find(), 'nickname');
      }),
    );

    it('still checks a relation the read joined', async () => {
      const repo = eagerRepository();
      repo.rows = [
        { id: 'e1', department: { id: 'd1', title: 'R&D', budget: 9 } },
      ];

      await expectUnasked(
        repo.find({ join: JOIN_DEPARTMENT }),
        'department.budget',
      );
    });

    it('binds once', () => {
      const repo = eagerRepository();

      expect(() => bindRepository(repo, { allowEagerRelations: true })).toThrow(
        RepositoryBootException,
      );
    });
  });
});

describe('what a read may name about a joined relation', () => {
  it(
    'refuses a filter on a field that is not a column of the relation',
    covers('REPOSITORY-SEC-006', async () => {
      const repo = new ResultFixture('employees');
      bindRepository(repo, {});

      const error = await refusal(
        repo.find({
          join: JOIN_DEPARTMENT,
          where: Where.rel('department', Where.gt('employees', 1)),
        }),
      );

      expect(error).toBeInstanceOf(UnknownColumnException);
      if (error instanceof UnknownColumnException) {
        expect(error.httpStatus).toBe(HttpStatus.BAD_REQUEST);
        expect(error.context.properties).toEqual(['employees']);
      }
      expect(repo.reads).toEqual([]);
    }),
  );

  it(
    'refuses a sort on a field that is not a column of the relation',
    covers('REPOSITORY-SEC-006', async () => {
      const repo = new ResultFixture('employees');
      bindRepository(repo, {});

      const error = await refusal(
        repo.find({
          join: JOIN_DEPARTMENT,
          order: [
            {
              field: 'employees',
              order: SortOrder.ASC,
              relation: 'department',
            },
          ],
        }),
      );

      expect(error).toBeInstanceOf(UnknownColumnException);
      expect(repo.reads).toEqual([]);
    }),
  );

  it(
    'refuses a sort direction that is neither ascending nor descending',
    covers('REPOSITORY-SEC-006', async () => {
      const repo = new ResultFixture('employees');
      bindRepository(repo, {});
      // Parsed from a request, so any string can arrive.
      const order = JSON.parse('[{ "field": "name", "order": "asc" }]');

      const error = await refusal(repo.find({ order }));

      expect(error).toEqual(
        expect.objectContaining({
          httpStatus: HttpStatus.BAD_REQUEST,
          fault: 'client',
        }),
      );
      expect(repo.reads).toEqual([]);
    }),
  );

  it(
    'refuses a filter too complex to translate, whatever the adapter',
    covers('REPOSITORY-SEC-008', async () => {
      const repo = new ResultFixture('employees');
      bindRepository(repo, {});
      const either = (field: string) =>
        Where.or(
          ...Array.from({ length: 8 }, (_, index) =>
            Where.eq(field, `${field}-${index}`),
          ),
        );

      const error = await refusal(
        repo.find({ where: Where.and(either('id'), either('name')) }),
      );

      expect(error).toEqual(
        expect.objectContaining({
          httpStatus: HttpStatus.BAD_REQUEST,
          fault: 'client',
        }),
      );
      expect(repo.reads).toEqual([]);
    }),
  );

  it(
    'refuses an OR of more branches than the limit, as an AND that expands to them',
    covers('REPOSITORY-SEC-008', async () => {
      const repo = new ResultFixture('employees');
      bindRepository(repo, {});
      const either = (count: number) =>
        Where.or(
          ...Array.from({ length: count }, (_, index) =>
            Where.eq('id', `id-${index}`),
          ),
        );

      await expect(repo.find({ where: either(50) })).resolves.toEqual([]);
      const error = await refusal(repo.find({ where: either(51) }));

      expect(error).toEqual(
        expect.objectContaining({
          httpStatus: HttpStatus.BAD_REQUEST,
          fault: 'client',
        }),
      );
      expect(repo.reads).toHaveLength(1);
    }),
  );
});
