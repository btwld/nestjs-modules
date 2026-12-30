# Writes

| Operation | Route | Does |
| --- | --- | --- |
| `Create` | `POST /` | Writes one row and returns it (CRUD-FEAT-003) |
| `CreateBatch` | `POST /bulk` | Writes the rows of `{ bulk: [...] }` and returns them (CRUD-FEAT-004) |
| `Update` | `PATCH /:id` | Merges the body into the row (CRUD-FEAT-005) |
| `Replace` | `PUT /:id` | Writes the body over the row (CRUD-FEAT-006) |
| `Delete` | `DELETE /:id` | Removes the row, answers 204 (CRUD-FEAT-007) |
| `SoftDelete` | `DELETE /:id` | Marks the row deleted, answers 204 (CRUD-FEAT-008) |
| `Restore` | `PATCH /restore/:id` | Undoes a soft delete (CRUD-FEAT-009) |

`Delete` and `SoftDelete` have the same route. To offer both, give one its own
`path`.

## Bodies

- **The operation's body schema validates it** (CRUD-FEAT-038): `request.body`,
  or `request.bodyBatch` for a batch. Without one on the operation, the
  controller's is used. In a hand-written method, `@CrudBody({ schema })` comes
  first (CRUD-SEC-026).
- **Give every body operation a schema.** Without one, a caller can set any
  column, unless an authority refuses it. Only the shape is checked: a create
  needs an object (CRUD-INV-003), a batch a list of at least one object, and it
  writes every one or none (CRUD-INV-004).
- **Build a batch schema with `createBatchSchema(itemSchema)`.** It refuses
  more than 1,000 items without checking them, so one request can't cause
  endless work. `{ max: 100 }` changes the limit (CRUD-SEC-037). A batch schema
  written by hand has no limit unless you add one.
- **The validation pipe's options** go in `request.validation`, such as
  `{ errorHttpStatusCode: 422 }`. `validation: false` turns the check off:
  don't.
- **To refuse an empty `{}`** in a hand-written method, use
  `@CrudBody({ schema, validation: { allowEmpty: false } })`. It works there
  only. Elsewhere, make the schema refuse it.
- **A path param wins over the body.** `POST /shops/:shopId/products` with
  `shopId` configured writes the route's `shopId`, whatever the body says. See
  [setup.md](setup.md).
- **Child rows in a body** are written only for a relation marked `cascade` in
  `RepositoryModule.forRoot`, and only if the body schema names it. Any other
  relation is refused: send `categoryId`, not `category`.
- **An id of a row that doesn't exist,** such as an unknown `categoryId`, is a
  500 from the database's foreign key, and nothing is written. To answer 400,
  look the row up in a `@BeforeWrite` hook and refuse there:
  [controllers.md](controllers.md), "Hooks". It gets an array on a batch
  create.
- **A repeated value in a unique column** is a 500 as well. Look for it in the
  same hook, and refuse with 409. Two requests at once can still both pass the
  check, and the database then refuses the second.

## The row is read first

Update, replace, delete, soft delete and restore first find the row, as the
caller (CRUD-INV-029). So:

- **A row the caller can't see is a 404** (CRUD-INV-001), and nothing is
  written.
- **With an authority, the caller also needs `read`,** on the entity and on
  each column the lookup uses: params, filters, the version, the delete date.
  A role that may write but not read can't use these routes. Call the
  repository in a handler of your own for it.
- **That read ignores `select`, the route's columns and joins**
  (CRUD-SEC-027). `@BeforeFindOne` hooks run for it.

## Deleting and restoring

- **`response: { returnDeleted: true }`** on `Delete` or `SoftDelete`, or
  `returnRestored: true` on `Restore`, answers 200 with the row
  (CRUD-FEAT-026). Without them, 204 and no body (CRUD-OPT-015,
  CRUD-OPT-016).
- **Set on the controller, they reach every such route** that doesn't set its
  own. A method the class only inherits, whose status that would change, stops
  startup: declare it on the class.
- **The row is read again after a soft delete or restore,** and limited to the
  route's columns as a read is (CRUD-SEC-030). A delete answers with the row it
  removed, which only the response schema and an authority limit.
- **A restore finds a deleted row by itself,** with no `includeDeleted`
  (CRUD-INV-002). With an authority the caller needs `readSoftDeleted` as well.
  So does a soft delete with `returnDeleted`, which also answers for a row
  already deleted. Both are refused before anything is written.

## Two people editing one row

Every entity with a version column takes part: the read sends its version as
the `ETag`, and the client sends it back:

```text
GET   /products/1                  -> 200  ETag: "3"
PATCH /products/1  If-Match: "3"   -> 200  ETag: "4"
PATCH /products/1  If-Match: "3"   -> 409  someone else saved first
```

- **Turn it on with `requireVersion: true`** in the operation's `request`, or
  `@CrudRequireVersion()` (CRUD-FEAT-022). A write without a version is then
  refused with 428, `If-Match: *` included (CRUD-INV-006). Without it,
  `If-Match` is optional, and a client that doesn't send one overwrites others'
  changes (CRUD-OPT-014).
- **An update with the current version succeeds and advances it**
  (CRUD-FEAT-021). A version the row has passed is a 409, on a delete or soft
  delete too (CRUD-INV-008).
- **Send one quoted number.** A weak tag (`W/"3"`), a list of tags, or a number
  without quotes is a 400. A read ignores `If-Match` (CRUD-INV-005).
- **On an entity with no version column,** naming a version is a 400
  (CRUD-INV-007).
- **A read sends the `ETag`** (CRUD-FEAT-023). A list doesn't, nor a read with
  `select` (CRUD-INV-009). **Put `version` in the response schema,** so a
  client that edits from a list has it.
- **A version shows that something changed,** a hidden column or a delete and
  restore included, though not what. Leaving `version` out of the response
  schema doesn't hide it: a read still sends the `ETag`. Where even that is too
  much, give the entity no version column.

## Transactions

`transactional: true` on a **generated** controller wraps each write, and
leaves the list and read out. An operation's own `transactional` wins
(CRUD-INV-026). Without either, CRUD adds none, though a `@Transactional()` of
yours still applies (CRUD-OPT-017).

- **On a hand-written controller,** set `transactional` on each operation's
  decorator. `@CrudController` doesn't take it.
- **`transactional: false` doesn't cancel a `@Transactional()` on a
  hand-written class.** Only a generated controller does that. Move
  `@Transactional()` to the methods that need it.

<!-- reviewed: CRUD-DEC-047 -->
<!-- explains: CRUD-FEAT-003, CRUD-FEAT-004, CRUD-FEAT-005, CRUD-FEAT-006,
     CRUD-FEAT-007, CRUD-FEAT-008, CRUD-FEAT-009, CRUD-FEAT-021,
     CRUD-FEAT-022, CRUD-FEAT-023, CRUD-FEAT-026, CRUD-FEAT-038,
     CRUD-INV-001, CRUD-INV-002, CRUD-INV-003, CRUD-INV-004, CRUD-INV-005,
     CRUD-INV-006, CRUD-INV-007, CRUD-INV-008, CRUD-INV-009, CRUD-INV-026,
     CRUD-INV-029, CRUD-OPT-014, CRUD-OPT-015, CRUD-OPT-016, CRUD-OPT-017,
     CRUD-SEC-026, CRUD-SEC-027, CRUD-SEC-030, CRUD-SEC-037 -->
