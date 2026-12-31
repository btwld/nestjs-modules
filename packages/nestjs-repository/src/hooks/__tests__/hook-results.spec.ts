import { covers } from '@tsyche/assurance-ledger/covers';

import { type Type } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import { CoreModule } from '@bitwild/nestjs-core';

import {
  WIDGET_TOKEN,
  WidgetEntityFixture,
  type WidgetFixture,
} from '../../__fixtures__/memory/activity.fixture.js';
import { type MemoryRepositoryFixture } from '../../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../../__fixtures__/memory/memory-repository.module.fixture.js';
import { RepositoryQueryException } from '../../exceptions/repository-query.exception.js';
import { Where } from '../../repository/where.helpers.js';
import { RepositoryModule } from '../../repository.module.js';
import { getDynamicRepositoryToken } from '../../utils/get-dynamic-repository-token.js';
import {
  AfterCount,
  AfterCreate,
  AfterCreateMany,
  AfterDelete,
  AfterDeleteMany,
  AfterDestroy,
  AfterFind,
  AfterFindAndCount,
  AfterFindOne,
  AfterRead,
  AfterReplace,
  AfterRestore,
  AfterSoftDelete,
  AfterTransition,
  AfterUpdate,
  AfterUpsert,
  AfterWrite,
  BeforeCreateMany,
  BeforeDeleteMany,
  BeforeDestroy,
  BeforeWrite,
  RepoHook,
} from '../repository-hook.decorators.js';

type Widgets = MemoryRepositoryFixture<WidgetFixture>;

/** What the hook under test does; `undefined` while a test seeds its rows. */
const act: { on: ((payload: unknown) => unknown) | undefined } = {
  on: undefined,
};
const run = (payload: unknown): unknown => act.on?.(payload);

@RepoHook()
class AfterFindHook {
  @AfterFind() after(payload: unknown) {
    return run(payload);
  }
}
@RepoHook()
class AfterReadHook {
  @AfterRead() after(payload: unknown) {
    return run(payload);
  }
}
@RepoHook()
class AfterFindOneHook {
  @AfterFindOne() after(payload: unknown) {
    return run(payload);
  }
}
@RepoHook()
class AfterCountHook {
  @AfterCount() after(payload: unknown) {
    return run(payload);
  }
}
@RepoHook()
class AfterFindAndCountHook {
  @AfterFindAndCount() after(payload: unknown) {
    return run(payload);
  }
}
/** Two hooks on one operation: the second reverses what the first returns. */
@RepoHook()
class TwoAfterFindHook {
  @AfterFind() first(payload: unknown) {
    return run(payload);
  }
  @AfterFind() second(payload: WidgetFixture[]) {
    return [...payload].reverse();
  }
}
@RepoHook()
class BeforeCreateManyHook {
  @BeforeCreateMany() before(payload: unknown) {
    return run(payload);
  }
}
@RepoHook()
class BeforeWriteHook {
  @BeforeWrite() before(payload: unknown) {
    return run(payload);
  }
}
@RepoHook()
class AfterCreateManyHook {
  @AfterCreateMany() after(payload: unknown) {
    return run(payload);
  }
}
@RepoHook()
class AfterWriteHook {
  @AfterWrite() after(payload: unknown) {
    return run(payload);
  }
}
@RepoHook()
class BeforeDeleteManyHook {
  @BeforeDeleteMany() before(payload: unknown) {
    return run(payload);
  }
}
@RepoHook()
class BeforeDestroyHook {
  @BeforeDestroy() before(payload: unknown) {
    return run(payload);
  }
}
@RepoHook()
class AfterDeleteManyHook {
  @AfterDeleteMany() after(payload: unknown) {
    return run(payload);
  }
}
@RepoHook()
class AfterDestroyHook {
  @AfterDestroy() after(payload: unknown) {
    return run(payload);
  }
}
@RepoHook()
class AfterTransitionHook {
  @AfterTransition() after(payload: unknown) {
    return run(payload);
  }
}

/** The after hook each single-row operation has to itself. */
@RepoHook()
class AfterEachHook {
  @AfterCreate() create(payload: unknown) {
    return run(payload);
  }
  @AfterUpdate() update(payload: unknown) {
    return run(payload);
  }
  @AfterUpsert() upsert(payload: unknown) {
    return run(payload);
  }
  @AfterReplace() replace(payload: unknown) {
    return run(payload);
  }
  @AfterDelete() delete(payload: unknown) {
    return run(payload);
  }
  @AfterSoftDelete() softDelete(payload: unknown) {
    return run(payload);
  }
  @AfterRestore() restore(payload: unknown) {
    return run(payload);
  }
}

const without =
  (id: string) =>
  (payload: unknown): unknown =>
    Array.isArray(payload)
      ? payload.filter((row: WidgetFixture) => row.id !== id)
      : payload;

const row = (id: string): WidgetFixture => ({
  id,
  name: id,
  dateDeleted: null,
});

const idsOf = (rows: readonly WidgetFixture[]): string[] =>
  rows.map(({ id }) => id);

describe('what a repository hook returns', () => {
  let moduleRef: TestingModule;

  const start = async (hook: Type): Promise<Widgets> => {
    moduleRef = await Test.createTestingModule({
      imports: [
        CoreModule.forRoot(),
        RepositoryModule.forRoot({
          adapters: [
            {
              adapter: MemoryRepositoryModuleFixture,
              entities: [
                {
                  key: WIDGET_TOKEN,
                  entity: WidgetEntityFixture,
                  hooks: [hook],
                },
              ],
            },
          ],
        }),
      ],
      providers: [hook],
    }).compile();
    await moduleRef.init();
    return moduleRef.get(getDynamicRepositoryToken(WIDGET_TOKEN));
  };

  const seed = async (widgets: Widgets): Promise<WidgetFixture[]> => {
    const rows: WidgetFixture[] = [];
    for (const id of ['a', 'b', 'c']) rows.push(await widgets.create(row(id)));
    return rows;
  };

  afterEach(async () => {
    act.on = undefined;
    await moduleRef.close();
  });

  // The first row, one in the middle, and the last each fail differently
  // when a shorter list is laid over the original by position.
  const hidden: [string, string[]][] = [
    ['a', ['b', 'c']],
    ['b', ['a', 'c']],
    ['c', ['a', 'b']],
  ];
  const each = <T>(hooks: T[]): [T, string, string[]][] =>
    hooks.flatMap((hook) =>
      hidden.map(([id, rest]): [T, string, string[]] => [hook, id, rest]),
    );

  it.for(each([AfterFindHook, AfterReadHook]))(
    'hides from a find the row %o leaves out: %s',
    covers('REPOSITORY-INV-035', async ([hook, id, rest]) => {
      const widgets = await start(hook);
      await seed(widgets);
      act.on = without(id);

      expect(idsOf(await widgets.find())).toEqual(rest);
    }),
  );

  it.for(each([BeforeCreateManyHook, BeforeWriteHook]))(
    'keeps out of a createMany the row %o leaves out: %s',
    covers('REPOSITORY-INV-035', async ([hook, id, rest]) => {
      const widgets = await start(hook);
      act.on = without(id);

      const created = await widgets.createMany([row('a'), row('b'), row('c')]);

      expect(idsOf(created)).toEqual(rest);
      expect(idsOf(widgets.stored)).toEqual(rest);
    }),
  );

  it.for(each([AfterCreateManyHook, AfterWriteHook]))(
    'hides from a createMany’s result the row %o leaves out: %s',
    covers('REPOSITORY-INV-035', async ([hook, id, rest]) => {
      const widgets = await start(hook);
      act.on = without(id);

      const created = await widgets.createMany([row('a'), row('b'), row('c')]);

      expect(idsOf(created)).toEqual(rest);
      expect(idsOf(widgets.stored)).toEqual(['a', 'b', 'c']);
    }),
  );

  it.for(each([AfterDeleteManyHook, AfterDestroyHook]))(
    'hides from a deleteMany’s result the row %o leaves out: %s',
    covers('REPOSITORY-INV-035', async ([hook, id, rest]) => {
      const widgets = await start(hook);
      const rows = await seed(widgets);
      act.on = without(id);

      expect(idsOf(await widgets.deleteMany(rows))).toEqual(rest);
      expect(widgets.stored).toEqual([]);
    }),
  );

  it.for(each([BeforeDeleteManyHook, BeforeDestroyHook]))(
    'refuses a deleteMany when %o leaves a row out: %s',
    covers('REPOSITORY-SEC-003', async ([hook, id]) => {
      const widgets = await start(hook);
      const rows = await seed(widgets);
      act.on = without(id);

      await expect(widgets.deleteMany(rows)).rejects.toThrow(
        'Cannot write "widgets": its hooks changed how many rows it names',
      );
      expect(idsOf(widgets.stored)).toEqual(['a', 'b', 'c']);
    }),
  );

  const find = (widgets: Widgets) => widgets.find();
  const createMany = (widgets: Widgets) =>
    widgets.createMany([row('d'), row('e')]);
  const deleteMany = (widgets: Widgets) =>
    widgets.deleteMany([row('a'), row('b')]);
  const lists: [
    Type,
    (widgets: Widgets) => Promise<WidgetFixture[]>,
    string[],
  ][] = [
    [AfterFindHook, find, ['a', 'b', 'c']],
    [AfterReadHook, find, ['a', 'b', 'c']],
    [BeforeCreateManyHook, createMany, ['d', 'e']],
    [BeforeWriteHook, createMany, ['d', 'e']],
    [AfterCreateManyHook, createMany, ['d', 'e']],
    [AfterWriteHook, createMany, ['d', 'e']],
    [BeforeDeleteManyHook, deleteMany, ['a', 'b']],
    [BeforeDestroyHook, deleteMany, ['a', 'b']],
    [AfterDeleteManyHook, deleteMany, ['a', 'b']],
    [AfterDestroyHook, deleteMany, ['a', 'b']],
  ];

  it.for(lists)(
    'is refused where a list is expected and %o returns something else',
    covers('REPOSITORY-INV-035', async ([hook, call]) => {
      for (const returned of [null, { id: 'z' }, 'abc']) {
        const widgets = await start(hook);
        await seed(widgets);
        act.on = () => returned;

        const error = await call(widgets).catch((caught: unknown) => caught);

        expect(error).toBeInstanceOf(RepositoryQueryException);
        if (error instanceof RepositoryQueryException) {
          expect(error.fault).toBe('usage');
          expect(error.message).toBe(
            'A hook on the widgets repository must return a list',
          );
        }
        act.on = undefined;
        await moduleRef.close();
      }
      await start(hook);
    }),
  );

  it.for(lists)(
    'leaves a list as it was when %o returns nothing',
    covers('REPOSITORY-INV-035', async ([hook, call, ids]) => {
      const widgets = await start(hook);
      await seed(widgets);
      const seen: unknown[] = [];
      act.on = (payload) => {
        seen.push(payload);
        return undefined;
      };

      const rows = await call(widgets);

      expect(seen).toHaveLength(1);
      expect(idsOf(rows)).toEqual(ids);
    }),
  );

  it.for<[string, Type, (widgets: Widgets) => Promise<unknown>, unknown]>([
    [
      'findOne',
      AfterFindOneHook,
      (widgets) => widgets.findOne({ where: Where.eq('id', 'a') }),
      { id: 'masked' },
    ],
    [
      'findOne, from the catch-all',
      AfterReadHook,
      (widgets) => widgets.findOne({ where: Where.eq('id', 'a') }),
      { id: 'masked' },
    ],
    ['count', AfterCountHook, (widgets) => widgets.count(), 7],
    [
      'findAndCount',
      AfterFindAndCountHook,
      (widgets) => widgets.findAndCount(),
      [[{ id: 'masked' }], 1],
    ],
  ])(
    'is what a %s gives its caller',
    covers('REPOSITORY-INV-035', async ([, hook, call, returned]) => {
      const widgets = await start(hook);
      await seed(widgets);
      act.on = () => returned;

      expect(await call(widgets)).toBe(returned);
    }),
  );

  it(
    'is handed to the next hook on the same operation',
    covers('REPOSITORY-INV-035', async () => {
      const widgets = await start(TwoAfterFindHook);
      await seed(widgets);
      act.on = without('a');

      expect(idsOf(await widgets.find())).toEqual(['c', 'b']);
    }),
  );

  it.for([
    { name: 'adds a row in place', change: (rows: unknown[]) => rows.push({}) },
    { name: 'takes one out in place', change: (rows: unknown[]) => rows.pop() },
  ])(
    'refuses a deleteMany when a hook $name',
    covers('REPOSITORY-SEC-003', async ({ change }) => {
      const widgets = await start(BeforeDestroyHook);
      const rows = await seed(widgets);
      act.on = (payload) => {
        if (Array.isArray(payload)) change(payload);
        return undefined;
      };

      await expect(widgets.deleteMany([...rows])).rejects.toThrow(
        'its hooks changed how many rows it names',
      );
      expect(idsOf(widgets.stored)).toEqual(['a', 'b', 'c']);
    }),
  );

  it(
    'does not change which rows a deleteMany names when it returns as many',
    covers('REPOSITORY-SEC-003', async () => {
      const widgets = await start(BeforeDestroyHook);
      const [a = row('a'), b = row('b'), c = row('c')] = await seed(widgets);
      act.on = () => [a, c];

      await widgets.deleteMany([a, b]);

      expect(idsOf(widgets.stored)).toEqual(['c']);
    }),
  );

  // Each one-row operation, with the catch-all after hook that covers it.
  const single: [
    string,
    Type,
    (widgets: Widgets, a: WidgetFixture) => Promise<WidgetFixture>,
  ][] = [
    ['create', AfterWriteHook, (widgets) => widgets.create(row('d'))],
    [
      'update',
      AfterWriteHook,
      (widgets, a) => widgets.update(a, { name: 'new' }),
    ],
    [
      'upsert',
      AfterWriteHook,
      (widgets) => widgets.upsert({ id: 'a', name: 'new' }),
    ],
    [
      'replace',
      AfterWriteHook,
      (widgets, a) => widgets.replace(a, { id: 'a', name: 'new' }),
    ],
    ['delete', AfterDestroyHook, (widgets, a) => widgets.delete(a)],
    ['softDelete', AfterTransitionHook, (widgets, a) => widgets.softDelete(a)],
    [
      'restore',
      AfterTransitionHook,
      async (widgets, a) => {
        const { on } = act;
        act.on = undefined;
        const deleted = await widgets.softDelete(a);
        act.on = on;
        return widgets.restore(deleted);
      },
    ],
  ];
  const own = single.map(([op, , call]): (typeof single)[number] => [
    op,
    AfterEachHook,
    call,
  ]);

  it.for([...own, ...single])(
    'is what a %s gives its caller, from %o',
    covers('REPOSITORY-INV-035', async ([, hook, call]) => {
      const widgets = await start(hook);
      const [a = row('a')] = await seed(widgets);
      const masked = { id: 'masked' };
      act.on = () => masked;

      expect(await call(widgets, a)).toBe(masked);
    }),
  );

  it.for([...own, ...single])(
    'leaves the result of a %s as it was when %o returns nothing',
    covers('REPOSITORY-INV-035', async ([op, hook, call]) => {
      for (const nothing of [undefined, null]) {
        const widgets = await start(hook);
        const [a = row('a')] = await seed(widgets);
        const seen: unknown[] = [];
        act.on = (payload) => {
          seen.push(payload);
          return nothing;
        };

        const result = await call(widgets, a);

        expect(seen).toEqual([result]);
        expect(result.id).toBe(op === 'create' ? 'd' : 'a');
        act.on = undefined;
        await moduleRef.close();
      }
      await start(hook);
    }),
  );
});
