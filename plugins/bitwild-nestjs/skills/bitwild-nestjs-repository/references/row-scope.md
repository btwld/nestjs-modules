# Row scope: the rules

Start from the code in [tenant-setup.md](tenant-setup.md). This file is for the
cases it doesn't cover: several scope columns, callers who read more, joins, and
a resolver of your own.

An entity declares `rowScope: { access: 'scoped', resolver }`, and the resolver
limits its rows by the caller's `RowScopeCtx` (REPOSITORY-FEAT-021). With no
declaration it isn't scoped (REPOSITORY-OPT-014). Set
`requireRowScopeDeclaration: true`, so that a forgotten one fails startup
(REPOSITORY-OPT-011).

## What `RowScopeBase` does

| Call | What happens |
| --- | --- |
| A read | An equality on each scope column is added to the caller's filter. A missing scope value is a 403 (REPOSITORY-SEC-043) |
| `update`, `replace`, `delete`, `deleteMany`, `softDelete`, `restore`, and an `upsert` of a stored row | The row is first looked up by its key and every scope column. If it isn't the caller's, 404, the same as for a row that doesn't exist (REPOSITORY-SEC-044) |
| `create`, `createMany`, `update`, `replace`, `upsert` | The scope columns are set for you. Data naming another scope's value is a 403, never rewritten (REPOSITORY-SEC-045) |

- **Every operation goes through the resolver, after hooks**
  (REPOSITORY-SEC-038). In a batch each row is checked, and one refusal stops
  them all.
- **The caller is fixed when the call starts.** A hook that swaps the `ctx`
  can't change whose rows it reaches (REPOSITORY-SEC-041).
- **An `upsert` on a scoped entity needs its whole key,** or it is a 400.
- **`super({ scope: [] })` reads nothing and writes nothing.** It isn't a
  superuser.
- **Name the key when it differs from the column:**
  `scope: [{ column: 'tenantId', key: 'tenant' }]`.
- **It checks no foreign keys.** See [relations.md](relations.md).

## Callers who read more than they write

`relax` returns the scope columns a caller isn't held to on reads
(REPOSITORY-OVR-003). Without it, every column is enforced for everyone
(REPOSITORY-OPT-002).

```ts
interface DraftScope {
  tenantId?: string;
  userId?: string;
  role?: string;
}

@Injectable()
export class DraftRowScope extends RowScopeBase<DraftScope> {
  constructor() {
    super({
      scope: ['tenantId', 'userId'],
      // A tenant admin reads every user's drafts in the tenant.
      relax: (scope) => (scope.role === 'tenant-admin' ? ['userId'] : []),
    });
  }
}
```

- **Writes always use every column** (REPOSITORY-SEC-046). The admin above can
  read a colleague's draft, but changing it is a 404, and creating one makes it
  their own.
- **Put `role` on `RowScopeCtx`,** from the signed-in user, with the scope
  values. Keep `relax` a plain function of the scope.
- **Returning every column shows every row.** Ask the user before writing that.

## Joins into scoped rows

A join runs in the database, where the other entity's resolver can't see it. So
a read that joins scoped rows is a 400 (REPOSITORY-SEC-047), unless all of this
holds (REPOSITORY-SEC-048, REPOSITORY-OVR-002):

- both resolvers set `joinable: true`, which is off by default
  (REPOSITORY-OPT-001);
- each scope column the other entity holds this caller to is also held by this
  one, from the same `RowScopeCtx` key;
- the foreign key includes those columns, `(tenantId, orderId)`;
- it isn't a many-to-many.

`joinable` promises that the resolver reads by exactly its scope columns, less
what `relax` leaves out. If you override `scopeQuery` to show more, or less,
leave it off. Otherwise read the related rows through their own repository.

An entity with **no** row scope that has a relation to a scoped one fails
startup (REPOSITORY-SEC-049), as does a scoped entity with no primary key, or
without the resolver's scope column.

## A resolver of your own

For a rule that isn't equality on columns, such as "any of the user's teams",
implement `RowScopeInterface`: `scopeQuery` returns the narrowed read, and
`scopeWrite` checks a write and returns its value. "The resolver" and "What a
resolver has to check" in the README have the code. Nothing checks that what
you return is scoped, so test every operation, `deleteMany` included.

- **Decide from `params.scope`,** never from `params.ctx` or the actor: a hook
  can replace those. Pass `params.ctx` on to any read you make, so it joins the
  transaction.
- **Refuse by throwing a `RuntimeException`** with an `httpStatus`. A plain
  `HttpException` becomes a 500.
- **Return a new object.** A read may not come back selecting more than it was
  handed, nor with `withDeleted` added on a governed entity.
- **Keep the resolver and all it injects singletons.** A call to a scoped
  entity whose resolver isn't attached is refused, not run unscoped
  (REPOSITORY-SEC-040).

<!-- reviewed: REPOSITORY-DEC-085 -->
<!-- explains: REPOSITORY-FEAT-021, REPOSITORY-OPT-001, REPOSITORY-OPT-002,
     REPOSITORY-OPT-011, REPOSITORY-OPT-014, REPOSITORY-OVR-002,
     REPOSITORY-OVR-003, REPOSITORY-SEC-038, REPOSITORY-SEC-040,
     REPOSITORY-SEC-041, REPOSITORY-SEC-043, REPOSITORY-SEC-044,
     REPOSITORY-SEC-045, REPOSITORY-SEC-046, REPOSITORY-SEC-047,
     REPOSITORY-SEC-048, REPOSITORY-SEC-049 -->
