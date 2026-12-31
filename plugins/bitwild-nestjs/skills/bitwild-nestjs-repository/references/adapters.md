# Adapters: TypeORM and Drizzle

An adapter connects the repository to one ORM on one database. Services,
`ctx`, row scope, authority and transactions are the same on all of them. What
changes is the registration, the entity, and the differences below. The
adapter's own README,
`node_modules/@bitwild/nestjs-repository-<typeorm|drizzle>/README.md`, has a
section per database: read yours before the first migration.

## Choose

Keep the ORM and database the application already uses. For a new one, ask the
user, and say what Drizzle's adapter lacks:

| | TypeORM | Drizzle |
| --- | --- | --- |
| Databases | Postgres, MySQL, MariaDB, Oracle, SQL Server, SQLite | Postgres, MySQL, MariaDB, SQLite |
| Relations: `join`, `cascade` | Yes | **No.** Read and write related rows through their own repositories |
| Outbox and inbox | Postgres, MySQL, MariaDB | No |
| Base entities | Yes | No: declare the columns, and name the version and delete date in `forRoot` |
| ORM version | `typeorm` `^0.3.31` or `^1.1.0`, `@nestjs/typeorm` 12 | `drizzle-orm` `^0.45.0`, `@nestjs/drizzle` `^0.0.2` |

Import the adapter from its database's path, such as
`@bitwild/nestjs-repository-typeorm/postgres`:

| Path | Client | TypeORM module | Drizzle module |
| --- | --- | --- | --- |
| `/postgres` | `pg` | `TypeOrmPostgresRepositoryModule` | `DrizzlePostgresRepositoryModule` |
| `/mysql` | `mysql2` | `TypeOrmMysqlRepositoryModule` | `DrizzleMysqlRepositoryModule` |
| `/mariadb` | `mysql2` | `TypeOrmMariadbRepositoryModule` | `DrizzleMariadbRepositoryModule` |
| `/sqlite` | `better-sqlite3` | `TypeOrmSqliteRepositoryModule` | `DrizzleSqliteRepositoryModule` |
| `/oracle` | `oracledb` | `TypeOrmOracleRepositoryModule` | none |
| `/sqlserver` | `mssql` | `TypeOrmSqlServerRepositoryModule` | none |

MariaDB has its own adapter: don't use MySQL's for it. An adapter on another
database stops startup, except that Drizzle can't tell MySQL from MariaDB.

## TypeORM on Postgres

`tenant.row-scope.ts` is in [tenant-setup.md](tenant-setup.md). Without its
interceptor in `providers`, every call is a 403.

```ts
import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Column, Entity } from 'typeorm';

import { CoreModule } from '@bitwild/nestjs-core';
import { RepositoryModule } from '@bitwild/nestjs-repository';
import {
  CommonPostgresEntity,
  TypeOrmPostgresRepositoryModule,
} from '@bitwild/nestjs-repository-typeorm/postgres';

import {
  TenantRowScope,
  TenantRowScopeModule,
  TenantScopeOverlay,
} from './tenant.row-scope.js';

// Adds id, dateCreated, dateUpdated, dateDeleted and version.
@Entity('order')
export class OrderEntity extends CommonPostgresEntity {
  @Column({ type: 'varchar' })
  tenantId!: string;

  @Column({ type: 'varchar' })
  number!: string;
}

@Module({
  imports: [
    CoreModule.forRoot({}),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [OrderEntity],
    }),
    RepositoryModule.forRoot({
      imports: [TenantRowScopeModule],
      requireRowScopeDeclaration: true,
      adapters: [
        {
          adapter: TypeOrmPostgresRepositoryModule,
          entities: [
            {
              key: 'order',
              entity: OrderEntity,
              rowScope: { access: 'scoped', resolver: TenantRowScope },
            },
          ],
        },
      ],
    }),
  ],
  providers: [{ provide: APP_INTERCEPTOR, useClass: TenantScopeOverlay }],
})
export class AppModule {}
```

- **Base entities**, each named for its database:
  - `Common...Entity` for most;
  - `Audit...Entity` for a key of your own;
  - `AppendOnly...Entity` for rows that never change;
  - `Activity...Entity` for an activity log.
- **Create tables with migrations.** `synchronize: true` is for development.
- **Don't rely on TypeORM's own behaviour.** Its `cascade` never runs.
  Listeners, subscribers and lazy relations do run, but nothing checks what
  they read or write.
- **`@Column({ select: false })` doesn't hide a column from callers.** Deny it
  in the entity's authority.

## Drizzle on Postgres

The table holds the columns. The class is what rows come back as.

```ts
import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import { integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { CoreModule } from '@bitwild/nestjs-core';
import { RepositoryModule } from '@bitwild/nestjs-repository';
import { DrizzlePostgresRepositoryModule } from '@bitwild/nestjs-repository-drizzle/postgres';

import {
  TenantRowScope,
  TenantRowScopeModule,
  TenantScopeOverlay,
} from './tenant.row-scope.js';

export const orders = pgTable('orders', {
  id: uuid().primaryKey().defaultRandom(),
  tenantId: text().notNull(),
  number: text().notNull(),
  dateDeleted: timestamp(),
  version: integer().notNull(),
});

export class Order {
  declare id: string;
  declare tenantId: string;
  declare number: string;
  declare dateDeleted: Date | null;
  declare version: number;
}

@Module({
  imports: [
    CoreModule.forRoot({}),
    DrizzleModule.forRoot({
      drizzle,
      connection: { connectionString: process.env.DATABASE_URL },
    }),
    RepositoryModule.forRoot({
      imports: [TenantRowScopeModule],
      requireRowScopeDeclaration: true,
      adapters: [
        {
          adapter: DrizzlePostgresRepositoryModule,
          entities: [
            {
              key: 'order',
              entity: Order,
              table: orders,
              removeDate: 'dateDeleted',
              version: 'version',
              rowScope: { access: 'scoped', resolver: TenantRowScope },
            },
          ],
        },
      ],
    }),
  ],
  providers: [{ provide: APP_INTERCEPTOR, useClass: TenantScopeOverlay }],
})
export class AppModule {}
```

- **`removeDate` and `version` are options, not guesses.** Leave them out and
  the entity has no soft delete, and no check for a stale row.
- **Never set the version yourself.** The adapter owns it.
- **Register a pool.** The `connection` option gives you one; a single client
  stops startup.
- **`$onUpdate` doesn't mean the row changed,** so don't use it as an audit
  date.
- **Drizzle on SQLite:** open the database yourself and run
  `pragma foreign_keys = on`. TypeORM already does.

## What the database changes

| | Postgres | MySQL, MariaDB | SQLite | Oracle | SQL Server |
| --- | --- | --- | --- | --- | --- |
| `Where.contains('name', 'ali')` finds `Alice` | No | By collation; yes by default | Yes | No | By collation; yes by default |
| `NULL`s, ascending | Last | First | First | Last | First |
| Transactions at once | Many | Many | One | Many | Many |

- **After a failed statement on Postgres, the run is over,** even if you catch
  the error. Check first, or retry the whole run from outside.
- **A deadlock ends the run too.** Retry the whole run, not the one call.
- **Dates with TypeORM:** on MySQL and MariaDB, run the server in UTC and set
  `timezone: 'Z'` on the data source. On SQL Server, run it in UTC and set
  `options: { useUTC: true }`. On Oracle, leave `useUTC` off.
- **A date the database stamped may not equal itself** when you filter by it,
  since it is more precise than a JavaScript `Date`. Filter by a range.
- **Decimals and `bigint`s arrive as strings** with TypeORM. Don't do
  arithmetic on them as numbers.
- **Oracle** stores an empty string as `NULL`.
- **SQL Server** allows one `NULL` in a unique index: give the index a
  `where`.

## Postgres row-level security

A second line of defence behind the row scope, not a replacement: the database
itself hides other tenants' rows, from raw SQL too. Both adapters take the same
option, beside `entities`:

```ts
options: {
  transactionSettings: (ctx) => ({
    'app.tenant_id': ctx.supports(RowScopeCtx)
      ? ctx.with(RowScopeCtx).tenantId
      : undefined,
  }),
},
```

The setting lasts for one transaction, so **every request then needs a
transaction, reads included** (`@Transactional({ readOnly: true })`). Without
one, reads come back empty and nothing says why. The policies, and the database
roles they need, are in the adapter README's "Row-Level Security" section.
Oracle and SQL Server have their own options, in the TypeORM README.
