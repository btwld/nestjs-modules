# What a refusal asks for

## In a response

| Status and `errorCode` | Cause |
| --- | --- |
| 400 `CRUD_QUERY_PARSER_ERROR` | A malformed `filter`, `or` or `s`, an unknown operator in `s` included |
| 400 `CRUD_QUERY_VALIDATOR_ERROR` | An unknown operator in `filter` or `or`, a wrong sort direction, a bad `limit`, `page`, `offset` or `includeDeleted`, or a path param of the wrong type or not configured |
| 400 `REPOSITORY_QUERY_ERROR` | A filter or sort through a relation the route doesn't join |
| 400, naming a field | No such column. In a default filter or sort, the route itself is wrong |
| 400, naming body fields | The body doesn't fit its schema |
| 400, about `If-Match` | Not one quoted number, or the entity has no version column |
| 403 | The request policy, or the repository: an authority, or a row scope |
| 404 | No such row for this caller, or it is soft deleted |
| 409 `OPTIMISTIC_LOCK_CONFLICT_ERROR` | Someone else saved first. Read the row again |
| 409 `SOFT_DELETED_IMMUTABLE_ERROR` | An update or replace of a soft-deleted row. Restore it first |
| 428 `CRUD_PRECONDITION_REQUIRED_ERROR` | The route needs `If-Match` with a version |
| 500 `CRUD_ERROR` | The response doesn't fit its schema, or has none: [responses.md](responses.md) |
| 500 `CRUD_QUERY_ERROR` | An unexpected error in a built-in handler, so only under `CrudOperationResolver` or `CrudCqrsResolver`. An HTTP exception passes unchanged (CRUD-SEC-018). Under the default resolver, the error reaches your exception filter as it was thrown |
| 500 `REPOSITORY_DATABASE_ERROR` | The database refused it. On a write, often an id of a row that doesn't exist, or a value that must be unique: [writes.md](writes.md) |
| 500 `REPOSITORY_QUERY_ERROR` | Often a hook that threw something other than a `RuntimeException`: [controllers.md](controllers.md) |
| 500 `CRUD_CONTEXT_ERROR` | An unexpected error before the operation, while reading the request. An HTTP exception passes unchanged (CRUD-INV-010) |

- **A 500's cause is on the exception's `originalError`,** in your logs, never
  in the response.
- **Text from the caller is cleaned before a message repeats it:** no markup,
  quotes or control characters, and 100 characters at most (CRUD-SEC-017).
- **A 403 on a write may be about reading:** the row is read first, as the
  caller.
- **"No query/handler configured"** or **"No command/handler configured"**: the
  controller's resolver runs handlers, and the operation has none. It is thrown
  before the policy is asked (CRUD-INV-012). Build the controller with
  `forFeature` or `ConfigurableCrudBuilder`, which supply them.

## Startup stops

Most are a `CRUD_DECORATOR_ERROR`:

| It says, or you did | Do |
| --- | --- |
| `Decorator can only be applied to methods`, or `classes`, or `parameters` | Move the decorator (CRUD-INV-013) |
| `CrudBody can only be applied to a method parameter`, or `Property ... is not a method` | Put `@CrudBody` on a parameter of a method (CRUD-INV-022) |
| `must have @CrudEntity or @CrudController with entity` | Add `entity` to `@CrudController` (CRUD-INV-014) |
| `has @CrudEntity but no CRUD operations were resolved` | Use `@CrudController`, not `@CrudEntity` alone (CRUD-INV-015) |
| `Duplicate method name ... in operations` | Give each a `methodName` (CRUD-INV-016) |
| `Method ... is decorated with operation ...` | The entry names a method that does something else. Change its `methodName` or `operation` (CRUD-INV-017) |
| Neither a controller class nor `operations` was given | Give one (CRUD-INV-018) |
| `CrudCommand on ... requires ...`, or `CrudQueryHandler`, and so on | The operation's query, command or handler class can't be found. Name it (CRUD-INV-019) |
| `is missing its OpenAPI bridge` | Wrap the schema in `withOpenApi()` or `withNamedComponent()`, and use what it returns (CRUD-INV-020) |
| `Did not find property descriptor` | `CrudApiOperation` is on a method the class only inherits. Declare it there (CRUD-INV-021) |
| `is inherited ...` | Declare the method on the class itself |
| `Invalid maxLimit` | A positive whole number, or `false`. From `forRoot` it is a `CRUD_SETTINGS_ERROR` |
| A route's `allow` and `exclude` leave no column | Usually a misspelled column |
| Two adapters for one entity key | One adapter per key |
| A route takes an id, and the entity has no primary key | Configure `request.params` |
| Nest can't resolve the entity's repository | Register the key in `RepositoryModule.forRoot`, spelled the same |

**A `join` or `sort` entry that isn't an object** is refused when the route's
options are first read, which is at startup for an entity with a CRUD adapter:
write `@CrudJoin([{ relation: 'category' }])`, not `@CrudJoin(['category'])`
(CRUD-INV-023).

## Startup warns

A warning that every request to a CRUD module without its own policy runs:
give `forRoot` a `requestPolicy`. [policy.md](policy.md) says why it is logged
even when your modules have theirs.

<!-- reviewed: CRUD-DEC-031 -->
<!-- explains: CRUD-INV-010, CRUD-INV-012, CRUD-INV-013, CRUD-INV-014,
     CRUD-INV-015, CRUD-INV-016, CRUD-INV-017, CRUD-INV-018, CRUD-INV-019,
     CRUD-INV-020, CRUD-INV-021, CRUD-INV-022, CRUD-INV-023, CRUD-SEC-017,
     CRUD-SEC-018 -->
