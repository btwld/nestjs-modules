import { covers } from '@tsyche/assurance-ledger/covers';

import { Test, type TestingModule } from '@nestjs/testing';

import { CoreModule } from '@bitwild/nestjs-core';

import {
  WIDGET_TOKEN,
  WidgetEntityFixture,
  type WidgetFixture,
} from '../../__fixtures__/memory/activity.fixture.js';
import { type MemoryRepositoryFixture } from '../../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../../__fixtures__/memory/memory-repository.module.fixture.js';
import { RepositoryModule } from '../../repository.module.js';
import { getDynamicRepositoryToken } from '../../utils/get-dynamic-repository-token.js';
import { type OrderClause, SortOrder } from '../repository.types.js';
import { Where } from '../where.helpers.js';

const RED = Where.eq<WidgetFixture>('color', 'red');
const BY_NAME_DESC: OrderClause = [{ field: 'name', order: SortOrder.DESC }];

/** Each read's rows, as names, so a wrong row or order shows in the diff. */
const names = (rows: (WidgetFixture | null)[]): (string | undefined)[] =>
  rows.map((row) => row?.name);

describe('reading rows', () => {
  let moduleRef: TestingModule;
  let widgets: MemoryRepositoryFixture<WidgetFixture>;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        CoreModule.forRoot(),
        RepositoryModule.forRoot({
          adapters: [
            {
              adapter: MemoryRepositoryModuleFixture,
              entities: [{ key: WIDGET_TOKEN, entity: WidgetEntityFixture }],
            },
          ],
        }),
      ],
    }).compile();
    await moduleRef.init();
    widgets = moduleRef.get(getDynamicRepositoryToken(WIDGET_TOKEN));
    // Three red rows among four, stored out of name order; the blue one
    // sorts first, so a read that drops `where` returns it.
    await widgets.createMany([
      { id: 'w-1', name: 'a', color: 'red' },
      { id: 'w-2', name: 'e', color: 'blue' },
      { id: 'w-3', name: 'd', color: 'red' },
      { id: 'w-4', name: 'c', color: 'red' },
    ]);
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it(
    'find reads the rows where matches, sorted by order and paged by skip and take',
    covers('REPOSITORY-FEAT-008', async () => {
      const rows = await widgets.find({
        where: RED,
        order: BY_NAME_DESC,
        skip: 1,
        take: 1,
      });

      expect(names(rows)).toEqual(['c']);
    }),
  );

  it(
    'findOne reads the first row where matches, by order',
    covers('REPOSITORY-FEAT-008', async () => {
      const row = await widgets.findOne({ where: RED, order: BY_NAME_DESC });

      expect(names([row])).toEqual(['d']);
    }),
  );

  it(
    'findAndCount reads a page of the rows where matches, with the count of all of them',
    covers('REPOSITORY-FEAT-008', async () => {
      const [rows, total] = await widgets.findAndCount({
        where: RED,
        order: BY_NAME_DESC,
        skip: 1,
        take: 2,
      });

      expect([names(rows), total]).toEqual([['c', 'a'], 3]);
    }),
  );

  // The memory adapter's own filtering: a joined relation's rows are left out
  // by each adapter, shown in its conformance run.
  it(
    'reads soft-deleted rows only when withDeleted is set',
    covers('REPOSITORY-OPT-006', async () => {
      const [deleted] = await widgets.find({ where: Where.eq('name', 'a') });
      if (deleted) await widgets.softDelete({ ...deleted, dateDeleted: null });

      const live = await widgets.find({ where: RED, order: BY_NAME_DESC });
      const all = await widgets.find({
        where: RED,
        order: BY_NAME_DESC,
        withDeleted: true,
      });
      const counted = await widgets.count({ where: RED, withDeleted: true });

      expect([names(live), names(all), counted]).toEqual([
        ['d', 'c'],
        ['d', 'c', 'a'],
        3,
      ]);
    }),
  );

  it(
    'count counts the rows where matches, whatever page is asked for',
    covers('REPOSITORY-FEAT-008', async () => {
      await expect(
        widgets.count({ where: RED, skip: 1, take: 1 }),
      ).resolves.toBe(3);
    }),
  );
});
