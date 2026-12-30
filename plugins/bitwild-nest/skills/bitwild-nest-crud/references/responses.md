# What a response holds

Every object a CRUD route returns, except a file stream, is checked against the
route's response schema, and the schema's output is what is sent
(CRUD-SEC-019).

| Schema | Used for |
| --- | --- |
| `response.resource` | One row |
| `response.paginated` | A list's page: `paginatedSchema(itemSchema)` |
| `response.serialization: { resource: z.array(itemSchema) }` | A batch create, which answers with an array |

Set them on the controller, or on an operation to replace the controller's for
that route (CRUD-FEAT-024). One route's schemas never affect another's
(CRUD-SEC-022).

- **A key the schema doesn't name isn't sent,** if it is a `z.object`. On a
  create, update, replace or delete, only this and an authority keep a column
  from the caller: `@CrudAllow` and `@CrudExclude` don't apply there.
- **A response that doesn't fit is a 500, and isn't sent** (CRUD-SEC-020). The
  message is generic, since the details can name a hidden column. They are on
  the exception's `originalError`, for your logs. The usual cause is a required
  field that was left out by `select`, an exclude or an authority: make it
  `.optional()`.
- **With no schema at all, an object response is a 500 too** (CRUD-SEC-021).
- **A date is a `Date` when the schema sees it:** `z.date()`, not `z.string()`.

## The helpers

- `paginatedSchema(itemSchema)` builds the page. It drops keys it doesn't name
  and refuses a page with an item that doesn't fit. `createBatchSchema`
  builds a batch body, and refuses an empty one (CRUD-FEAT-025,
  CRUD-INV-027).
- **Wrap each schema** with `withNamedComponent(schema, 'Product')`, for one
  that OpenAPI should list by name, or `withOpenApi(schema)`, for one shown in
  place. Both are in `@bitwild/nestjs-core`. A schema OpenAPI can't describe
  stops startup (CRUD-INV-020). Use the schema they **return**: the one you
  passed in is unchanged. A name can be used once in the whole application.

## Pages after CRUD

A list's page is marked, so an interceptor of yours can recognise it with
`isPage` from `@bitwild/nestjs-core`. Nothing else is, not even a value of the
same shape from another route (CRUD-INV-030). A copy (`{ ...page }`) loses the
mark.

## OpenAPI

The decorators document each route's params, query, body and responses
(CRUD-FEAT-035). Pass the converter when creating the document:

```ts
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { standardSchemaConverter } from '@bitwild/nestjs-core';

const document = SwaggerModule.createDocument(
  app,
  new DocumentBuilder().setTitle('Shop').build(),
  { standardSchemaConverter },
);
```

An operation's `api: { operation, query, params, body, response }` adds
descriptions and examples. The body's shape always comes from its schema. A
default `id` is shown as a string, whatever its type: configure
`request.params` to document it.

<!-- reviewed: CRUD-DEC-031 -->
<!-- explains: CRUD-FEAT-024, CRUD-FEAT-025, CRUD-FEAT-035, CRUD-INV-020,
     CRUD-INV-027, CRUD-INV-030, CRUD-SEC-019, CRUD-SEC-020, CRUD-SEC-021,
     CRUD-SEC-022 -->
