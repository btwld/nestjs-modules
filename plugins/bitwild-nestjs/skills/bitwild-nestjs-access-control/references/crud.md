# Generated CRUD routes

Routes from `@bitwild/nestjs-crud` need two things: a grant on each operation,
and the request policy that checks each request's query and body
(ACCESS-FEAT-030).

```ts
import { Module } from '@nestjs/common';

import { AccessControlService } from '@bitwild/nestjs-access-control';
import { AccessControlCrudPolicy } from '@bitwild/nestjs-access-control/optional/crud';
import { CrudModule } from '@bitwild/nestjs-crud';

@Module({
  imports: [
    CrudModule.forRootAsync({
      inject: [AccessControlService],
      useFactory: (accessControl: AccessControlService) => ({
        requestPolicy: new AccessControlCrudPolicy(accessControl),
      }),
    }),
  ],
})
export class AppModule {}
```

```ts
operations: [
  {
    operation: Operation.List,
    extraDecorators: [AccessControlReadMany('invoice')],
  },
  {
    operation: Operation.SoftDelete,
    extraDecorators: [AccessControlSoftDeleteOne('invoice')],
  },
],
```

- **Give every operation its grant.** The policy lets a call no grant checked
  through unchanged (ACCESS-SEC-039). The route audit finds a missing grant, but
  **not a missing policy**: check that yourself.
- **Match the decorator to the operation:** `SoftDeleteOne` on
  `Operation.SoftDelete`, not `DeleteOne`.
- **A module's own `requestPolicy` replaces the root's.** Compose this one into
  it.

## Queries

Filtering or sorting by a hidden field would give its value away, so:

- **A `filter`, `or`, `sort` or `s` on a field the caller may not read is
  refused.** So is one on a field the response schema doesn't send, for every
  caller. When the response schema can't be described, every such field is
  refused to a caller with any field rule on reading (ACCESS-SEC-040).
- **So is one on a parent of a hidden field** (ACCESS-SEC-041), and one outside
  the fields a caller is limited to (ACCESS-SEC-042).
- **A field a schema transform renames can't be queried by its new name,**
  which is no column. Its column name works only for a caller with no field
  rule on reading. Don't rename a field such callers need to filter or sort.

## Writes

- **A create, an update and each item of a batch are checked field by field,**
  a create's route parameters included (ACCESS-SEC-043).
- **A replace needs every field.** It erases what the body leaves out, so any
  denied field, or an allow for only some fields, refuses it
  (ACCESS-SEC-044). Offer an update to such roles.

A refusal is an ordinary 403 `ACCESS_REFUSED_ERROR`, its fields in the
exception's context (ACCESS-SEC-045).

Which rows a route reaches is the repository's row scope, not this. The complete
application is the module's
[crud-routes](https://github.com/btwld/nestjs-modules/tree/main/packages/nestjs-access-control/examples/crud-routes)
example.

<!-- reviewed: ACCESS-DEC-034 -->
<!-- explains: ACCESS-FEAT-030, ACCESS-SEC-039, ACCESS-SEC-040,
     ACCESS-SEC-041, ACCESS-SEC-042, ACCESS-SEC-043, ACCESS-SEC-044,
     ACCESS-SEC-045 -->
