# Contributing

Issues and pull requests are welcome. For anything larger than a fix, open an
issue first so we can agree on the approach.

## Setup

You need Node.js 22.13 or later in the 22 line, or 24.11 or later, and pnpm 12.

```sh
pnpm install
pnpm build
```

## Checks

| Command | What it does |
| --- | --- |
| `pnpm test` | Unit tests; add a path for one package, such as `packages/nestjs-crud` |
| `pnpm test:e2e` | End-to-end tests |
| `pnpm lint:fix` | Lints, and fixes what it can |
| `pnpm review:check` | Lint, build, unit and end-to-end tests, the ledger and the API reports |
| `pnpm test:docker` | The repository adapters on PostgreSQL, MySQL and MariaDB; needs Docker |
| `pnpm test:docker:oracle` | The TypeORM adapter on Oracle; needs Docker |
| `pnpm test:docker:sqlserver` | The TypeORM adapter on SQL Server; needs Docker |

Run `pnpm review:check` before you open a pull request. If you change a
repository adapter, also run the Docker tests for its databases: CI doesn't.

- Add a test for every change in behavior.
- Write [conventional commits](https://www.conventionalcommits.org): `feat:`,
  `fix:`, `docs:` and so on. Put migration steps in a `BREAKING CHANGE:`
  footer.
- What the modules guarantee is recorded in the
  [Assurance Ledger](assurance/README.md). If your change would alter a
  guarantee, say so in the issue. The records themselves are never edited.

## Entry points

A module's main entry point (`@bitwild/nestjs-x`) must load without any
optional peer dependency. Whatever needs one goes under its own subpath, so
only those who import it have to install the dependency. The one exception is
`@nestjs/cqrs`, which the modules built on commands and queries need to load.

| Subpath | Needs |
| --- | --- |
| `optional/typeorm` | `typeorm` |
| `optional/seeding` | `@concepta/typeorm-seeding` and `@faker-js/faker` |
| `optional/crud` | `@bitwild/nestjs-crud` |
| `optional/money` | `decimal.js` |
| `optional/outbox` | `@nestjs/outbox` |
| `optional/casl` | `@casl/ability` |
| `optional/cqrs` | `@nestjs/cqrs` |

1. Nothing reachable from `src/index.ts` may import any other optional peer.
2. Each optional peer has one subpath, named after the dependency or what it
   adds. Its source is `src/optional-<name>.ts`, built to
   `dist/optional-<name>.js`.
3. Each optional peer is declared in `peerDependencies`, and in
   `peerDependenciesMeta` with `"optional": true`.
4. A symbol is exported from one entry point only: `index.ts` never exports
   anything from an `optional/*` one.
5. The code behind them has a fixed place:

   | Code | Folder |
   | --- | --- |
   | TypeORM entities | `src/infrastructure/persistence/typeorm/` |
   | Seed factories and seeders | `src/infrastructure/seeding/` |
   | CRUD requests and handlers | `src/gateways/http/{commands,queries}/{impl,handlers}/` |
   | Money value objects | `src/domain/value-objects/money/` |
   | Durable messaging | `src/durable/` |

Three subpaths need an optional peer but are named for what they hold:
`@bitwild/nestjs-core/aggregate` needs `@nestjs/cqrs`, and the two `testing`
ones, in core and repository, need `vitest` and `vitest-mock-extended`.
