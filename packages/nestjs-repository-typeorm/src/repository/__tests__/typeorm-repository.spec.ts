import {
  DataSource,
  type DeepPartial,
  QueryFailedError,
  type Repository,
} from 'typeorm';

import { type PlainLiteralObject } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  getDynamicRepositoryToken,
  type RepositoryInterface,
  RepositoryModule,
} from '@concepta/nestjs-repository';

import { ormConfig } from '../../__fixtures__/repository/config/ormconfig.fixture.js';
import { TestEntityFixture } from '../../__fixtures__/repository/entity/test.entity.fixture.js';
import { TypeOrmQueryCacheException } from '../../exceptions/typeorm-query-cache.exception.js';
import { TypeOrmUnsupportedDatabaseException } from '../../exceptions/typeorm-unsupported-database.exception.js';
import { TypeOrmPostgresRepository } from '../../postgres/typeorm-postgres-repository.js';
import { TypeOrmSqliteRepository } from '../../sqlite/typeorm-sqlite-repository.js';
import { TypeOrmSqliteRepositoryModule } from '../../sqlite/typeorm-sqlite-repository.module.js';
import { type TypeOrmProviderOptionsInterface } from '../typeorm-provider-options.interface.js';
import { TypeOrmRepository } from '../typeorm-repository.js';

const FACTORY_TOKEN = 'test-factory';
const STANDARD_TOKEN = 'test-standard';

interface CustomRepositoryMethods {
  customMethod(): string;
}

type CustomRepository = Repository<TestEntityFixture> & CustomRepositoryMethods;

const createCustomRepository = (dataSource: DataSource): CustomRepository => {
  return dataSource
    .getRepository(TestEntityFixture)
    .extend<CustomRepositoryMethods>({
      customMethod(): string {
        return 'custom';
      },
    });
};

/**
 * One registration per test module: the standard and factory repositories
 * read the same rows, which `RepositoryModule.forRoot()` refuses to register
 * twice.
 */
const compileRegistration = (
  entity: TypeOrmProviderOptionsInterface,
): Promise<TestingModule> =>
  Test.createTestingModule({
    imports: [
      TypeOrmModule.forRoot(ormConfig),
      RepositoryModule.forRoot({
        adapters: [
          { adapter: TypeOrmSqliteRepositoryModule, entities: [entity] },
        ],
      }),
    ],
  }).compile();

const FACTORY_REGISTRATION: TypeOrmProviderOptionsInterface = {
  key: FACTORY_TOKEN,
  entity: TestEntityFixture,
  factory: createCustomRepository,
};

describe(TypeOrmRepository, () => {
  describe('provider registration', () => {
    let moduleFixture: TestingModule;

    beforeEach(async () => {
      moduleFixture = await compileRegistration({
        key: STANDARD_TOKEN,
        entity: TestEntityFixture,
      });
    });

    afterEach(async () => {
      await moduleFixture.close();
    });

    it('should register standard repository with correct public token', () => {
      const expectedToken = getDynamicRepositoryToken(STANDARD_TOKEN);
      const repository =
        moduleFixture.get<RepositoryInterface<TestEntityFixture>>(
          expectedToken,
        );

      expect(repository.metadata.name).toBe('TestEntityFixture');
    });

    it('should have correct entity name on standard repository', () => {
      const repository = moduleFixture.get<
        RepositoryInterface<TestEntityFixture>
      >(getDynamicRepositoryToken(STANDARD_TOKEN));

      expect(repository.metadata.name).toBe('TestEntityFixture');
    });

    it('should throw when retrieving unregistered token', () => {
      expect(() => {
        moduleFixture.get(getDynamicRepositoryToken('not-registered'));
      }).toThrow();
    });

    it('should provide access to TypeORM repository via public token', () => {
      const repository = moduleFixture.get<
        TypeOrmRepository<TestEntityFixture>
      >(getDynamicRepositoryToken(STANDARD_TOKEN));

      expect(repository).toBeInstanceOf(TypeOrmRepository);
      expect(repository.metadata.type).toBe(TestEntityFixture);
    });
  });

  describe('factory pattern', () => {
    let moduleFixture: TestingModule;
    let customRepository: TypeOrmRepository<TestEntityFixture>;

    beforeEach(async () => {
      moduleFixture = await compileRegistration(FACTORY_REGISTRATION);

      // Get the TypeOrmRepository via public token
      customRepository = moduleFixture.get<
        TypeOrmRepository<TestEntityFixture>
      >(getDynamicRepositoryToken(FACTORY_TOKEN));
    });

    afterEach(async () => {
      await moduleFixture.close();
    });

    it('should create repository with custom factory', () => {
      expect(customRepository).toBeInstanceOf(TypeOrmRepository);
      expect(customRepository.metadata.name).toBe('TestEntityFixture');
    });

    it('should have custom method available on underlying repo', () => {
      const repo = customRepository['repo'] as CustomRepository;
      expect(repo.customMethod).toBeInstanceOf(Function);
      expect(repo.customMethod()).toBe('custom');
    });
  });

  describe('built on a TypeORM repository', () => {
    let dataSource: DataSource;
    let sqliteRepo: Repository<TestEntityFixture>;

    beforeAll(async () => {
      dataSource = await new DataSource(ormConfig).initialize();
      sqliteRepo = dataSource.getRepository(TestEntityFixture);
    });

    afterAll(async () => {
      await dataSource.destroy();
    });

    /** The SQLite repository, with `values` in place of its own properties. */
    function sqliteRepoWith(
      values: PlainLiteralObject,
    ): Repository<TestEntityFixture> {
      const properties: PropertyDescriptorMap = {
        metadata: { value: sqliteRepo.metadata },
      };
      for (const [key, value] of Object.entries(values)) {
        properties[key] = { value };
      }
      const repo: Repository<TestEntityFixture> = Object.create(
        sqliteRepo,
        properties,
      );
      return repo;
    }

    it('escapes `%`, `_` and `!` in a text match, and leaves `[` alone', () => {
      class EscapingRepository extends TypeOrmSqliteRepository<TestEntityFixture> {
        escape(value: string) {
          return this.escapeLike(value);
        }
      }
      const repository = new EscapingRepository(sqliteRepo, {
        entityKey: 'test',
      });

      // Oracle refuses the escape character before anything else.
      expect(repository.escape('[a]%_!')).toBe('[a]!%!_!!');
    });

    describe('database errors', () => {
      class ReportingRepository extends TypeOrmSqliteRepository<TestEntityFixture> {
        report(error: unknown) {
          return this.describeDatabaseError(error);
        }
      }

      const failed = (driverError: Error) =>
        new QueryFailedError('INSERT', [], driverError);

      it.each([
        [
          'the client code',
          Object.assign(new Error('duplicate'), { code: '23505', errno: 7 }),
          { database: 'sqlite', code: '23505', message: 'duplicate' },
        ],
        [
          'the errno without a code',
          Object.assign(new Error('missing row'), { errno: 1452 }),
          { database: 'sqlite', code: 1452, message: 'missing row' },
        ],
        [
          'no code when the client gives none',
          new Error('lost connection'),
          {
            database: 'sqlite',
            code: undefined,
            message: 'lost connection',
          },
        ],
      ])('reports %s', (_, driverError, expected) => {
        const repository = new ReportingRepository(sqliteRepo, {
          entityKey: 'test',
        });
        expect(repository.report(failed(driverError))).toEqual(expected);
      });

      it('reports nothing for an error the database did not raise', () => {
        const repository = new ReportingRepository(sqliteRepo, {
          entityKey: 'test',
        });
        expect(repository.report(new Error('bug'))).toBeUndefined();
      });
    });

    // Faults the database never produces for a well-formed entity, forced
    // through a stubbed repository or a subclass. Each refusal's message
    // names the entity key, never the class; its context holds both.
    describe('refusals naming the entity', () => {
      class ProbeRepository extends TypeOrmSqliteRepository<TestEntityFixture> {
        alwaysFalse() {
          return this.neverWhere();
        }
        upsertRow(row: DeepPartial<TestEntityFixture>) {
          return this.doUpsert(row);
        }
        updateRow(
          row: TestEntityFixture,
          data: DeepPartial<TestEntityFixture>,
        ) {
          return this.doUpdate(row, data);
        }
      }

      class KeylessRepository extends ProbeRepository {
        protected getPrimaryColumn() {
          return undefined;
        }
      }

      const refusal = (message: string) =>
        expect.objectContaining({
          message,
          context: expect.objectContaining({
            entityKey: 'test',
            entityName: 'TestEntityFixture',
          }),
        });

      const row = (): TestEntityFixture =>
        Object.assign(new TestEntityFixture(), {
          id: 'row-1',
          firstName: 'Ada',
          lastName: null,
        });

      it('refuses an always-false where for an entity with no columns', () => {
        const repo = sqliteRepoWith({
          metadata: Object.create(sqliteRepo.metadata, {
            columns: { value: [] },
          }),
        });
        const probe = new KeylessRepository(repo, { entityKey: 'test' });

        expect(() => probe.alwaysFalse()).toThrow(
          refusal(
            'Cannot render an always-false where clause for "test": entity has no columns',
          ),
        );
      });

      it('refuses an upsert that leaves the primary key unset', async () => {
        const probe = new ProbeRepository(
          sqliteRepoWith({ save: vi.fn().mockResolvedValue({}) }),
          { entityKey: 'test' },
        );

        await expect(probe.upsertRow(row())).rejects.toEqual(
          refusal('Upsert of "test" left primary key column "id" unset'),
        );
      });

      it('refuses an upsert whose row is gone on the re-read', async () => {
        const probe = new ProbeRepository(
          sqliteRepoWith({
            save: vi.fn().mockResolvedValue(row()),
            findOne: vi.fn().mockResolvedValue(null),
          }),
          { entityKey: 'test' },
        );

        await expect(probe.upsertRow(row())).rejects.toEqual(
          refusal('Entity "test" not found after upsert'),
        );
      });

      it('refuses an update whose row is gone on the re-read', async () => {
        const probe = new ProbeRepository(
          sqliteRepoWith({
            save: vi.fn().mockResolvedValue(row()),
            findOne: vi
              .fn()
              .mockResolvedValueOnce(row())
              .mockResolvedValueOnce(null),
          }),
          { entityKey: 'test' },
        );

        await expect(
          probe.updateRow(row(), { firstName: 'Grace' }),
        ).rejects.toEqual(
          expect.objectContaining({
            message: 'Cannot update test: the record no longer exists',
            context: expect.objectContaining({
              entityKey: 'test',
              entityName: 'TestEntityFixture',
              operation: 'update',
            }),
          }),
        );
      });

      it('refuses an update of an entity with no primary key column', async () => {
        const probe = new KeylessRepository(sqliteRepo, { entityKey: 'test' });

        await expect(
          probe.updateRow(row(), { firstName: 'Grace' }),
        ).rejects.toEqual(
          refusal('Cannot update "test": the entity has no primary key column'),
        );
      });
    });

    it('refuses an entity target that is not a class', () => {
      const repo = sqliteRepoWith({ target: 'TestEntityFixture' });

      expect(
        () => new TypeOrmSqliteRepository(repo, { entityKey: 'test' }),
      ).toThrow(
        expect.objectContaining({
          fault: 'usage',
          message:
            'Invalid entity for "TestEntityFixture": expected an entity class',
        }),
      );
    });

    it('names its rows by the database the driver resolved, not the options', () => {
      // A connection given as `url` leaves `options.database` unset; its
      // driver resolves the database from the URL.
      const repo = sqliteRepoWith({
        manager: {
          dataSource: {
            options: { type: 'postgres', url: 'postgres://db.example/shop' },
            driver: { database: 'shop' },
          },
        },
      });

      expect(
        new TypeOrmPostgresRepository(repo, { entityKey: 'test' }).metadata.urn,
      ).toBe(`urn:typeorm:shop:${sqliteRepo.metadata.tableName}`);
    });

    it('refuses a data source of another database', () => {
      const repo = sqliteRepoWith({
        manager: { dataSource: { options: { type: 'postgres' } } },
      });

      const build = () =>
        new TypeOrmSqliteRepository(repo, { entityKey: 'test' });

      expect(build).toThrow(TypeOrmUnsupportedDatabaseException);
      expect(build).toThrow(
        expect.objectContaining({
          fault: 'usage',
          message:
            'Entity TestEntityFixture uses a "postgres" data source, but its ' +
            'TypeORM adapter is for "better-sqlite3"',
        }),
      );
    });

    const withCache = (cache: unknown) =>
      sqliteRepoWith({
        manager: {
          dataSource: {
            options: { ...dataSource.options, cache },
            driver: dataSource.driver,
          },
        },
      });

    it('refuses a data source that caches every query', () => {
      const build = () =>
        new TypeOrmSqliteRepository(withCache({ alwaysEnabled: true }), {
          entityKey: 'test',
        });

      expect(build).toThrow(TypeOrmQueryCacheException);
      expect(build).toThrow(
        expect.objectContaining({
          fault: 'usage',
          message:
            'Entity TestEntityFixture uses a data source that caches every ' +
            'query: turn off cache.alwaysEnabled',
        }),
      );
    });

    it.each([[true], [{ duration: 1000 }], [{ alwaysEnabled: false }]])(
      'accepts a data source whose cache a query must ask for (%j)',
      (cache) => {
        expect(
          new TypeOrmSqliteRepository(withCache(cache), { entityKey: 'test' })
            .metadata.name,
        ).toBe('TestEntityFixture');
      },
    );
  });
});
