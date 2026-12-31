# What a refusal asks for

A refusal means the repository found something it won't do unchecked. Fix what
it names. Some messages offer a second way out, declaring the entity `open`:
that is the user's decision, not a fix.

## At startup

The message lists every failure of its kind, naming each entity by its key. A
declaration nobody made is a failure only where its setting is on
(REPOSITORY-FEAT-036).

| The message says | Do this |
| --- | --- |
| `has no row scope declaration` | Ask whose rows they are, then declare `rowScope` (REPOSITORY-SEC-049) |
| `has no authority declaration` | Ask who may do what, then declare `authority` (REPOSITORY-SEC-012) |
| `has no writePolicy` | Ask whether its rows may ever change, then declare `writePolicy` (REPOSITORY-SEC-065) |
| `has no row scope, but its "x" relation points at ...` | Scope this entity too, or remove the relation here and keep it on the scoped side (REPOSITORY-SEC-049) |
| `declares the request-scoped resolver` (or `authority`), `was never built at startup` | Make it and all it injects singletons. Read the caller from the scope or `ctx` it is handed, not from an injected request (REPOSITORY-SEC-013, REPOSITORY-SEC-073) |
| `The repositories were never bound at startup` | Something `forRootAsync` injects is request-scoped. Make it a singleton (REPOSITORY-SEC-073) |
| `The transaction factory "x" was never registered` | The same, for something the adapter's transaction factory injects (REPOSITORY-INV-034) |
| `has a composite primary key` | Use one key column, and a unique constraint for the others (REPOSITORY-SEC-072) |
| `has no column of its own for its foreign key` | Declare the foreign key as a column (`customerId`) beside the relation (REPOSITORY-SEC-072) |
| `is a getter or setter on` | Make the column a plain property, and change its value in a hook (REPOSITORY-SEC-072) |
| `cannot cascade`, `cascades, but no repository` | Follow the reason given. Often the related entity isn't registered, or the cascade is on the side that holds the foreign key (REPOSITORY-SEC-056) |
| `Cascade relations form a cycle` | Remove `cascade` from one of them (REPOSITORY-SEC-056) |
| `allows eager relations, but` | Remove `allowEagerRelations`, and `join` the relation where it is needed (REPOSITORY-SEC-010) |
| `forFeature() asks for "x"` | Register the entity in `forRoot`, or correct the key (REPOSITORY-SEC-075) |
| `forRoot() is imported more than once` | Register everything in the root module (REPOSITORY-SEC-071) |
| `Adapter "X" is listed more than once` | List each adapter once, with all its entities (REPOSITORY-SEC-071). For a second connection, name it on each of its entities: `dataSource` with TypeORM, `connection` with Drizzle |
| `Duplicate repository keys`, `Rows registered twice` | Register each table once. For wider access to the same rows, use `relax` or an actor's rules, not a second registration (REPOSITORY-SEC-067, REPOSITORY-SEC-068) |
| `cannot identify its rows`, `names store "x"`, `omits` | The activity log's store: register it, make it append-only, extend your adapter's `Activity...Entity`, and scope it if the entity is scoped. `omit` needs `values: true` (REPOSITORY-SEC-060) |
| `is declared append-only but has a soft-delete column` | Extend the adapter's `AppendOnly...Entity` (REPOSITORY-SEC-065) |
| `Hook "X" ... cannot be resolved` | Add the hook to a module's providers, as a singleton (REPOSITORY-SEC-063) |
| `is missing its class-level @RepoHook()` | Add `@RepoHook()` to the hook's class (REPOSITORY-SEC-063) |

These name an adapter somebody wrote, not your setup: `does not extend
RepositoryAdapter` (REPOSITORY-SEC-071), `is also reported as a column`
(REPOSITORY-SEC-072), `is already bound` (REPOSITORY-SEC-070), and two adapters
registering one transaction key (REPOSITORY-INV-021). See
[custom-adapter.md](custom-adapter.md).

## On a call

Each refusal is an exception with a fixed `errorCode`: branch on that, not on
the message (REPOSITORY-FEAT-037). Its `fault` says whose mistake it is
(REPOSITORY-INV-022): `client` for the caller's, `usage` for the application's
code, `internal` for a failure underneath.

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
| `REPOSITORY_QUERY_ERROR` | 500 | Something underneath failed, and the response doesn't say what (REPOSITORY-SEC-076). The log has the message and the cause. With `fault: 'usage'`, your code built the call wrongly, such as `Where.and()` with nothing. With `context.properties`, a result held something nobody asked for: see [queries.md](queries.md) |
| `ENTITY_ALREADY_EXISTS_ERROR` | 409 | `create` with a stored key, or a `createMany` naming one key twice. Use `upsert`, or let the database generate the key |
| `ENTITY_NOT_FOUND_ERROR` | 404 | The row isn't in the caller's scope for writing, or it went away after it was read |
| `REPOSITORY_WRITE_REFUSED_ERROR` | 400, 500 | The message says what is missing. 400: an `upsert` on a scoped entity needs its whole key. 500: the row passed lacks its key, version or delete date |
| `OPTIMISTIC_LOCK_CONFLICT_ERROR` | 409 | Someone else changed the row. Read it again and reapply the change; don't overwrite |
| `SOFT_DELETED_IMMUTABLE_ERROR` | 409 | Read the row again. If it is still soft-deleted, `restore` it before changing it |
| `DELETE_DATE_WRITE_REFUSED_ERROR` | 400 | Use `softDelete()` |
| `PRIMARY_KEY_IMMUTABLE_ERROR` | 400 | A write lands only on the row it names, and a key can't change (REPOSITORY-SEC-003). Leave `id` out of the changes, and don't change it in a hook |
| `ACTIVITY_WRITE_FAILED_ERROR` | varies | The change's history record couldn't be stored. Outside a transaction, the change itself was kept |
| `APPEND_ONLY_VIOLATION_ERROR` | 409 | Add a correcting record. There is no way around it |
| `CORRECTION_CHAIN_CYCLE_ERROR`, `CORRECTION_CHAIN_DEPTH_ERROR` | 500 | Records correct each other in a circle: repair them in the database. Or the chain is longer than `maxDepth`: raise it if that is genuine |
| `REPOSITORY_DATABASE_ERROR` | 500 | The database refused, such as a unique constraint. `context.database` and `context.code` say which one and its own code (REPOSITORY-FEAT-027). Where a duplicate is the user's mistake, catch it and answer 409 |
| `READ_ONLY_SCOPE_WRITE_ERROR` | 500 | A write inside `runReadOnly` or `readOnly: true` |
| `TRANSACTION_TIMEOUT_ERROR` | 500 | The run took too long, 30 seconds by default. On SQLite, first look for a call inside the run without its `txCtx` |
| `TRANSACTION_DOOMED_ERROR` | 500 | An inner run failed, or the database ended the transaction, and the error was caught. Let it end the run |
| `TRANSACTION_SCOPE_FAILED_ERROR` | 500 | Another run in the same transaction failed. Fix that one: `context.originalError` |
| `TRANSACTION_COMMIT_REFUSED_ERROR` | 500 | The database refused at commit, and nothing was kept |
| `TRANSACTION_HEURISTIC_COMMIT_ERROR` | 500 | One datasource committed and another didn't. Repair the data by hand: [transactions.md](transactions.md) |
| `TRANSACTION_READ_ONLY_CONFLICT_ERROR` | 500 | A run asked for a different `readOnly` than the transaction it joined |
| `TRANSACTION_CLOSED_ERROR` | 500 | `txCtx` was used after its run ended. Await every call inside the run |
| `ROW_SCOPE_UNBOUND_ERROR`, `AUTHORITY_UNBOUND_ERROR` | 500 | A repository was used in a constructor. Move the call to `onApplicationBootstrap` (REPOSITORY-SEC-014, REPOSITORY-SEC-040) |
| `REPOSITORY_UNBOUND_ERROR` | 500 | The repository was built by hand. Register its entity in `forRoot` and inject it (REPOSITORY-SEC-069) |

`context` is for logs: it is never in the response.

The README's "Exceptions" section lists every exception.

<!-- reviewed: REPOSITORY-DEC-085 -->
<!-- explains: REPOSITORY-FEAT-027, REPOSITORY-FEAT-036, REPOSITORY-FEAT-037,
     REPOSITORY-INV-021, REPOSITORY-INV-022, REPOSITORY-INV-034,
     REPOSITORY-SEC-003, REPOSITORY-SEC-010, REPOSITORY-SEC-012,
     REPOSITORY-SEC-013, REPOSITORY-SEC-014, REPOSITORY-SEC-040, REPOSITORY-SEC-049,
     REPOSITORY-SEC-056, REPOSITORY-SEC-060, REPOSITORY-SEC-063,
     REPOSITORY-SEC-065, REPOSITORY-SEC-067, REPOSITORY-SEC-068,
     REPOSITORY-SEC-069, REPOSITORY-SEC-070, REPOSITORY-SEC-071,
     REPOSITORY-SEC-072, REPOSITORY-SEC-073, REPOSITORY-SEC-075,
     REPOSITORY-SEC-076 -->
