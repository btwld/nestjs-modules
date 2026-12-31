import { covers } from '@tsyche/assurance-ledger/covers';

import { Test, type TestingModule } from '@nestjs/testing';

import { CoreModule, RuntimeException } from '@bitwild/nestjs-core';

import {
  WIDGET_TOKEN,
  WidgetEntityFixture,
  type WidgetFixture,
} from '../../__fixtures__/memory/activity.fixture.js';
import { type MemoryRepositoryFixture } from '../../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../../__fixtures__/memory/memory-repository.module.fixture.js';
import { expectNamedByKey } from '../../__fixtures__/message-sending-filter.fixture.js';
import { PrimaryKeyImmutableException } from '../../exceptions/primary-key-immutable.exception.js';
import { RepositoryModule } from '../../repository.module.js';
import { getDynamicRepositoryToken } from '../../utils/get-dynamic-repository-token.js';
import {
  BeforeDelete,
  BeforeDeleteMany,
  BeforeRestore,
  BeforeSoftDelete,
  RepoHook,
} from '../repository-hook.decorators.js';

/** The row each delete-family hook tries to hand on instead of the one named. */
const OTHER = 'w-other';

/** Hands on another row than the one each delete-family call names. */
@RepoHook()
class RetargetHook {
  @BeforeDelete() beforeDelete(entity: WidgetFixture): WidgetFixture {
    return { ...entity, id: OTHER };
  }
  @BeforeDeleteMany() beforeDeleteMany(
    entities: WidgetFixture[],
  ): WidgetFixture[] {
    return entities.map((entity) => ({ ...entity, id: OTHER }));
  }
  @BeforeSoftDelete() beforeSoftDelete(entity: WidgetFixture): WidgetFixture {
    return { ...entity, id: OTHER };
  }
  @BeforeRestore() beforeRestore(entity: WidgetFixture): WidgetFixture {
    return { ...entity, id: OTHER };
  }
}

/**
 * Set while `start()` seeds soft-deleted rows, which it soft deletes through
 * the repository, so the hook under test acts only on the call under test.
 */
const seeding = { now: false };

/** Changes the key of the row each delete-family call names, in place. */
@RepoHook()
class MutatesKeyHook {
  @BeforeDelete() beforeDelete(entity: WidgetFixture): void {
    entity.id = OTHER;
  }
  @BeforeDeleteMany() beforeDeleteMany(entities: WidgetFixture[]): void {
    for (const entity of entities) entity.id = OTHER;
  }
  @BeforeSoftDelete() beforeSoftDelete(entity: WidgetFixture): void {
    if (!seeding.now) entity.id = OTHER;
  }
  @BeforeRestore() beforeRestore(entity: WidgetFixture): void {
    entity.id = OTHER;
  }
}

/** Hands on a key for a named row that holds none. */
@RepoHook()
class SuppliesKeyHook {
  @BeforeDelete() beforeDelete(entity: WidgetFixture): WidgetFixture {
    return { ...entity, id: OTHER };
  }
  @BeforeDeleteMany() beforeDeleteMany(
    entities: WidgetFixture[],
  ): WidgetFixture[] {
    return entities.map((entity) => ({ ...entity, id: OTHER }));
  }
  @BeforeSoftDelete() beforeSoftDelete(entity: WidgetFixture): WidgetFixture {
    return { ...entity, id: OTHER };
  }
  @BeforeRestore() beforeRestore(entity: WidgetFixture): WidgetFixture {
    return { ...entity, id: OTHER };
  }
}

/** Hands on one more row than a deleteMany names. */
@RepoHook()
class AddsRowHook {
  @BeforeDeleteMany() beforeDeleteMany(
    entities: WidgetFixture[],
  ): WidgetFixture[] {
    return [...entities, { id: OTHER, name: 'other', dateDeleted: null }];
  }
}

/** Takes a row out of the array a deleteMany hands it. */
@RepoHook()
class RemovesRowHook {
  @BeforeDeleteMany() beforeDeleteMany(entities: WidgetFixture[]): void {
    entities.pop();
  }
}

/** Returns one row fewer than a deleteMany names. */
@RepoHook()
class LeavesRowOutHook {
  @BeforeDeleteMany() beforeDeleteMany(
    entities: WidgetFixture[],
  ): WidgetFixture[] {
    return entities.slice(0, -1);
  }
}

async function start(
  hook:
    | typeof RetargetHook
    | typeof MutatesKeyHook
    | typeof SuppliesKeyHook
    | typeof AddsRowHook
    | typeof RemovesRowHook
    | typeof LeavesRowOutHook,
  deleted = false,
): Promise<{
  moduleRef: TestingModule;
  widgets: MemoryRepositoryFixture<WidgetFixture>;
  named: WidgetFixture;
}> {
  const moduleRef = await Test.createTestingModule({
    imports: [
      CoreModule.forRoot(),
      RepositoryModule.forRoot({
        adapters: [
          {
            adapter: MemoryRepositoryModuleFixture,
            entities: [
              { key: WIDGET_TOKEN, entity: WidgetEntityFixture, hooks: [hook] },
            ],
          },
        ],
      }),
    ],
    providers: [hook],
  }).compile();
  await moduleRef.init();
  const widgets: MemoryRepositoryFixture<WidgetFixture> = moduleRef.get(
    getDynamicRepositoryToken(WIDGET_TOKEN),
  );
  // Created live, then soft deleted: only softDelete sets the delete date.
  let named = await widgets.create({ id: 'w-named', name: 'named' });
  const other = await widgets.create({ id: OTHER, name: 'other' });
  if (deleted) {
    seeding.now = true;
    try {
      named = await widgets.softDelete(named);
      await widgets.softDelete(other);
    } finally {
      seeding.now = false;
    }
  }
  return { moduleRef, widgets, named };
}

describe('a delete-family hook handing on another row', () => {
  let moduleRef: TestingModule | undefined;

  afterEach(async () => {
    await moduleRef?.close();
    moduleRef = undefined;
  });

  // Each row's id, and whether it is soft deleted, after the call.
  it.for<
    [
      string,
      (
        widgets: MemoryRepositoryFixture<WidgetFixture>,
        named: WidgetFixture,
      ) => Promise<unknown>,
      [string, boolean][],
    ]
  >([
    ['delete', (widgets, named) => widgets.delete(named), [[OTHER, false]]],
    [
      'deleteMany',
      (widgets, named) => widgets.deleteMany([named]),
      [[OTHER, false]],
    ],
    [
      'softDelete',
      (widgets, named) => widgets.softDelete(named),
      [
        ['w-named', true],
        [OTHER, false],
      ],
    ],
    [
      'restore',
      async (widgets, named) => {
        const [other] = await widgets.find({ withDeleted: true, skip: 1 });
        if (other) await widgets.softDelete({ ...other, dateDeleted: null });
        return widgets.restore(await widgets.softDelete(named));
      },
      [
        ['w-named', false],
        [OTHER, true],
      ],
    ],
  ])(
    'acts on the row %s names, whatever key its hook hands on',
    covers('REPOSITORY-SEC-003', async ([_op, write, rows]) => {
      const started = await start(RetargetHook);
      moduleRef = started.moduleRef;
      const { widgets, named } = started;

      await write(widgets, named);

      expect(
        widgets.stored.map(({ id, dateDeleted }) => [id, dateDeleted != null]),
      ).toEqual(rows);
    }),
  );

  // A soft-deleted named row for restore, a live one for the rest.
  const calls: [
    string,
    (
      widgets: MemoryRepositoryFixture<WidgetFixture>,
      named: WidgetFixture,
    ) => Promise<unknown>,
  ][] = [
    ['delete', (widgets, named) => widgets.delete(named)],
    ['deleteMany', (widgets, named) => widgets.deleteMany([named])],
    ['softDelete', (widgets, named) => widgets.softDelete(named)],
    ['restore', (widgets, named) => widgets.restore(named)],
  ];

  it.for(calls)(
    'is refused on %s when it changes the named row’s key in place',
    covers('REPOSITORY-SEC-003', async ([op, write]) => {
      const started = await start(MutatesKeyHook, op === 'restore');
      moduleRef = started.moduleRef;
      const { widgets, named } = started;
      const before = widgets.stored.map(({ id, dateDeleted }) => [
        id,
        dateDeleted != null,
      ]);

      await expect(write(widgets, { ...named })).rejects.toThrow(
        PrimaryKeyImmutableException,
      );

      expect(
        widgets.stored.map(({ id, dateDeleted }) => [id, dateDeleted != null]),
      ).toEqual(before);
    }),
  );

  it.for(calls)(
    'is refused on %s when it supplies a key the named row lacks',
    covers('REPOSITORY-SEC-003', async ([op, write]) => {
      const started = await start(SuppliesKeyHook, op === 'restore');
      moduleRef = started.moduleRef;
      const { widgets } = started;
      const keyless = { ...started.named };
      Reflect.deleteProperty(keyless, 'id');
      const before = widgets.stored.map(({ id, dateDeleted }) => [
        id,
        dateDeleted != null,
      ]);

      // A deleteMany's hooks merge into each row it names, so the key they
      // supply is not kept: the row is refused as naming no row.
      await expect(write(widgets, keyless)).rejects.toThrow(
        op === 'deleteMany'
          ? 'Cannot deleteMany "widgets": the row passed holds no "id"'
          : PrimaryKeyImmutableException,
      );

      expect(
        widgets.stored.map(({ id, dateDeleted }) => [id, dateDeleted != null]),
      ).toEqual(before);
    }),
  );

  it.for(calls)(
    'is refused on %s when it sets a key in place on a row that lacks one',
    covers('REPOSITORY-SEC-003', async ([op, write]) => {
      const started = await start(MutatesKeyHook, op === 'restore');
      moduleRef = started.moduleRef;
      const { widgets } = started;
      const keyless = { ...started.named };
      Reflect.deleteProperty(keyless, 'id');
      const before = [...widgets.stored];

      await expect(write(widgets, keyless)).rejects.toThrow(
        PrimaryKeyImmutableException,
      );

      expect(widgets.stored).toEqual(before);
    }),
  );

  it.for([
    { name: 'returns more rows than were named', hook: AddsRowHook, rows: 1 },
    { name: 'returns fewer rows', hook: LeavesRowOutHook, rows: 2 },
    { name: 'takes a row out in place', hook: RemovesRowHook, rows: 2 },
  ])(
    'is refused on deleteMany when it $name',
    covers('REPOSITORY-SEC-003', async ({ hook, rows }) => {
      const started = await start(hook);
      moduleRef = started.moduleRef;
      const { widgets } = started;

      const error = await widgets
        .deleteMany(widgets.stored.slice(0, rows))
        .catch((caught: unknown) => caught);

      expect(error).toBeInstanceOf(RuntimeException);
      if (error instanceof RuntimeException) {
        expect(error.fault).toBe('usage');
        expect(error.message).toBe(
          'Cannot write "widgets": its hooks changed how many rows it names',
        );
      }
      expectNamedByKey(error, WIDGET_TOKEN, 'Widget');
      expect(widgets.stored.map(({ id }) => id)).toEqual(['w-named', OTHER]);
    }),
  );
});
