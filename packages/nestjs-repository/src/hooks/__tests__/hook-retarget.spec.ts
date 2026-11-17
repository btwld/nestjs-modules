import { Test, type TestingModule } from '@nestjs/testing';

import { CoreModule, RuntimeException } from '@concepta/nestjs-core';

import {
  WIDGET_TOKEN,
  WidgetEntityFixture,
  type WidgetFixture,
} from '../../__fixtures__/memory/activity.fixture.js';
import { type MemoryRepositoryFixture } from '../../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../../__fixtures__/memory/memory-repository.module.fixture.js';
import { covers } from '../../manifest.covers.js';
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

/** Hands on one more row than a deleteMany names. */
@RepoHook()
class AddsRowHook {
  @BeforeDeleteMany() beforeDeleteMany(
    entities: WidgetFixture[],
  ): WidgetFixture[] {
    return [...entities, { id: OTHER, name: 'other', dateDeleted: null }];
  }
}

async function start(hook: typeof RetargetHook | typeof AddsRowHook): Promise<{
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
  const named = await widgets.create({ id: 'w-named', name: 'named' });
  await widgets.create({ id: OTHER, name: 'other' });
  return { moduleRef, widgets, named: { ...named, dateDeleted: null } };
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

  it(
    'is refused on deleteMany when it hands on more rows than were named',
    covers('REPOSITORY-SEC-003', async () => {
      const started = await start(AddsRowHook);
      moduleRef = started.moduleRef;
      const { widgets, named } = started;

      const error = await widgets
        .deleteMany([named])
        .catch((caught: unknown) => caught);

      expect(error).toBeInstanceOf(RuntimeException);
      if (error instanceof RuntimeException) {
        expect(error.fault).toBe('usage');
        expect(error.message).toBe(
          'Cannot write "Widget": its hooks changed how many rows it names',
        );
      }
      expect(widgets.stored.map(({ id }) => id)).toEqual(['w-named', OTHER]);
    }),
  );
});
