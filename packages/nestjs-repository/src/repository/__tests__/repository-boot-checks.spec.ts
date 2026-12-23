import { covers } from '@tsyche/assurance-ledger/covers';

import {
  type DynamicModule,
  Module,
  type PlainLiteralObject,
  type Type,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { targetColumnsFixture } from '../../__fixtures__/column-metadata.fixture.js';
import { MemoryRepositoryFixture } from '../../__fixtures__/memory/memory-repository.fixture.js';
import { RepositoryBootException } from '../../exceptions/repository-boot.exception.js';
import { RepositoryModule } from '../../repository.module.js';
import { getDynamicRepositoryToken } from '../../utils/get-dynamic-repository-token.js';
import { type RepositoryColumnMetadataInterface } from '../interfaces/repository-column-metadata.interface.js';
import { type RepositoryRelationMetadataInterface } from '../interfaces/repository-relation-metadata.interface.js';
import {
  checkColumnsAreNotRelations,
  checkForeignKeyColumns,
  checkNoAccessorColumns,
  checkSinglePrimaryKey,
} from '../repository-boot-checks.js';

/**
 * Lowercases its columns on assignment, into fields that are not columns:
 * the adapter writes another value, and a row it builds holds the fields.
 */
class AccountEntity {
  [key: string]: unknown;
  private stored = '';
  private owner = '';

  get email(): string {
    return this.stored;
  }
  set email(value: string) {
    this.stored = value.toLowerCase();
  }

  get ownerId(): string {
    return this.owner;
  }
  set ownerId(value: string) {
    this.owner = value.toLowerCase();
  }
}

class SubAccountEntity extends AccountEntity {}

class PlainAccountEntity {
  [key: string]: unknown;
  email = '';
  ownerId = '';
}

const owner = (from: string): RepositoryRelationMetadataInterface => ({
  name: 'owner',
  targetEntity: 'User',
  targetUrn: 'urn:memory:User',
  targetColumns: targetColumnsFixture('id'),
  cardinality: 'one',
  on: { from, to: 'id' },
  foreignKey: [{ from, to: 'id' }],
});

/** The first `primaries` columns are the primary key. */
const adapterFor = (
  type: Type<PlainLiteralObject>,
  columns: string[],
  relations: RepositoryRelationMetadataInterface[] = [],
  primaries = 1,
) =>
  new MemoryRepositoryFixture('accounts', {
    name: type.name,
    type,
    urn: `urn:memory:${type.name}`,
    columns: columns.map((name, index): RepositoryColumnMetadataInterface => ({
      name,
      isPrimary: index < primaries,
      isVersion: false,
      isRemoveDate: false,
    })),
    relations,
  });

describe(checkSinglePrimaryKey, () => {
  it(
    'refuses a composite primary key',
    covers('REPOSITORY-SEC-072', () => {
      expect(
        checkSinglePrimaryKey([
          adapterFor(PlainAccountEntity, ['email', 'ownerId'], [], 2),
        ]),
      ).toEqual([
        '"accounts" has a composite primary key (email, ownerId). Give it a ' +
          'single primary key column, and make the others unique together.',
      ]);
    }),
  );

  it('allows a single primary key column', () => {
    expect(
      checkSinglePrimaryKey([adapterFor(PlainAccountEntity, ['id', 'email'])]),
    ).toEqual([]);
  });

  it('allows an entity with no primary key column', () => {
    expect(
      checkSinglePrimaryKey([
        adapterFor(PlainAccountEntity, ['id', 'email'], [], 0),
      ]),
    ).toEqual([]);
  });
});

describe(checkNoAccessorColumns, () => {
  it(
    'refuses a primary key backed by a getter or setter',
    covers('REPOSITORY-SEC-072', () => {
      expect(
        checkNoAccessorColumns([adapterFor(AccountEntity, ['email', 'name'])]),
      ).toEqual([
        '"accounts" column "email" is a getter or setter on AccountEntity. ' +
          'Columns are read and written as plain properties; make "email" one.',
      ]);
    }),
  );

  it('refuses a foreign key backed by a getter or setter', () => {
    expect(
      checkNoAccessorColumns([
        adapterFor(AccountEntity, ['id', 'ownerId'], [owner('ownerId')]),
      ]),
    ).toEqual([expect.stringContaining('column "ownerId"')]);
  });

  it('refuses an accessor column inherited from a base class', () => {
    expect(
      checkNoAccessorColumns([adapterFor(SubAccountEntity, ['email'])]),
    ).toHaveLength(1);
  });

  it('refuses an accessor on a column that is not a key', () => {
    expect(
      checkNoAccessorColumns([adapterFor(AccountEntity, ['id', 'email'])]),
    ).toEqual([expect.stringContaining('column "email"')]);
  });

  it('allows columns that are plain properties', () => {
    expect(
      checkNoAccessorColumns([
        adapterFor(
          PlainAccountEntity,
          ['email', 'ownerId'],
          [owner('ownerId')],
        ),
      ]),
    ).toEqual([]);
  });
});

describe(checkForeignKeyColumns, () => {
  it('allows a foreign key with a column of its own', () => {
    expect(
      checkForeignKeyColumns([
        adapterFor(PlainAccountEntity, ['id', 'ownerId'], [owner('ownerId')]),
      ]),
    ).toEqual([]);
  });

  it(
    'refuses a foreign key held only by its relation property',
    covers('REPOSITORY-SEC-072', () => {
      expect(
        checkForeignKeyColumns([
          adapterFor(PlainAccountEntity, ['id'], [owner('owner')]),
        ]),
      ).toEqual([
        '"accounts" relation "owner" has no column of its own for its foreign ' +
          'key, so it can never be written. Declare the foreign key as a column.',
      ]);
    }),
  );

  it('refuses a composite foreign key missing one of its columns', () => {
    const composite: RepositoryRelationMetadataInterface = {
      ...owner('ownerId'),
      foreignKey: [
        { from: 'ownerId', to: 'id' },
        { from: 'ownerRegion', to: 'region' },
      ],
    };

    expect(
      checkForeignKeyColumns([
        adapterFor(PlainAccountEntity, ['id', 'ownerId'], [composite]),
      ]),
    ).toHaveLength(1);
  });

  it('allows relations with no foreign key on this side', () => {
    expect(
      checkForeignKeyColumns([
        adapterFor(
          PlainAccountEntity,
          ['id'],
          [
            {
              name: 'posts',
              targetEntity: 'Post',
              targetUrn: 'urn:memory:Post',
              targetColumns: targetColumnsFixture('id', 'accountId'),
              cardinality: 'many',
              on: { from: 'id', to: 'accountId' },
            },
            {
              name: 'profile',
              targetEntity: 'Profile',
              targetUrn: 'urn:memory:Profile',
              targetColumns: targetColumnsFixture('id', 'accountId'),
              cardinality: 'one',
              on: { from: 'id', to: 'accountId' },
            },
          ],
        ),
      ]),
    ).toEqual([]);
  });

  it('refuses a foreign key naming no column at all', () => {
    expect(
      checkForeignKeyColumns([
        adapterFor(PlainAccountEntity, ['id'], [owner('ownerId')]),
      ]),
    ).toHaveLength(1);
  });
});

describe(checkColumnsAreNotRelations, () => {
  it(
    'refuses a column carrying a relation name',
    covers('REPOSITORY-SEC-072', () => {
      expect(
        checkColumnsAreNotRelations([
          adapterFor(PlainAccountEntity, ['id', 'owner'], [owner('owner')]),
        ]),
      ).toEqual([
        '"accounts" relation "owner" is also reported as a column. The ' +
          'repository adapter must report a relation only as a relation.',
      ]);
    }),
  );

  it('allows a relation whose foreign key column has a name of its own', () => {
    expect(
      checkColumnsAreNotRelations([
        adapterFor(PlainAccountEntity, ['id', 'ownerId'], [owner('ownerId')]),
      ]),
    ).toEqual([]);
  });
});

describe('repository startup checks', () => {
  it.each([
    [
      'a composite primary key',
      () => adapterFor(PlainAccountEntity, ['email', 'ownerId'], [], 2),
    ],
    [
      'an accessor-backed primary key',
      () => adapterFor(AccountEntity, ['email']),
    ],
    [
      'an accessor-backed column that is not a key',
      () => adapterFor(AccountEntity, ['id', 'email']),
    ],
    [
      'a foreign key without a column',
      () => adapterFor(PlainAccountEntity, ['id'], [owner('owner')]),
    ],
    [
      'a column carrying a relation name',
      () =>
        adapterFor(
          PlainAccountEntity,
          ['id', 'ownerId', 'owner'],
          [owner('ownerId')],
        ),
    ],
  ])('refuse to start with %s', async (_case, adapter) => {
    @Module({})
    class AccountsAdapter {
      static register(): DynamicModule {
        return {
          module: AccountsAdapter,
          providers: [
            {
              provide: getDynamicRepositoryToken('accounts'),
              useFactory: adapter,
            },
          ],
        };
      }
    }

    await expect(
      Test.createTestingModule({
        imports: [
          RepositoryModule.forRoot({
            adapters: [
              {
                adapter: AccountsAdapter,
                entities: [{ key: 'accounts', entity: PlainAccountEntity }],
              },
            ],
          }),
        ],
      }).compile(),
    ).rejects.toThrow(RepositoryBootException);
  });
});
