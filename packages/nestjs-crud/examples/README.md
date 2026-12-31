# CRUD Examples

Small, complete NestJS applications. Each folder holds the app module, its
controllers, and an end-to-end spec that boots the app and makes real HTTP
requests against it, so every example runs and stays correct.

| Example | Shows |
| --- | --- |
| [Product catalog](./product-catalog) | Generated and hand-written controllers, schemas, a request policy, a column that can't be read or guessed, soft delete, batches, versions |

For CRUD routes with a grant per role, see access control's
[CRUD routes](../../nestjs-access-control/examples/crud-routes) example.

## Running them

From the repository root:

```sh
pnpm test:e2e packages/nestjs-crud/examples
```

The specs are the place to start reading: each test is a few requests, named
for what they show.

## What is stood in for

- **Authentication** is `DemoActorGuard` in [`shared`](./shared): the request
  header `X-Roles: staff` signs in a person with that role. In your
  application, authentication verifies the user, and access control's
  `actorResolver`, or a guard of your own, defines `ActorCtx` from them.
- **The database** is SQLite, in memory, through
  `@bitwild/nestjs-repository-typeorm`.

The examples import `@bitwild/nestjs-crud` exactly as your application does. In
this repository, that name points at the package source.
