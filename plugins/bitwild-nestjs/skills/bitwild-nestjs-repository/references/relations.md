# A parent with child rows

An order with lines, an invoice with items. This is for TypeORM: Drizzle's
adapter has no relations, so there you write and read each table through its
own repository, and check the parent as in "Without the composite key" below.

## Both in one tenant

Put the tenant in the foreign key. The database then refuses a line that names
another tenant's order. Keep the key even if you never join the two.

```ts
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
} from 'typeorm';

@Entity('order')
@Unique(['tenantId', 'id'])
export class OrderEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  tenantId!: string;

  @Column({ type: 'varchar' })
  number!: string;

  @OneToMany(() => OrderLineEntity, (line) => line.order)
  lines?: OrderLineEntity[];
}

@Entity('order_line')
export class OrderLineEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  tenantId!: string;

  // The foreign key's own column. Startup fails without it.
  @Column({ type: 'uuid' })
  orderId!: string;

  @Column({ type: 'varchar' })
  sku!: string;

  @ManyToOne(() => OrderEntity, (order) => order.lines)
  @JoinColumn([
    { name: 'tenantId', referencedColumnName: 'tenantId' },
    { name: 'orderId', referencedColumnName: 'id' },
  ])
  order?: Relation<OrderEntity>;
}
```

Keep `Relation<>` when the entities are in separate files that import each
other. Without it the built application stops with `Cannot access
'OrderEntity' before initialization`, though its tests may pass.

Use `type: 'varchar'` for `orderId` on SQLite. Register both, each with its own
declarations:

```ts
entities: [
  {
    key: 'order',
    entity: OrderEntity,
    rowScope: { access: 'scoped', resolver: TenantRowScope },
    relations: { lines: { cascade: true } },
  },
  {
    key: 'order-line',
    entity: OrderLineEntity,
    rowScope: { access: 'scoped', resolver: TenantRowScope },
  },
],
```

## Writing the lines with the order

With `cascade: true`, the lines go in the order's data (REPOSITORY-FEAT-025).
Without it, an order naming its lines is refused (REPOSITORY-OPT-022). Each line
is written through its own repository, which sets its `orderId` and `tenantId`,
whatever `orderId` the data holds (REPOSITORY-SEC-050): leave both out. Use a
transaction, since the repository never opens one, and a refusal halfway would
leave the first rows written.

```ts
await this.transactions.run(ctx, (txCtx) =>
  this.orders.create(
    { number, lines: [{ sku: 'A' }, { sku: 'B' }] },
    { ctx: txCtx },
  ),
);
```

| Call | Lines you list | Lines you don't list |
| --- | --- | --- |
| `update` | changed, or created if new | **kept** |
| `replace`, `upsert` | replaced whole, or created | **deleted** |
| `delete`, `softDelete`, `restore` | | the same is done to all of them |

A delete, soft delete or restore finds all the lines first, then writes them
before the order (REPOSITORY-SEC-055). `restore` also brings back lines that
were soft deleted on their own earlier, but on an order that isn't soft-deleted
it restores no line. Deleting an order is a 404 if it holds a line the caller
can read but may not write. A `deleteMany` naming an order that is
no longer stored is a 404, and nothing is removed (REPOSITORY-INV-003).

Startup refuses a `cascade` that can't work (REPOSITORY-SEC-056):

- If the order has a delete date column, the lines need one too.
- Only the side whose key the others hold can cascade: an order to its lines,
  not a line to its order. A many-to-many can't.
- The related entity must be registered in `forRoot`, and cascades may not form
  a circle.
- Lines that are append-only need an order that is append-only too
  (REPOSITORY-SEC-057).

For a to-one, such as an order's receipt, pass an object, or `null` to delete
it. If the database holds two, the write is a 409 and the repository picks
neither (REPOSITORY-SEC-051). The order is already written by then, so this
needs the transaction too. Put a unique index on its foreign key, leaving
out soft-deleted rows.

If the entities are governed, the caller needs rights on the lines as well.
They are decided before the order is written, except for a column that a hook
on the lines adds (REPOSITORY-SEC-052, REPOSITORY-SEC-053):

| On the order | Needed on the lines |
| --- | --- |
| `create` | create |
| `update` | update and create |
| `replace`, `upsert` | update, create and delete |
| `delete`, `softDelete`, `restore` | the same action |

For a to-one relation, `update`, `replace` and `upsert` need delete only when
they set it to `null`.

- The rights are needed even when the order has no lines, and on whatever the
  lines cascade to as well, so a refusal says nothing about what is stored
  (REPOSITORY-SEC-054).
- A line that names its key may be stored already, so its columns must be
  allowed for both update and create, and on a `replace` or `upsert` every
  column but the key for update. A new line needs create alone.
- `orderId` needs no rights: the repository sets it (REPOSITORY-SEC-032).

## Reading them together

By default, make two reads, each scoped by its own repository:

```ts
const order = await this.orders.findOne({ where: Where.eq('id', id), ctx });
if (!order) throw new NotFoundException();
const lines = await this.lines.find({
  where: Where.eq('orderId', order.id),
  ctx,
});
return { ...order, lines };
```

Inject the lines with `@InjectDynamicRepository('order-line')`, and add
`'order-line'` to the module's `forFeature`. For a list of orders, read all
their lines at once with `Where.in('orderId', ids)`.

A join, `find({ join: [{ relation: 'lines' }], ctx })`, does it in one query,
and is what you need to filter or sort by the other entity. It needs the
composite key above **and** `joinable: true` in the resolver's
`super({ ... })` (REPOSITORY-SEC-048). That option is a promise that the
resolver reads by exactly its scope columns, as `TenantRowScope` does, `relax`
included. Ask before adding it.

## Without the composite key

With a plain `orderId` foreign key, a line that names another tenant's order
**is stored**. If you can't put the tenant in the key, give the line its own
resolver, override `scopeWrite`, look the order up with the caller's `ctx`, and
compare its scope columns with the caller's: with `relax`, a caller finds orders
they may not write to. "Checks this class cannot make" in the README has the
code. The join stays refused.

## A complete example

[`invoices`](https://github.com/btwld/nestjs-modules/tree/main/packages/nestjs-repository/examples/invoices)
in the module's repository: invoices with lines and a shared customer, with row
scope, authority and a cascade. Its lines use a plain foreign key and are only
written through their invoice.

<!-- reviewed: REPOSITORY-DEC-085 -->
<!-- explains: REPOSITORY-FEAT-025, REPOSITORY-INV-003, REPOSITORY-OPT-022,
     REPOSITORY-SEC-032, REPOSITORY-SEC-048, REPOSITORY-SEC-050,
     REPOSITORY-SEC-051, REPOSITORY-SEC-052, REPOSITORY-SEC-053,
     REPOSITORY-SEC-054, REPOSITORY-SEC-055, REPOSITORY-SEC-056,
     REPOSITORY-SEC-057 -->
