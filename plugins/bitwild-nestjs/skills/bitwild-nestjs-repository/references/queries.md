# Reading and writing

Every method takes the caller's `ctx` in its options, which carries the actor,
the row scope, the transaction and the request's hooks
(REPOSITORY-FEAT-035). Without it there is no actor and no scope, so a governed
entity refuses the call (REPOSITORY-OPT-009).

## Methods

| Method | Does |
| --- | --- |
| `find`, `findOne`, `findAndCount`, `count` | Read rows by `where`, sorted by `order`, paged by `skip` and `take` (REPOSITORY-FEAT-008) |
| `create(data)`, `createMany(list)` | Insert new rows (REPOSITORY-FEAT-011) |
| `update(row, data)` | Changes only what `data` names (REPOSITORY-FEAT-012) |
| `replace(row, data)` | Writes the row whole, so what `data` leaves out is erased (REPOSITORY-FEAT-012) |
| `upsert(data)` | Inserts the row, or changes the one its key names (REPOSITORY-FEAT-013) |
| `delete(row)`, `deleteMany(rows)` | Remove stored rows for good (REPOSITORY-FEAT-014) |
| `softDelete(row)`, `restore(row)` | Set and clear the delete date (REPOSITORY-FEAT-015) |

There is no update or delete by filter: find the rows, then write them.
Options come last, `{ ctx }` included. A read has only options, with `ctx`
among them.

## Filters and sorts

`Where` and `OrderBy` build them (REPOSITORY-FEAT-009). Bind the entity with
`for`, and field names are checked by the compiler:

```ts
import { OrderBy, Where } from '@bitwild/nestjs-repository';

const w = Where.for<OrderEntity>();
const o = OrderBy.for<OrderEntity>();

const [rows, total] = await this.orders.findAndCount({
  ...w.where(w.and(w.eq('status', 'open'), w.in('region', regions))),
  ...o.order(o.desc('dateCreated'), o.asc('id')),
  skip: 40,
  take: 20,
  ctx,
});
```

- **Operators:** `eq`, `ne`, `gt`, `gte`, `lt`, `lte`, `in`, `notIn`,
  `isNull`, `notNull`, `between` (both ends included), and for text `contains`,
  `starts`, `ends` and their `not...` forms. Text is matched as written: `%`
  isn't a wildcard.
- **Only `isNull` matches a null.** `ne('rank', 2)` leaves out rows with no
  rank. Add `w.isNull('rank')` in an `or` to keep them.
- **`or()` and `in` with nothing match no row, and `and()` with nothing
  throws.** `notIn` with nothing filters nothing out. To match no row on
  purpose, use `Where.never()`.
- **A filter may expand to at most 50 alternatives,** or it is a 400
  (REPOSITORY-SEC-008). An `and` of two `or`s multiplies them. For a list of
  values, use `in`.
- **`count` counts every match,** whatever `select`, `order`, `skip` and `take`
  say (REPOSITORY-INV-004), so it takes the same options as the `find` it
  totals. The columns they name are still checked.
- **Every field must be the entity's own column,** in `select`, `where` and
  `order`. Anything else is a 400, and nothing is read (REPOSITORY-SEC-006). On
  a governed entity, a caller limited to some columns gets a 403 instead.

## Which columns come back

| You pass | You get |
| --- | --- |
| nothing | every own column the caller may read (REPOSITORY-OPT-004) |
| `select: ['id', 'total']` | those columns; one the caller may not read is refused |
| `within: ['id', 'total']` | those columns, less any the caller may not read |
| both | what `select` names; `within` narrows nothing |

Use `select` for what a caller asked for, and `within` for what an endpoint
shows. Without `within`, nothing but `select` and the caller's rights limits the
columns (REPOSITORY-OPT-005). An empty `select` is no `select`
(REPOSITORY-FEAT-031), and an empty `within` is refused.

## Relations

Name each relation the read needs in `join`. Then you can also filter and sort
on its columns (REPOSITORY-FEAT-010):

```ts
const orders = await this.orders.find({
  join: [{ relation: 'customer' }],
  where: Where.rel('customer', Where.eq<CustomerEntity>('tier', 'gold')),
  ctx,
});
```

- **A join alone never removes rows.** An order with no customer comes back
  with `customer: null`, and one with no lines with `lines: []`. Only `where`
  narrows.
- **A filter on a list narrows the list too:** each order then holds only its
  matching lines.
- **To find rows that have a related row,** filter on its key:
  `Where.rel('lines', Where.notNull<OrderLineEntity>('id'))`.
- **`withDeleted: true` covers the joined rows too** (REPOSITORY-FEAT-032).
- Joins between scoped entities have more rules: [row-scope.md](row-scope.md).

## What a result holds

- **The entity's own columns, and the relations the read joined.** A relation
  you didn't join isn't there (REPOSITORY-FEAT-001). If the ORM hands back
  anything else, the call throws instead of returning it
  (REPOSITORY-SEC-009). That error means the entity loads something by itself,
  such as TypeORM's `eager: true`: remove that, and join instead.
- **`allowEagerRelations: true` on the entity lets such relations through,**
  each with its own columns and nothing nested (REPOSITORY-OVR-001). It is off
  until you set it (REPOSITORY-OPT-003). An entity with a relation into scoped
  or governed rows can't have it: startup fails (REPOSITORY-SEC-010).
- **A write returns the row as it is now stored,** less the columns the caller
  may not read. A delete returns what it removed. Soft deleting a row twice, or
  restoring a live one, returns the row you passed.
- **Your object isn't changed,** and a mapped or computed property on it does no
  harm in the row you pass to `update` or `delete`: only its own columns are
  used (REPOSITORY-SEC-002). In the *data* of a write, the same property is
  refused (REPOSITORY-SEC-001).

## Choosing a key yourself

A `create` first checks that its key is free, whoever holds it
(REPOSITORY-SEC-004). Two at the same moment can still both pass, and the later
one can overwrite the earlier one. Let the database generate keys, or generate a
random one in the application.

If keys must come from outside, only the isolation level closes the gap:
REPEATABLE READ or stronger, and SERIALIZABLE on a scoped entity.
`TransactionScope.run` can't set it, so it has to be the database's default.
Tell the user, and don't assume that a run alone is enough.

<!-- reviewed: REPOSITORY-DEC-085 -->
<!-- explains: REPOSITORY-FEAT-001, REPOSITORY-FEAT-008, REPOSITORY-FEAT-009,
     REPOSITORY-FEAT-010, REPOSITORY-FEAT-011, REPOSITORY-FEAT-012,
     REPOSITORY-FEAT-013, REPOSITORY-FEAT-014, REPOSITORY-FEAT-015,
     REPOSITORY-FEAT-031, REPOSITORY-FEAT-032, REPOSITORY-FEAT-035,
     REPOSITORY-INV-004, REPOSITORY-OPT-003, REPOSITORY-OPT-004,
     REPOSITORY-OPT-005, REPOSITORY-OPT-009, REPOSITORY-OVR-001,
     REPOSITORY-SEC-001, REPOSITORY-SEC-002, REPOSITORY-SEC-004,
     REPOSITORY-SEC-006, REPOSITORY-SEC-008, REPOSITORY-SEC-009,
     REPOSITORY-SEC-010 -->
