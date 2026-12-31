# Lists, reads and their queries

## What a caller can send

| Parameter | Example | |
| --- | --- | --- |
| `filter` | `?filter=price\|\|$gt\|\|500` | Narrows a list (CRUD-FEAT-010) |
| `or` | `?or=status\|\|$eq\|\|new` | Widens it: `(all filters) OR (all ors)` |
| `s` | `?s={"price":{"$gt":500}}` | A JSON condition (CRUD-FEAT-011). `filter` and `or` are then ignored (CRUD-INV-028) |
| `sort` | `?sort=price,DESC` | Orders a list (CRUD-FEAT-012) |
| `limit`, `page`, `offset` | `?limit=25&page=2` | Page a list (CRUD-FEAT-013) |
| `select` | `?select=name,price` | Only these columns, with the primary and persist columns (CRUD-FEAT-014) |
| `includeDeleted` | `?includeDeleted=1` | Soft-deleted rows too (CRUD-FEAT-017) |

Several of one kind: `?filter[0]=...&filter[1]=...`. A parameter the module
doesn't know is ignored.

Operators: `$eq $ne $gt $gte $lt $lte $starts $nstarts $ends $nends $contains
$ncontains $in $nin $between $null $nnull`. `$in`, `$nin` and `$between` take
values separated by commas.

**A value in `filter` or `or` that looks like a number, `true`, `false` or an
ISO date is converted to one.** On a text column, `name||$eq||true` may then
find nothing, and `name||$eq||null` is a 400, as a missing value is. Put the
value in double quotes to keep it text: `name||$eq||"true"`. In `s`, a JSON
string stays text.

- **A list answers with a page:** `data`, `count` (rows in this page), `total`,
  `page`, `pageCount`, `limit` (CRUD-FEAT-001). A read answers with one row, or
  404 (CRUD-FEAT-002).
- **A single-row route's params and default filter apply together with its
  query,** on writes too: `PATCH /products/1?filter=...` finds the row only if
  both match. `sort` is used by a list only.
- **Names are column names,** not the names a response schema gives them.

### In `s`

All keys of an object must match. `$and` takes an array of conditions that must
all match, `$or` one where any may. Keys beside `$or` must match as well. A key
beside `$and` is refused: move it into a branch. So is a plain array as a
field's value: write `{"status":{"$in":["new","open"]}}`, not
`{"status":["new","open"]}` (CRUD-SEC-028). So is an `$or` with no branches, or
with a branch that states no condition: to ask for no filter, leave the `$or`
out. An empty `$and` is allowed, and adds nothing.

## Setting up a route

Each has a decorator, used on a method, on the controller, or in
`extraDecorators`:

| Decorator | Without it, on the route or its controller |
| --- | --- |
| `@CrudFilter({ status: 'live' })`, a condition written as in `s`, or `[Where.eq('status', 'live')]`, narrows every query (CRUD-FEAT-018) | Nothing is added (CRUD-OPT-011) |
| `@CrudAllow(['name'])` returns only these columns (CRUD-FEAT-015) | Every column, less the excluded (CRUD-OPT-007) |
| `@CrudExclude(['cost'])` leaves these out | None is left out (CRUD-OPT-008) |
| `@CrudPersist(['version'])` always reads these, whatever `select` says (CRUD-FEAT-016) | Only the primary key is always read (CRUD-OPT-009) |
| `@CrudJoin([{ relation: 'category' }])` joins a relation (CRUD-FEAT-019) | No relation is joined (CRUD-OPT-010) |
| `@CrudSort([{ field: 'name', order: 'ASC' }])` is the order when none is sent | No order (CRUD-OPT-012) |
| `@CrudLimit(20)` is the page size when none is sent | The cap (CRUD-OPT-013) |
| `@CrudMaxLimit(50)` is the cap | `forRoot`'s, else 100 (CRUD-OPT-005) |

- **A route adds to its controller, and can't undo it.** Filters are combined
  with AND, `@CrudAllow` keeps the columns both name, and exclude, persist, sort
  and join take both lists. For any other option, the route's own value wins,
  then the controller's, then its parent classes' (CRUD-INV-024).
- **Always give a list an order** when it is paged. Without one, the database
  may repeat or skip rows between pages.
- **The default filter bounds what a write finds too,** but not what a create
  writes.

### Page size

A list never returns more than its cap. A larger `limit` is taken as the cap,
and a list with no `limit` at all gets the cap (CRUD-SEC-014). Set it for the
whole application with `CrudModule.forRoot({ settings: { maxLimit: 500 } })`
(CRUD-OPT-002), or per route with `@CrudMaxLimit`. Only `forRoot` takes
settings, so a cap never depends on import order (CRUD-SEC-031).

`false` in either place removes the cap, and a request with no `limit` then
gets every row (CRUD-OVR-001). A cap is a positive whole number or `false`.

### Joins

`?filter=category.name||$eq||Lamps` and `?sort=category.name,ASC` need the
route to join `category`. A sort through a to-many relation is refused.
Joining an entity that has a row scope has its own rules: the
`bitwild-nestjs-repository` skill.

## Which columns come back

- **Without `select`,** the route's columns: every column, or those
  `@CrudAllow` and `@CrudExclude` leave, with the primary and persist columns.
  The repository then leaves out what an authority hides from the caller. With
  `select`, exactly the selected ones and those always read (CRUD-SEC-007).
- **A selected column the route leaves out is dropped silently**
  (CRUD-SEC-006). `?select=cost` on a route that excludes `cost` answers with
  the id, and any joined relation.
- **A route that leaves no column at all,** such as `@CrudAllow(['nmae'])`,
  stops startup. A `select` left with no column, which takes an entity with no
  primary key, is a 400 (CRUD-SEC-034).
- **With an authority, `select` naming a hidden column is a 403.** So is any
  `select` when the primary key or a persist column is hidden from the caller,
  since every `select` adds them.

## What is refused

All with 400, before the repository is called:

- **A name that is no column,** in a filter, `s`, a path param or a default
  filter (CRUD-SEC-004), in a sort (CRUD-SEC-005), or in `select`. A column the
  caller may not read is a 403 from the repository instead. The difference
  tells a caller that the column exists, even one no schema names, but not its
  value. Don't put a secret in a column's name.
- **An unknown operator** (CRUD-SEC-008), **or a missing or empty value,**
  except for `$null` and `$nnull` (CRUD-SEC-009).
- **`$between` without exactly two values** (CRUD-SEC-033).
- **A dotted name that isn't `relation.field`** (CRUD-SEC-010).
- **A `limit`, `offset`, `page` or `includeDeleted` that isn't a plain number**
  (CRUD-SEC-013), or a negative or fractional `limit`, `offset` or `page`
  (CRUD-SEC-032).
- **An `s` that isn't a JSON object** (CRUD-SEC-011), gives `$in`, `$nin` or
  `$between` something other than a fitting array (CRUD-SEC-012), or is
  malformed in any other way (CRUD-INV-032).

A default filter in search form follows the same rules, so a mistake in it
refuses every request to the route.

The request policy runs before the columns are checked, so its refusal comes
first. With `AccessControlCrudPolicy`, a filter, sort or search by a field that
isn't in the route's response is a 403, whether or not it is a column
(ACCESS-SEC-040). When the response schema can't be described, such as one with
a transform, only a caller limited by a rule naming fields gets that 403.

## Deleted rows

Without `includeDeleted=1`, a list leaves soft-deleted rows out, and a route
naming one answers 404, except a restore, and a soft delete with
`returnDeleted` (CRUD-OPT-006). With it, updates and replaces find the row too,
and the repository then refuses to change it, with a 409. A hard delete finds
it and removes it for good.

**Anyone who may list may send it.** With an authority, the caller needs
`readSoftDeleted` as well as `read`. Without one, refuse it in the policy.

## The same query on your own route

`@CrudQueryParams()` parses the query string on any route, and
`@CrudQueryParamsApi()` documents it (CRUD-FEAT-039):

```ts
@Get('report')
@CrudQueryParamsApi()
report(@CrudQueryParams() query: CrudParsedQueryInterface<ProductEntity>) {}
```

It checks the form only. **Column names, the cap and the request policy aren't
checked there:** check the names and cap `limit` yourself.

<!-- reviewed: CRUD-DEC-047 -->
<!-- explains: CRUD-FEAT-001, CRUD-FEAT-002, CRUD-FEAT-010, CRUD-FEAT-011,
     CRUD-FEAT-012, CRUD-FEAT-013, CRUD-FEAT-014, CRUD-FEAT-015,
     CRUD-FEAT-016, CRUD-FEAT-017, CRUD-FEAT-018, CRUD-FEAT-019,
     CRUD-FEAT-039, CRUD-INV-024, CRUD-INV-028, CRUD-INV-032, CRUD-OPT-002,
     CRUD-OPT-005, CRUD-OPT-006, CRUD-OPT-007, CRUD-OPT-008, CRUD-OPT-009,
     CRUD-OPT-010, CRUD-OPT-011, CRUD-OPT-012, CRUD-OPT-013, CRUD-OVR-001,
     CRUD-SEC-004, CRUD-SEC-005, CRUD-SEC-006, CRUD-SEC-007, CRUD-SEC-008,
     CRUD-SEC-009, CRUD-SEC-010, CRUD-SEC-011, CRUD-SEC-012, CRUD-SEC-013,
     CRUD-SEC-014, CRUD-SEC-028, CRUD-SEC-031, CRUD-SEC-032, CRUD-SEC-033,
     CRUD-SEC-034 -->
