# Bitwild's NestJS modules

[![npm](https://img.shields.io/npm/v/@bitwild/nestjs-core?label=npm&logo=npm)](https://www.npmjs.com/org/bitwild)
[![Build](https://github.com/btwld/nestjs-modules/actions/workflows/ci-merge.yml/badge.svg?branch=main)](https://github.com/btwld/nestjs-modules/actions/workflows/ci-merge.yml)
[![Coverage](https://codecov.io/gh/btwld/nestjs-modules/branch/main/graph/badge.svg)](https://codecov.io/gh/btwld/nestjs-modules)
[![Codacy](https://app.codacy.com/project/badge/Grade/f439401b80974e63b900506452b143d1)](https://app.codacy.com/gh/btwld/nestjs-modules/dashboard)
[![License](https://img.shields.io/npm/l/@bitwild/nestjs-core)](LICENSE.txt)

The parts most NestJS backends share, from data access to sign-in to file
records, as 15 modules that work together. Take one or all of them. They are
built for NestJS 12, ESM only, with Zod schemas.

- **Foundation:** [core](packages/nestjs-core) has the request context, hooks
  and exceptions the other modules build on.
- **Data:** [repository](packages/nestjs-repository) reads and writes your
  data under your row and column rules, over
  [TypeORM](packages/nestjs-repository-typeorm) or
  [Drizzle](packages/nestjs-repository-drizzle).
- **APIs:** [CRUD](packages/nestjs-crud) builds REST endpoints and OpenAPI
  documents from your entities and schemas.
- **Sign-in:** [authentication](packages/nestjs-authentication) handles
  logins, JWTs and account recovery, alongside
  [passwords](packages/nestjs-password),
  [one-time passcodes](packages/nestjs-otp) and
  [federated identities](packages/nestjs-federated).
- **People and permissions:** [users](packages/nestjs-user),
  [roles](packages/nestjs-role), [invitations](packages/nestjs-invitation),
  and [access control](packages/nestjs-access-control) to decide who may do
  what.
- **Storage:** [file](packages/nestjs-file) records over your own storage
  service, and a [cache](packages/nestjs-cache) in your database.

> **Alpha.** The modules work and are tested, but any release may change
> their API. Pin exact versions, and keep every `@bitwild/nestjs-*` package
> at the same one.

## Quick start

You need Node.js 22.12 or later and an ESM project on NestJS 12 (12.7.6 or
later). This example keeps its data in an in-memory SQLite database:

```sh
npm install --save-exact @bitwild/nestjs-core @bitwild/nestjs-crud \
  @bitwild/nestjs-repository @bitwild/nestjs-repository-typeorm
npm install @nestjs/common @nestjs/config @nestjs/core @nestjs/swagger \
  @nestjs/platform-express @nestjs/typeorm typeorm better-sqlite3 \
  reflect-metadata rxjs zod
```

Define an entity:

```ts
// product.entity.ts
import { Column, Entity } from 'typeorm';
import { CommonSqliteEntity } from '@bitwild/nestjs-repository-typeorm/sqlite';

// Adds the id, the version, and the created, updated and deleted dates.
@Entity('product')
export class ProductEntity extends CommonSqliteEntity {
  @Column({ type: 'varchar' })
  name!: string;

  @Column({ type: 'integer' })
  price!: number;
}
```

Then name the operations you want:

```ts
// app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { z } from 'zod';
import {
  CoreModule,
  Operation,
  withNamedComponent,
  withOpenApi,
} from '@bitwild/nestjs-core';
import { CrudModule, paginatedSchema } from '@bitwild/nestjs-crud';
import { RepositoryModule } from '@bitwild/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@bitwild/nestjs-repository-typeorm/sqlite';
import { ProductEntity } from './product.entity.js';

const fields = z.object({ name: z.string().min(1), price: z.int() });

// A response holds only what its schema lists.
const product = withNamedComponent(
  fields.extend({ id: z.string() }),
  'Product',
);
const productPage = withNamedComponent(paginatedSchema(product), 'ProductPage');

@Module({
  imports: [
    CoreModule.forRoot({}),
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: ':memory:',
      synchronize: true, // development only
      entities: [ProductEntity],
    }),
    RepositoryModule.forRoot({
      adapters: [
        {
          adapter: TypeOrmSqliteRepositoryModule,
          entities: [{ key: 'product', entity: ProductEntity }],
        },
      ],
    }),
    CrudModule.forRoot({}),
    CrudModule.forFeature<ProductEntity>({
      crud: {
        controller: {
          path: 'products',
          entity: 'product',
          response: { resource: product, paginated: productPage },
        },
        operations: [
          { operation: Operation.List },
          { operation: Operation.Read },
          {
            operation: Operation.Create,
            request: { body: withOpenApi(fields) },
          },
          {
            operation: Operation.Update,
            request: { body: withOpenApi(fields.partial()) },
          },
          { operation: Operation.SoftDelete },
        ],
      },
    }),
  ],
})
export class AppModule {}
```

`GET /products?filter=price||$gt||100&sort=price,DESC&limit=10` now answers:

```json
{
  "data": [
    { "name": "Desk", "price": 9000, "id": "34e090c5-…" },
    { "name": "Lamp", "price": 500, "id": "d0066cc8-…" }
  ],
  "limit": 10,
  "count": 2,
  "total": 2,
  "page": 1,
  "pageCount": 1
}
```

**These routes are open to everyone.** Before you deploy, decide who may use
them: with a [request policy](packages/nestjs-crud/README.md#request-policy),
with grants from [access control](packages/nestjs-access-control), or both.
The [product catalog](packages/nestjs-crud/examples/product-catalog) example
shows a policy, relations, batches and versions in one working application.

## Modules

Each module's README covers its setup, options and errors.

### Data and APIs

| Module | What it does |
| --- | --- |
| [nestjs-core](packages/nestjs-core) | What the other modules build on: request context, hooks, exceptions and domain base classes |
| [nestjs-repository](packages/nestjs-repository) | Data access with row scope, column permissions, transactions, cascades and an activity log |
| [nestjs-repository-typeorm](packages/nestjs-repository-typeorm) | TypeORM adapters: PostgreSQL, MySQL, MariaDB, Oracle, SQL Server and SQLite |
| [nestjs-repository-drizzle](packages/nestjs-repository-drizzle) | Drizzle adapters: PostgreSQL, MySQL, MariaDB and SQLite. No relations yet, so no joins or cascades |
| [nestjs-crud](packages/nestjs-crud) | REST endpoints, generated or built into your own controllers |

### Users and access

| Module | What it does |
| --- | --- |
| [nestjs-authentication](packages/nestjs-authentication) | Username and password, JWT, refresh tokens, account recovery, email verification, and routing to OAuth strategies you supply |
| [nestjs-access-control](packages/nestjs-access-control) | Grants by role on routes, records and fields |
| [nestjs-user](packages/nestjs-user) | Users and their credentials |
| [nestjs-role](packages/nestjs-role) | Roles, and who holds them |
| [nestjs-password](packages/nestjs-password) | Password hashing, strength and reuse checks |
| [nestjs-otp](packages/nestjs-otp) | One-time passcodes with expiry and rate limits |
| [nestjs-invitation](packages/nestjs-invitation) | Inviting users by email |
| [nestjs-federated](packages/nestjs-federated) | Linking logins from OAuth providers to users; provider strategies not included yet |

### Storage

| Module | What it does |
| --- | --- |
| [nestjs-file](packages/nestjs-file) | File records, with upload and download URLs from your storage service |
| [nestjs-cache](packages/nestjs-cache) | A cache kept in your database, with expiry |

`@nestjs/cqrs` is also needed by every module under **Users and access**
except access control, and by both under **Storage**. Install it with them.
Where these modules come with ready-made TypeORM entities, they are for
PostgreSQL and SQLite.

Features that need another optional package, such as `@casl/ability` or
`decimal.js`, have their own import path under `optional/`, for example
`@bitwild/nestjs-core/optional/money`. You only install what you import.

## For AI coding agents

Work is underway on a [Claude Code](https://code.claude.com/docs) plugin that
teaches agents to use the modules. It covers repository, CRUD and access
control so far:

```sh
claude plugin marketplace add btwld/nestjs-modules
claude plugin install bitwild-nestjs@bitwild
```

## Coming from `@concepta/nestjs-*`

These modules replace the version 8 alphas of `@concepta/nestjs-*`. Version 7
is on the [`v7` branch](https://github.com/btwld/nestjs-modules/tree/v7).

## Contributing

Issues and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) has
the setup and the checks to run. What the modules guarantee, and the tests
that show it, is in the [assurance report](assurance/REPORT.md).

## License

[BSD-3-Clause](LICENSE.txt)
