import { covers } from '@tsyche/assurance-ledger/covers';
import {
  Column,
  DataSource,
  DeleteDateColumn,
  Entity,
  type EntityTarget,
  PrimaryColumn,
  PrimaryGeneratedColumn,
  VersionColumn,
} from 'typeorm';

import { buildColumns } from '../typeorm-options.schema.js';

const KIND = 'REPOSITORY-FEAT-039';

@Entity('column_kind_numbered')
class NumberedEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'integer' })
  count!: number;

  @Column({ type: 'real' })
  ratio!: number;

  @Column({ type: 'bigint' })
  large!: string;

  @Column({ type: 'decimal' })
  price!: string;

  @Column({ type: 'boolean' })
  active!: boolean;

  @Column({ type: 'datetime' })
  at!: Date;

  @Column({ type: 'simple-json' })
  data!: object;

  @VersionColumn()
  version!: number;

  @DeleteDateColumn()
  removedAt!: Date | null;
}

@Entity('column_kind_text')
class TextEntity {
  @PrimaryColumn({ type: 'varchar' })
  id!: string;

  @Column({ type: 'text' })
  body!: string;

  @Column()
  inferred!: string;
}

@Entity('column_kind_uuid')
class UuidEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;
}

@Entity('column_kind_big_key')
class BigKeyEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id!: string;
}

describe('TypeORM column kinds', () => {
  let dataSource: DataSource;

  beforeAll(async () => {
    dataSource = await new DataSource({
      type: 'better-sqlite3',
      database: ':memory:',
      entities: [NumberedEntity, TextEntity, UuidEntity, BigKeyEntity],
    }).initialize();
  });

  afterAll(async () => {
    await dataSource.destroy();
  });

  const kinds = (entity: EntityTarget<object>) =>
    Object.fromEntries(
      buildColumns(dataSource.getMetadata(entity).columns).map(
        ({ name, kind }) => [name, kind],
      ),
    );

  it(
    'reports numbers, and no kind for what is not a JavaScript number',
    covers(KIND, () => {
      expect(kinds(NumberedEntity)).toEqual({
        id: 'number',
        count: 'number',
        ratio: 'number',
        large: undefined,
        price: undefined,
        active: undefined,
        at: undefined,
        data: undefined,
        version: 'number',
        removedAt: undefined,
      });
    }),
  );

  it(
    'reports text, declared or inferred, as a string',
    covers(KIND, () => {
      expect(kinds(TextEntity)).toEqual({
        id: 'string',
        body: 'string',
        inferred: 'string',
      });
    }),
  );

  it(
    'reports a generated UUID key as a UUID',
    covers(KIND, () => {
      expect(kinds(UuidEntity)).toEqual({ id: 'uuid' });
    }),
  );

  it(
    'reports no kind for a generated 64-bit key',
    covers(KIND, () => {
      expect(kinds(BigKeyEntity)).toEqual({ id: undefined });
    }),
  );

  it.for([
    ['int', 'number'],
    ['smallint', 'number'],
    ['tinyint', 'number'],
    ['mediumint', 'number'],
    ['int2', 'number'],
    ['int4', 'number'],
    ['float', 'number'],
    ['double precision', 'number'],
    ['number', 'number'],
    ['int8', undefined],
    ['numeric', undefined],
    ['uuid', 'uuid'],
    ['uniqueidentifier', 'uuid'],
    ['character varying', 'string'],
    ['nvarchar', 'string'],
    ['nchar', 'string'],
    ['varchar2', 'string'],
    ['nvarchar2', 'string'],
    ['citext', 'string'],
    ['longtext', 'string'],
    ['ntext', 'string'],
    ['timestamp with time zone', undefined],
    ['json', undefined],
  ] as const)('reports a declared %s column as %s', ([type, kind], ctx) =>
    covers(KIND, async (_ctx: unknown) => {
      const [column] = buildColumns([
        {
          propertyName: 'value',
          isPrimary: false,
          isDeleteDate: false,
          isVersion: false,
          type,
        },
      ]);

      expect(column?.kind).toEqual(kind);
    })(ctx),
  );

  it(
    'reports a UUID generation strategy as a UUID whatever the type',
    covers(KIND, () => {
      const [column] = buildColumns([
        {
          propertyName: 'id',
          isPrimary: true,
          isDeleteDate: false,
          isVersion: false,
          type: 'varchar',
          generationStrategy: 'uuid',
        },
      ]);

      expect(column?.kind).toEqual('uuid');
    }),
  );
});
