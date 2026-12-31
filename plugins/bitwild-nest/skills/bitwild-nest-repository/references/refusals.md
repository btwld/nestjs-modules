# What a refusal asks for

A refusal means the repository found something it won't do unchecked. Fix what
it names. Some messages offer a second way out, declaring the entity `open`:
that is the user's decision, not a fix.

## At startup

The message lists every failure of its kind, naming each entity by its key.

| The message says | Do this |
| --- | --- |
| `has no row scope declaration` | Ask whose rows they are, then declare `rowScope` |
| `has no authority declaration` | Ask who may do what, then declare `authority` |
| `has no writePolicy` | Ask whether its rows may ever change, then declare `writePolicy` |
| `has no row scope, but its "x" relation points at ...` | Scope this entity too, or remove the relation here and keep it on the scoped side |
| `declares the request-scoped resolver` (or `authority`), `was never built at startup` | Make it and all it injects singletons. Read the caller from the scope or `ctx` it is handed, not from an injected request |
| `has a composite primary key` | Use one key column, and a unique constraint for the others |
| `has no column of its own for its foreign key` | Declare the foreign key as a column (`customerId`) beside the relation |
| `cannot cascade`, `cascades, but no repository` | Follow the reason given. Often the related entity isn't registered, or the cascade is on the side that holds the foreign key |
| `Cascade relations form a cycle` | Remove `cascade` from one of them |
| `allows eager relations, but` | Remove `allowEagerRelations`, and `join` the relation where it is needed |
| `forFeature() asks for "x"` | Register the entity in `forRoot`, or correct the key |
| `forRoot() is imported more than once` | Register everything in the root module |
| `Duplicate repository keys`, `Rows registered twice` | Register each table once. For wider access to the same rows, use `relax` or an actor's rules, not a second registration |
| `cannot identify its rows`, `names store "x"`, `omits` | The activity log's store: register it, make it append-only, extend your adapter's `Activity...Entity`, and scope it if the entity is scoped. `omit` needs `values: true` |
| `is declared append-only but has a soft-delete column` | Extend the adapter's `AppendOnly...Entity` |
| `Hook "X" ... cannot be resolved` | Add the hook to a module's providers, as a singleton |

## On a call

| Error code | Status | Usual cause and fix |
| --- | --- | --- |
| `AUTHORITY_REFUSED_ERROR`, `context.refusal` is `row-scope` | 403 | `ctx` wasn't passed, or `RowScopeCtx` has no value for a scope column. Or the data names another scope's value: leave the column out |
| the same, `no-actor` | 403 | `ctx` wasn't passed, or nothing defined `ActorCtx` |
| the same, `authority` | 403 | The rules don't allow the action, or a column in `context.columns`. Ask before widening them. On a write, `read` as the refused action means the row passed lacks its version or delete date, which this caller may not read |
| `CASL_AUTHORITY_RULES_INVALID_ERROR` | 500 | A rule names an unknown entity, action or column, or has `fields` on `delete`, `softDelete` or `restore` |
| `UNKNOWN_COLUMN_ERROR` | 400 | A property that isn't a column. Validate the request body, and map it to columns |
| `INVALID_COLUMN_VALUE_ERROR` | 400 | A function as a value, or an object in a key column |
| `RELATION_WRITE_REFUSED_ERROR` | 400 | Write the foreign key column, or the related row through its own repository |
| `CASCADE_WRITE_REFUSED_ERROR` | 400, 409 | A cascaded list must be an array of objects, and a to-one an object or `null`. 409: a to-one has more than one stored row |
| `REPOSITORY_QUERY_ERROR` | 400 | The message says which. Often a filter or sort on a relation missing from `join`, a sort through a list, a join into scoped rows, or a filter with more than 50 `or` branches |
| `REPOSITORY_QUERY_ERROR` | 500 | Something underneath failed. The log has the message |
| `ENTITY_ALREADY_EXISTS_ERROR` | 409 | `create` with a stored key, or a `createMany` naming one key twice. Use `upsert`, or let the database generate the key |
| `ENTITY_NOT_FOUND_ERROR` | 404 | The row isn't in the caller's scope for writing, or it went away after it was read |
| `REPOSITORY_WRITE_REFUSED_ERROR` | 400, 500 | The message says what is missing. 400: an `upsert` on a scoped entity needs its whole key. 500: the row passed lacks its key, version or delete date |
| `OPTIMISTIC_LOCK_CONFLICT_ERROR` | 409 | Someone else changed the row. Read it again and reapply the change; don't overwrite |
| `SOFT_DELETED_IMMUTABLE_ERROR` | 409 | Read the row again. If it is still soft-deleted, `restore` it before changing it |
| `DELETE_DATE_WRITE_REFUSED_ERROR` | 400 | Use `softDelete()` |
| `PRIMARY_KEY_IMMUTABLE_ERROR` | 400 | A key can't change. Leave `id` out of the changes |
| `ACTIVITY_WRITE_FAILED_ERROR` | varies | The change's history record couldn't be stored. Outside a transaction, the change itself was kept |
| `APPEND_ONLY_VIOLATION_ERROR` | 409 | Add a correcting record. There is no way around it |
| `REPOSITORY_DATABASE_ERROR` | 500 | The database refused, such as a unique constraint. `context.code` has its code. Where a duplicate is the user's mistake, catch it and answer 409 |
| `READ_ONLY_SCOPE_WRITE_ERROR` | 500 | A write inside `runReadOnly` or `readOnly: true` |
| `TRANSACTION_TIMEOUT_ERROR` | 500 | The run took too long, 30 seconds by default. On SQLite, first look for a call inside the run without its `txCtx` |
| `TRANSACTION_DOOMED_ERROR` | 500 | An earlier call in the run failed and was caught. Let it end the run |
| `TRANSACTION_SCOPE_FAILED_ERROR` | 500 | Another run in the same transaction failed. Fix that one: `context.originalError` |
| `TRANSACTION_COMMIT_REFUSED_ERROR` | 500 | The database refused at commit, and nothing was kept |
| `TRANSACTION_READ_ONLY_CONFLICT_ERROR` | 500 | A run asked for a different `readOnly` than the transaction it joined |
| `TRANSACTION_CLOSED_ERROR` | 500 | `txCtx` was used after its run ended. Await every call inside the run |
| `ROW_SCOPE_UNBOUND_ERROR`, `AUTHORITY_UNBOUND_ERROR` | 500 | A repository was used in a constructor. Move the call to `onApplicationBootstrap` |

`context` is for logs: it is never in the response.

The README's "Exceptions" section lists every exception.
