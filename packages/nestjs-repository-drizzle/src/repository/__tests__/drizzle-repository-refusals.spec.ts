import Database from 'better-sqlite3';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import {
  OrderBy,
  type RepositoryDeleteOneOptions,
  type RepositoryFindOptions,
  type RepositoryVersionGuardOptions,
  Where,
} from '@concepta/nestjs-repository';

import { DrizzleSqliteRepository } from '../../sqlite/drizzle-sqlite-repository.js';
import { buildMetadata } from '../drizzle-metadata.js';

const noteTable = sqliteTable('refusal_note', {
  id: integer().primaryKey(),
  name: text().notNull(),
  version: integer().notNull(),
});

class NoteEntity {
  declare id: number;
  declare name: string;
  declare version: number;
}

/** The adapter's own methods, past the repository's checks. */
class ProbeRepository extends DrizzleSqliteRepository<NoteEntity> {
  findRows(options: RepositoryFindOptions<NoteEntity>) {
    return this.doFind(options);
  }
  createOne(row: Partial<NoteEntity>) {
    return this.doCreate(row);
  }
  upsertOne(row: Partial<NoteEntity>) {
    return this.doUpsert(row);
  }
  deleteOne(
    row: NoteEntity,
    options?: RepositoryDeleteOneOptions &
      RepositoryVersionGuardOptions<NoteEntity>,
  ) {
    return this.doDelete(row, options);
  }
  softDeleteOne(row: NoteEntity) {
    return this.doSoftDelete(row);
  }
  restoreOne(row: NoteEntity) {
    return this.doRestore(row);
  }
}

/** A database whose insert hands back no row. */
class RowlessInsertRepository extends ProbeRepository {
  protected async insertRows() {
    return [];
  }
}

/** An entity whose table reports no primary key column. */
class KeylessRepository extends ProbeRepository {
  protected getPrimaryColumn() {
    return undefined;
  }
}

function openDatabase() {
  const db = drizzle({ client: new Database(':memory:') });
  db.run(sql`create table refusal_note (
    id integer primary key,
    name text not null,
    version integer not null
  )`);
  return db;
}

type Probe = new (
  options: ConstructorParameters<typeof ProbeRepository>[0],
) => ProbeRepository;

function probeOf(repositoryClass: Probe = ProbeRepository) {
  const db = openDatabase();
  const repository = new repositoryClass({
    entityKey: 'note',
    connection: 'default',
    db,
    table: noteTable,
    metadata: buildMetadata<NoteEntity>(
      { key: 'note', entity: NoteEntity, table: noteTable, version: 'version' },
      'default',
    ),
  });
  return { db, repository };
}

const note = (): NoteEntity =>
  Object.assign(new NoteEntity(), { id: 1, name: 'first', version: 1 });

// Each refusal's message names the entity key, never the class; its context
// holds both.
const refusal = (message: string) =>
  expect.objectContaining({
    message,
    context: expect.objectContaining({
      entityKey: 'note',
      entityName: 'NoteEntity',
    }),
  });

describe('DrizzleRepository refusals naming the entity', () => {
  it.for([
    {
      at: 'a where',
      options: { where: Where.rel('author', Where.eq('name', 'Ada')) },
    },
    { at: 'a join', options: { join: [{ relation: 'author' }] } },
    {
      at: 'an order',
      options: { order: [OrderBy.rel('author', OrderBy.asc('name'))] },
    },
  ])('refuses a relation reaching it in $at', async ({ options }) => {
    const { repository } = probeOf();

    await expect(repository.findRows(options)).rejects.toEqual(
      refusal('Relation "author" of "note" reached the Drizzle adapter'),
    );
  });

  it('refuses a create the database returns no row for', async () => {
    const { repository } = probeOf(RowlessInsertRepository);

    await expect(
      repository.createOne({ id: 1, name: 'first', version: 1 }),
    ).rejects.toEqual(refusal('Create of "note" returned no row'));
  });

  it('refuses an upsert the database returns no row for', async () => {
    const { repository } = probeOf(RowlessInsertRepository);

    await expect(repository.upsertOne(note())).rejects.toEqual(
      refusal('Upsert of "note" returned no row'),
    );
  });

  it('refuses a write of an entity with no primary key column', async () => {
    const { repository } = probeOf(KeylessRepository);

    await expect(repository.upsertOne(note())).rejects.toEqual(
      refusal('Cannot upsert "note": the entity has no primary key column'),
    );
  });

  it.for(['softDelete', 'restore'] as const)(
    'refuses %s of an entity with no remove date column',
    async (operation) => {
      const { repository } = probeOf();
      const write =
        operation === 'softDelete'
          ? repository.softDeleteOne(note())
          : repository.restoreOne(note());

      await expect(write).rejects.toEqual(
        refusal(
          `Cannot ${operation} "note": the entity has no remove date column`,
        ),
      );
    },
  );

  it('refuses a guarded delete of a row moved on since it was read', async () => {
    const { db, repository } = probeOf();
    db.insert(noteTable).values({ id: 1, name: 'first', version: 2 }).run();

    await expect(
      repository.deleteOne(note(), {
        versionGuard: { column: 'version', value: 1 },
      }),
    ).rejects.toEqual(
      refusal(
        'Update conflict on note: the record was modified by another request',
      ),
    );
    expect(db.select().from(noteTable).all()).toEqual([
      { id: 1, name: 'first', version: 2 },
    ]);
  });
});
