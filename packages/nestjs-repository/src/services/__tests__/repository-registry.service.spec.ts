import { covers } from '@tsyche/assurance-ledger/covers';

import {
  Module,
  DynamicModule,
  Injectable,
  type PlainLiteralObject,
  Scope,
} from '@nestjs/common';
import { LazyModuleLoader } from '@nestjs/core';
import { Test } from '@nestjs/testing';

import { CoreModule } from '@concepta/nestjs-core';

import {
  actorCtx,
  allow,
  AuthorityFixture,
} from '../../__fixtures__/memory/authority.fixture.js';
import { MemoryRepositoryFixture } from '../../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../../__fixtures__/memory/memory-repository.module.fixture.js';
import {
  NoteEntityFixture,
  PET_METADATA,
  PetEntityFixture,
} from '../../__fixtures__/memory/pet-note.fixture.js';
import { AuthorityBootException } from '../../authority/exceptions/authority-boot.exception.js';
import { InjectDynamicRepository } from '../../decorators/inject-dynamic-repository.decorator.js';
import { RepositoryBootException } from '../../exceptions/repository-boot.exception.js';
import { RepositoryDuplicateKeyException } from '../../exceptions/repository-duplicate-key.exception.js';
import { RepositoryDuplicateUrnException } from '../../exceptions/repository-duplicate-urn.exception.js';
import { type DynamicRepositoryModule } from '../../interfaces/repository-module.interface.js';
import { type RepositoryProviderOptions } from '../../interfaces/repository-provider-options.interface.js';
import { RepositoryModule } from '../../repository.module.js';
import { getDynamicRepositoryToken } from '../../utils/get-dynamic-repository-token.js';
import {
  REPOSITORY_REGISTRY,
  RepositoryRegistryService,
} from '../repository-registry.service.js';

// Mock entity classes
class UserEntity {}
class OrderEntity {}
class DuplicateUserEntity {}

// Mock adapter: an in-memory repository per entry, each reading its own rows
@Module({})
class MockRepositoryModule {
  static register(entities: RepositoryProviderOptions[]): DynamicModule {
    return {
      module: MockRepositoryModule,
      providers: entities.map(({ key, entity }) => ({
        provide: getDynamicRepositoryToken(key),
        useFactory: () =>
          new MemoryRepositoryFixture<PlainLiteralObject>(key, {
            name: entity.name,
            type: entity,
            urn: `urn:mock:${key}`,
            columns: [
              {
                name: 'id',
                isPrimary: true,
                isRemoveDate: false,
                isVersion: false,
              },
            ],
          }),
      })),
    };
  }
}

const mockRoot = (
  entities: RepositoryProviderOptions[],
): ReturnType<typeof RepositoryModule.forRoot> =>
  RepositoryModule.forRoot({
    adapters: [{ adapter: MockRepositoryModule, entities }],
  });

const memoryRoot = (
  entities: RepositoryProviderOptions[],
): ReturnType<typeof RepositoryModule.forRoot> =>
  RepositoryModule.forRoot({
    adapters: [{ adapter: MemoryRepositoryModuleFixture, entities }],
  });

describe('RepositoryRegistryService', () => {
  it('should allow unique keys', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        mockRoot([
          { key: 'users', entity: UserEntity },
          { key: 'orders', entity: OrderEntity },
        ]),
      ],
    }).compile();

    await moduleRef.close();
  });

  it(
    'should throw on a key registered by two adapters',
    covers('REPOSITORY-SEC-067', () => {
      expect(() =>
        RepositoryModule.forRoot({
          adapters: [
            {
              adapter: MemoryRepositoryModuleFixture,
              entities: [{ key: 'users', entity: UserEntity }],
            },
            {
              adapter: MockRepositoryModule,
              entities: [{ key: 'users', entity: DuplicateUserEntity }],
            },
          ],
        }),
      ).toThrow(
        new RepositoryDuplicateKeyException([
          {
            key: 'users',
            existing: 'UserEntity',
            attempted: 'DuplicateUserEntity',
          },
        ]),
      );
    }),
  );

  it(
    'should throw on duplicate keys',
    covers('REPOSITORY-SEC-067', () => {
      expect(() =>
        mockRoot([
          { key: 'users', entity: UserEntity },
          { key: 'users', entity: DuplicateUserEntity },
        ]),
      ).toThrow(
        new RepositoryDuplicateKeyException([
          {
            key: 'users',
            existing: 'UserEntity',
            attempted: 'DuplicateUserEntity',
          },
        ]),
      );
    }),
  );

  it(
    'should throw when two keys register the same rows',
    covers('REPOSITORY-SEC-068', async () => {
      await expect(
        Test.createTestingModule({
          imports: [
            memoryRoot([
              { key: 'pets', entity: PetEntityFixture },
              { key: 'pets-admin', entity: PetEntityFixture },
            ]),
          ],
        }).compile(),
      ).rejects.toThrow(
        new RepositoryDuplicateUrnException([
          { urn: 'urn:memory:Pet', existing: 'pets', attempted: 'pets-admin' },
        ]),
      );
    }),
  );

  it('should throw when another entity class registers the same rows', async () => {
    class PetViewEntity extends PetEntityFixture {}

    @Module({})
    class SharedRowsModule {
      static register(entities: RepositoryProviderOptions[]): DynamicModule {
        return {
          module: SharedRowsModule,
          providers: entities.map(({ key }) => ({
            provide: getDynamicRepositoryToken(key),
            useFactory: () =>
              new MemoryRepositoryFixture(key, {
                ...PET_METADATA,
                name: 'PetView',
                type: PetViewEntity,
              }),
          })),
        };
      }
    }

    await expect(
      Test.createTestingModule({
        imports: [
          RepositoryModule.forRoot({
            adapters: [
              {
                adapter: MemoryRepositoryModuleFixture,
                entities: [{ key: 'pets', entity: PetEntityFixture }],
              },
              {
                adapter: SharedRowsModule,
                entities: [{ key: 'pet-views', entity: PetViewEntity }],
              },
            ],
          }),
        ],
      }).compile(),
    ).rejects.toThrow(
      new RepositoryDuplicateUrnException([
        { urn: 'urn:memory:Pet', existing: 'pets', attempted: 'pet-views' },
      ]),
    );
  });

  it('should allow different rows registered under different keys', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        memoryRoot([
          { key: 'pets', entity: PetEntityFixture },
          { key: 'notes', entity: NoteEntityFixture },
        ]),
      ],
    }).compile();

    await moduleRef.close();
  });

  it('should look up registry item by URN', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        mockRoot([
          { key: 'users', entity: UserEntity },
          { key: 'orders', entity: OrderEntity },
        ]),
      ],
    }).compile();

    const registry =
      moduleRef.get<RepositoryRegistryService>(REPOSITORY_REGISTRY);

    const userItem = registry.getByUrn('urn:mock:users');
    expect(userItem).toEqual({
      key: 'users',
      entityName: 'UserEntity',
      urn: 'urn:mock:users',
      adapter: moduleRef.get(getDynamicRepositoryToken('users')),
    });

    const orderItem = registry.getByUrn('urn:mock:orders');
    expect(orderItem).toEqual({
      key: 'orders',
      entityName: 'OrderEntity',
      urn: 'urn:mock:orders',
      adapter: moduleRef.get(getDynamicRepositoryToken('orders')),
    });

    expect(registry.getByUrn('urn:mock:invoices')).toBeUndefined();

    await moduleRef.close();
  });

  it('should look up every registry item with an entity name', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        mockRoot([
          { key: 'users', entity: UserEntity },
          { key: 'archivedUsers', entity: UserEntity },
          { key: 'orders', entity: OrderEntity },
        ]),
      ],
    }).compile();

    const registry =
      moduleRef.get<RepositoryRegistryService>(REPOSITORY_REGISTRY);

    expect(
      registry.getByEntityName('UserEntity').map(({ key }) => key),
    ).toEqual(['users', 'archivedUsers']);
    expect(registry.getByEntityName('InvoiceEntity')).toEqual([]);

    await moduleRef.close();
  });

  it(
    'should throw when an adapter registers something other than a RepositoryAdapter',
    covers(['REPOSITORY-SEC-071', 'REPOSITORY-FEAT-019.proposal'], async () => {
      @Module({})
      class RawAdapter {
        static register(entities: RepositoryProviderOptions[]): DynamicModule {
          return {
            module: RawAdapter,
            providers: entities.map(({ key }) => ({
              provide: getDynamicRepositoryToken(key),
              useValue: { find: async () => [] },
            })),
          };
        }
      }

      await expect(
        Test.createTestingModule({
          imports: [
            RepositoryModule.forRoot({
              adapters: [
                {
                  adapter: RawAdapter,
                  entities: [{ key: 'users', entity: UserEntity }],
                },
              ],
            }),
          ],
        }).compile(),
      ).rejects.toThrow(
        new RepositoryBootException([
          'Adapter "RawAdapter" registered "users" with a repository that does ' +
            'not extend RepositoryAdapter.',
        ]),
      );
    }),
  );

  it(
    'should throw when one adapter is listed twice',
    covers('REPOSITORY-SEC-071', () => {
      expect(() =>
        RepositoryModule.forRoot({
          adapters: [
            {
              adapter: MemoryRepositoryModuleFixture,
              entities: [{ key: 'pets', entity: PetEntityFixture }],
            },
            {
              adapter: MemoryRepositoryModuleFixture,
              entities: [{ key: 'notes', entity: NoteEntityFixture }],
            },
          ],
        }),
      ).toThrow(
        'Adapter "MemoryRepositoryModuleFixture" is listed more than once',
      );
    }),
  );

  it(
    'should throw at init when a transaction factory depends on something request-scoped',
    covers('REPOSITORY-INV-034', async () => {
      @Injectable({ scope: Scope.REQUEST })
      class PerRequestConnection {}

      const adapter = {
        name: 'PerRequestTxAdapter',
        register: (
          entities: RepositoryProviderOptions[],
        ): DynamicRepositoryModule => {
          const { providers = [] } = MockRepositoryModule.register(entities);
          return {
            module: MockRepositoryModule,
            providers: [...providers, PerRequestConnection],
            transactionFactories: [
              {
                key: 'per-request:default',
                inject: [PerRequestConnection],
                useFactory: () => ({
                  create: () => {
                    throw new Error('never started');
                  },
                }),
              },
            ],
          };
        },
      };

      const moduleRef = await Test.createTestingModule({
        imports: [
          RepositoryModule.forRoot({
            adapters: [
              { adapter, entities: [{ key: 'users', entity: UserEntity }] },
            ],
          }),
        ],
      }).compile();

      await expect(moduleRef.init()).rejects.toThrow(
        'The transaction factory "per-request:default" was never registered',
      );
    }),
  );

  it(
    'should throw when two adapters register one transaction key',
    covers('REPOSITORY-INV-021', () => {
      const sharedKeyAdapter = (name: string) => ({
        name,
        register: (): DynamicRepositoryModule => ({
          module: MockRepositoryModule,
          transactionFactories: [
            {
              key: 'shared:default',
              inject: [],
              useFactory: () => ({
                create: () => {
                  throw new Error('never started');
                },
              }),
            },
          ],
        }),
      });

      expect(() =>
        RepositoryModule.forRoot({
          adapters: [
            {
              adapter: sharedKeyAdapter('FirstAdapter'),
              entities: [{ key: 'users', entity: UserEntity }],
            },
            {
              adapter: sharedKeyAdapter('SecondAdapter'),
              entities: [{ key: 'orders', entity: OrderEntity }],
            },
          ],
        }),
      ).toThrow(
        'Transaction key "shared:default" is registered by more than one adapter',
      );
    }),
  );

  it(
    'should throw when forRoot is imported more than once',
    covers('REPOSITORY-SEC-071', async () => {
      @Module({
        imports: [memoryRoot([{ key: 'notes', entity: NoteEntityFixture }])],
      })
      class NotesModule {}

      await expect(
        Test.createTestingModule({
          imports: [
            memoryRoot([{ key: 'pets', entity: PetEntityFixture }]),
            NotesModule,
          ],
        }).compile(),
      ).rejects.toThrow(
        'RepositoryModule.forRoot() is imported more than once',
      );
    }),
  );
});

describe('RepositoryModule.forRoot entity options', () => {
  interface CollectionOptions extends RepositoryProviderOptions {
    collection?: string;
  }

  interface CollectionAdapterOptions {
    shard?: string;
  }

  @Module({})
  class CollectionAdapter {
    static received?: CollectionAdapterOptions;

    static register(
      _entities: CollectionOptions[],
      options?: CollectionAdapterOptions,
    ): DynamicModule {
      CollectionAdapter.received = options;
      return { module: CollectionAdapter };
    }
  }

  it('hands the adapter its own options', () => {
    RepositoryModule.forRoot({
      adapters: [
        {
          adapter: CollectionAdapter,
          entities: [{ key: 'pets', entity: PetEntityFixture }],
          options: { shard: 'a' },
        },
      ],
    });

    expect(CollectionAdapter.received).toEqual({ shard: 'a' });
  });

  it('refuses a misspelled adapter option at compile time', () => {
    RepositoryModule.forRoot({
      adapters: [
        {
          adapter: CollectionAdapter,
          entities: [{ key: 'pets', entity: PetEntityFixture }],
          // @ts-expect-error `shrd` is not a CollectionAdapter option
          options: { shrd: 'a' },
        },
      ],
    });
  });

  it('refuses options for an adapter that takes none at compile time', () => {
    RepositoryModule.forRoot({
      adapters: [
        {
          adapter: MemoryRepositoryModuleFixture,
          entities: [{ key: 'pets', entity: PetEntityFixture }],
          // @ts-expect-error MemoryRepositoryModuleFixture takes no options
          options: { shard: 'a' },
        },
      ],
    });
  });

  it("accepts each adapter's own options", () => {
    expect(() =>
      RepositoryModule.forRoot({
        adapters: [
          {
            adapter: CollectionAdapter,
            entities: [
              { key: 'pets', entity: PetEntityFixture, collection: 'p' },
            ],
          },
          {
            adapter: MemoryRepositoryModuleFixture,
            entities: [{ key: 'notes', entity: NoteEntityFixture }],
          },
        ],
      }),
    ).not.toThrow();
  });

  it('refuses a misspelled option at compile time', () => {
    RepositoryModule.forRoot({
      adapters: [
        {
          adapter: MemoryRepositoryModuleFixture,
          entities: [
            {
              key: 'pets',
              entity: PetEntityFixture,
              // @ts-expect-error `writePolcy` is not an option
              writePolcy: { access: 'mutable' },
            },
          ],
        },
      ],
    });
  });

  it("refuses another adapter's option at compile time", () => {
    RepositoryModule.forRoot({
      adapters: [
        {
          adapter: CollectionAdapter,
          entities: [{ key: 'pets', entity: PetEntityFixture }],
        },
        {
          adapter: MemoryRepositoryModuleFixture,
          entities: [
            // @ts-expect-error `collection` belongs to CollectionAdapter
            { key: 'notes', entity: NoteEntityFixture, collection: 'n' },
          ],
        },
      ],
    });
  });
});

describe('RepositoryModule.forFeature', () => {
  @Injectable()
  class PetsService {
    constructor(
      @InjectDynamicRepository('pets')
      readonly pets: MemoryRepositoryFixture<PlainLiteralObject>,
    ) {}
  }

  it('hands out the repository registered in forRoot', async () => {
    @Module({
      imports: [RepositoryModule.forFeature(['pets'])],
      providers: [PetsService],
    })
    class PetsModule {}

    const moduleRef = await Test.createTestingModule({
      imports: [
        memoryRoot([{ key: 'pets', entity: PetEntityFixture }]),
        PetsModule,
      ],
    }).compile();

    expect(moduleRef.get(PetsService).pets).toBeInstanceOf(
      MemoryRepositoryFixture,
    );
    expect(moduleRef.get(PetsService).pets.allowsEagerRelations).toBe(false);

    await moduleRef.close();
  });

  it(
    'keeps a repository out of a module that did not ask for it',
    covers(['REPOSITORY-SEC-075', 'REPOSITORY-FEAT-018'], async () => {
      @Module({ providers: [PetsService] })
      class PetsModule {}

      await expect(
        Test.createTestingModule({
          imports: [
            memoryRoot([{ key: 'pets', entity: PetEntityFixture }]),
            PetsModule,
          ],
        }).compile(),
      ).rejects.toThrow(/can't resolve dependencies of the PetsService/);
    }),
  );

  it(
    'refuses a key forRoot did not register',
    covers('REPOSITORY-SEC-075', async () => {
      await expect(
        Test.createTestingModule({
          imports: [
            memoryRoot([{ key: 'pets', entity: PetEntityFixture }]),
            RepositoryModule.forFeature(['invoices']),
          ],
        }).compile(),
      ).rejects.toThrow(
        new RepositoryBootException([
          'RepositoryModule.forFeature() asks for "invoices", which is not ' +
            'registered in RepositoryModule.forRoot().',
        ]),
      );
    }),
  );

  it(
    "binds every adapter's repositories",
    covers(
      [
        'REPOSITORY-FEAT-017',
        'REPOSITORY-FEAT-018',
        'REPOSITORY-FEAT-019.proposal',
      ],
      async () => {
        @Injectable()
        class BothService {
          constructor(
            @InjectDynamicRepository('pets')
            readonly pets: MemoryRepositoryFixture<PlainLiteralObject>,
            @InjectDynamicRepository('users')
            readonly users: MemoryRepositoryFixture<PlainLiteralObject>,
          ) {}
        }

        const moduleRef = await Test.createTestingModule({
          imports: [
            RepositoryModule.forRoot({
              adapters: [
                {
                  adapter: MemoryRepositoryModuleFixture,
                  entities: [{ key: 'pets', entity: PetEntityFixture }],
                },
                {
                  adapter: MockRepositoryModule,
                  entities: [{ key: 'users', entity: UserEntity }],
                },
              ],
            }),
            RepositoryModule.forFeature(['pets', 'users']),
          ],
          providers: [BothService],
        }).compile();
        const { pets, users } = moduleRef.get(BothService);

        await expect(pets.find({ ctx: {} })).resolves.toEqual([]);
        await expect(users.find({ ctx: {} })).resolves.toEqual([]);

        await moduleRef.close();
      },
    ),
  );

  describe('registered with imports and module options', () => {
    const SETTINGS = 'SETTINGS';

    @Module({
      providers: [{ provide: SETTINGS, useValue: { governed: true } }],
      exports: [SETTINGS],
    })
    class SettingsModule {}

    // The authority governing `pets` is only reachable through `imports`.
    const authority = new AuthorityFixture(
      allow('role:admin', 'pets', ['read']),
    );

    @Module({
      providers: [{ provide: AuthorityFixture, useValue: authority }],
      exports: [AuthorityFixture],
    })
    class AuthorityModule {}

    @Injectable()
    class BothService {
      constructor(
        @InjectDynamicRepository('pets')
        readonly pets: MemoryRepositoryFixture<PlainLiteralObject>,
        @InjectDynamicRepository('users')
        readonly users: MemoryRepositoryFixture<PlainLiteralObject>,
      ) {}
    }

    const pets: RepositoryProviderOptions = {
      key: 'pets',
      entity: PetEntityFixture,
      authority: { access: 'governed', authority: AuthorityFixture },
    };
    const openUsers: RepositoryProviderOptions = {
      key: 'users',
      entity: UserEntity,
      authority: { access: 'open', reason: 'test fixture' },
    };
    const ADMIN = actorCtx({ kind: 'role', roles: ['admin'] });

    const roots: [
      string,
      (users: RepositoryProviderOptions) => DynamicRepositoryModule,
    ][] = [
      [
        'forRoot',
        (users) =>
          RepositoryModule.forRoot({
            imports: [AuthorityModule],
            authority: { required: true },
            adapters: [
              { adapter: MemoryRepositoryModuleFixture, entities: [pets] },
              { adapter: MockRepositoryModule, entities: [users] },
            ],
          }),
      ],
      [
        'forRootAsync',
        (users) =>
          RepositoryModule.forRootAsync({
            imports: [AuthorityModule, SettingsModule],
            inject: [SETTINGS],
            useFactory: (settings: { governed: boolean }) => ({
              authority: { required: settings.governed },
            }),
            adapters: [
              { adapter: MemoryRepositoryModuleFixture, entities: [pets] },
              { adapter: MockRepositoryModule, entities: [users] },
            ],
          }),
      ],
    ];

    it.for(roots)(
      "%s binds every adapter's repositories, with its imports and module options",
      covers('REPOSITORY-FEAT-017', async ([_root, root]) => {
        const moduleRef = await Test.createTestingModule({
          imports: [
            CoreModule.forRoot({}),
            root(openUsers),
            RepositoryModule.forFeature(['pets', 'users']),
          ],
          providers: [BothService],
        }).compile();
        const both = moduleRef.get(BothService);

        await expect(both.pets.find({ ctx: ADMIN })).resolves.toEqual([]);
        await expect(both.users.find({ ctx: {} })).resolves.toEqual([]);
        await moduleRef.close();

        // The module options are the ones in force: with authority
        // required, an entity that declares nothing refuses to start.
        await expect(
          Test.createTestingModule({
            imports: [
              CoreModule.forRoot({}),
              root({ key: 'users', entity: UserEntity }),
            ],
          }).compile(),
        ).rejects.toThrow(AuthorityBootException);
      }),
    );
  });

  describe('in a lazily loaded module', () => {
    const loadLazy = async (
      keys: string[],
      use: (service: PetsService) => Promise<void> = async () => {},
    ): Promise<void> => {
      @Module({
        imports: [RepositoryModule.forFeature(keys)],
        providers: [PetsService],
      })
      class LazyPetsModule {}

      const moduleRef = await Test.createTestingModule({
        imports: [memoryRoot([{ key: 'pets', entity: PetEntityFixture }])],
      }).compile();
      await moduleRef.init();

      try {
        const lazy = await moduleRef
          .get(LazyModuleLoader)
          .load(() => LazyPetsModule);
        await use(lazy.get(PetsService));
      } finally {
        await moduleRef.close();
      }
    };

    it('hands out the repository forRoot bound', async () => {
      await loadLazy(['pets'], async ({ pets }) => {
        await expect(pets.find({ ctx: {} })).resolves.toEqual([]);
      });
    });

    it('refuses a key forRoot did not register', async () => {
      await expect(loadLazy(['pets', 'invoices'])).rejects.toThrow(
        'asks for "invoices", which is not registered',
      );
    });
  });

  it('refuses when forRoot is not imported', async () => {
    await expect(
      Test.createTestingModule({
        imports: [RepositoryModule.forFeature(['pets'])],
      }).compile(),
    ).rejects.toThrow('import RepositoryModule.forRoot()');
  });
});
