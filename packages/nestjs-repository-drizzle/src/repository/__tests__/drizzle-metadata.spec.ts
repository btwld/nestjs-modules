import { covers } from '@tsyche/assurance-ledger/covers';
import {
  bigint as mysqlBigint,
  char as mysqlChar,
  datetime as mysqlDatetime,
  decimal as mysqlDecimal,
  int as mysqlInt,
  json as mysqlJson,
  mysqlTable,
  primaryKey as mysqlPrimaryKey,
  text as mysqlText,
  varchar,
  mysqlSchema,
} from 'drizzle-orm/mysql-core';
import {
  bigint,
  boolean,
  char,
  customType,
  integer,
  jsonb,
  numeric,
  pgSchema,
  pgTable,
  primaryKey,
  real,
  serial,
  text,
  timestamp,
  uuid,
  varchar as pgVarchar,
} from 'drizzle-orm/pg-core';
import {
  integer as sqliteInteger,
  numeric as sqliteNumeric,
  real as sqliteReal,
  sqliteTable,
  text as sqliteText,
} from 'drizzle-orm/sqlite-core';

import { buildColumns, buildUrn } from '../drizzle-metadata.js';

/** An integer column the entity holds as a `Date`. */
const convertedNumber = customType<{ data: Date; driverData: number }>({
  dataType: () => 'integer',
  toDriver: (value) => value.getTime(),
  fromDriver: (value) => new Date(value),
});

describe('drizzle metadata', () => {
  describe('buildUrn', () => {
    it.each([
      ['a Postgres table', pgTable('t', { id: text() }), 'urn:drizzle:c:t'],
      [
        'a Postgres table in a schema',
        pgSchema('billing').table('t', { id: text() }),
        'urn:drizzle:c:billing.t',
      ],
      [
        'a MySQL table',
        mysqlTable('t', { id: varchar({ length: 9 }) }),
        'urn:drizzle:c:t',
      ],
      [
        'a MySQL table in a database',
        mysqlSchema('shop').table('t', { id: varchar({ length: 9 }) }),
        'urn:drizzle:c:shop.t',
      ],
      [
        'a SQLite table',
        sqliteTable('t', { id: sqliteText() }),
        'urn:drizzle:c:t',
      ],
    ])('names %s by its schema only when it has one', (_, table, urn) => {
      expect(buildUrn(table, 'c')).toBe(urn);
    });
  });

  describe('buildColumns', () => {
    it('reports a primary key declared in a MySQL table config', () => {
      const table = mysqlTable(
        'pk_config',
        {
          id: varchar({ length: 64 }).notNull(),
          name: varchar({ length: 64 }).notNull(),
        },
        (t) => [mysqlPrimaryKey({ columns: [t.id] })],
      );

      expect(
        buildColumns(table, {}).map(({ name, isPrimary }) => ({
          name,
          isPrimary,
        })),
      ).toEqual([
        { name: 'id', isPrimary: true },
        { name: 'name', isPrimary: false },
      ]);
    });

    it('reports a primary key declared in the table config', () => {
      const table = pgTable(
        'pk_config',
        { id: text().notNull(), name: text().notNull() },
        (t) => [primaryKey({ columns: [t.id] })],
      );

      expect(buildColumns(table, {})).toEqual([
        {
          name: 'id',
          isPrimary: true,
          isRemoveDate: false,
          isVersion: false,
          kind: 'string',
        },
        {
          name: 'name',
          isPrimary: false,
          isRemoveDate: false,
          isVersion: false,
          kind: 'string',
        },
      ]);
    });

    it.for([
      [
        'Postgres',
        pgTable('kinds', {
          serial: serial(),
          integer: integer(),
          big53: bigint({ mode: 'number' }),
          big64: bigint({ mode: 'bigint' }),
          real: real(),
          numeric: numeric(),
          uuid: uuid(),
          text: text(),
          varchar: pgVarchar({ length: 9 }),
          char: char(),
          boolean: boolean(),
          timestamp: timestamp(),
          json: jsonb(),
          numbers: integer().array(),
          texts: text().array(),
          converted: convertedNumber(),
        }),
        {
          serial: 'number',
          integer: 'number',
          big53: 'number',
          real: 'number',
          uuid: 'uuid',
          text: 'string',
          varchar: 'string',
          char: 'string',
        },
      ],
      [
        'MySQL',
        mysqlTable('kinds', {
          int: mysqlInt(),
          big64: mysqlBigint({ mode: 'bigint' }),
          decimal: mysqlDecimal(),
          text: mysqlText(),
          varchar: varchar({ length: 9 }),
          char: mysqlChar(),
          datetime: mysqlDatetime(),
          json: mysqlJson(),
        }),
        { int: 'number', text: 'string', varchar: 'string', char: 'string' },
      ],
      [
        'SQLite',
        sqliteTable('kinds', {
          integer: sqliteInteger(),
          real: sqliteReal(),
          numeric: sqliteNumeric(),
          text: sqliteText(),
          json: sqliteText({ mode: 'json' }),
          timestamp: sqliteInteger({ mode: 'timestamp_ms' }),
          boolean: sqliteInteger({ mode: 'boolean' }),
        }),
        { integer: 'number', real: 'number', text: 'string' },
      ],
    ] as const)(
      'reports the kind of each %s column that has one',
      ([, table, kinds], ctx) =>
        covers('REPOSITORY-FEAT-039', async (_ctx: unknown) => {
          const reported = Object.fromEntries(
            buildColumns(table, {})
              .filter(({ kind }) => kind !== undefined)
              .map(({ name, kind }) => [name, kind]),
          );

          expect(reported).toEqual(kinds);
        })(ctx),
    );

    it('reports every column of a composite primary key declared in the table config', () => {
      const table = pgTable(
        'pk_composite',
        { a: text().notNull(), b: text().notNull() },
        (t) => [primaryKey({ columns: [t.a, t.b] })],
      );

      expect(
        buildColumns(table, {}).map(({ name, isPrimary }) => ({
          name,
          isPrimary,
        })),
      ).toEqual([
        { name: 'a', isPrimary: true },
        { name: 'b', isPrimary: true },
      ]);
    });
  });
});
