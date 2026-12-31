# Writing an adapter

Only for an ORM or database that no published adapter covers. Ask the user
first: it is a lot of work, and every check the repository makes rests on what
the adapter reports. The README's "Implementing a Repository" and "Testing Your
Adapter" have the details.

## What you write

- **A class extending `RepositoryAdapter`,** with its `metadata` and the
  protected `do*` methods, such as `doFind` and `doCreate`. Never override a
  public method: the checks live there, and an override skips them silently.
- **A module class implementing `RepositoryAdapterInterface`,** whose static
  `register(entities)` returns one provider per entity and the transaction
  factories (REPOSITORY-FEAT-019). `forRoot` calls it, binds each repository
  and registers the factories (REPOSITORY-INV-032).
- **Keep every provider a singleton.** Pass the repository its key and the
  optional `HookResolverService`, nothing more. The declarations of `forRoot`
  hold whatever the adapter does to the entries it is given
  (REPOSITORY-SEC-074).

## What it must do

- **Report every own column and declared relation, and nothing else,** each
  relation with its target's columns and the columns it is matched on
  (REPOSITORY-SEC-077). A missing one is refused as unknown. Applications read
  the same report as `repository.metadata` (REPOSITORY-FEAT-016).
- **Report a column's `kind` only when its declaration settles it:** `number`,
  `uuid` or `string`. Leave it out for a date, JSON, a list, or a decimal held
  as a string (REPOSITORY-FEAT-039).
- **Translate the query it is handed, exactly.** It has been checked, and
  nothing was added on the way (REPOSITORY-SEC-078).
- **Add nothing:** no eager loading unless `allowsEagerRelations` is set, no
  join nobody asked for, no count behind a field name (REPOSITORY-FEAT-007).
  Refuse what it can't translate.
- **Do each write as its name says, and return the stored row**
  (REPOSITORY-INV-033).
- **Count the entity's rows,** not those of a joined list (REPOSITORY-SEC-079).
- **Describe its database's errors** in `describeDatabaseError`, so they reach
  the caller as `REPOSITORY_DATABASE_ERROR`.
- **Say in `endsTransaction` which errors end the transaction,** such as a
  deadlock. Otherwise later calls in the run go on outside it.

## Prove it

Run the contract's own test suite, once per database
(REPOSITORY-FEAT-029, REPOSITORY-SLOT-001). Until it passes, the repository's
guarantees don't hold on the adapter.

```ts
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

import { runRepositoryConformance } from '@bitwild/nestjs-repository/conformance/adapter';

runRepositoryConformance(harness, {
  describe,
  it,
  beforeAll,
  afterAll,
  beforeEach,
});
```

- The harness maps each entity the suite needs to one of yours, says which
  optional capabilities the adapter supports, and empties the tables between
  cases.
- **`'refused'` is a fair answer for a capability,** such as relations. Don't
  imitate one the database lacks.
- To record which cases ran, wrap the runner's functions in
  `tagConformanceSections`. It hands you each case with its section's name
  (REPOSITORY-FEAT-038).

<!-- reviewed: REPOSITORY-DEC-085 -->
<!-- explains: REPOSITORY-FEAT-007, REPOSITORY-FEAT-016, REPOSITORY-FEAT-019,
     REPOSITORY-FEAT-029, REPOSITORY-FEAT-038, REPOSITORY-FEAT-039,
     REPOSITORY-INV-032, REPOSITORY-INV-033, REPOSITORY-SEC-074,
     REPOSITORY-SEC-077, REPOSITORY-SEC-078, REPOSITORY-SEC-079,
     REPOSITORY-SLOT-001 -->
