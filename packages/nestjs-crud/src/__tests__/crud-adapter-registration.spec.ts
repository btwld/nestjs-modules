import { covers } from '@tsyche/assurance-ledger/covers';

import { Module, type Provider } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { getDynamicRepositoryToken } from '@concepta/nestjs-repository';
import { createMockRepository } from '@concepta/nestjs-repository/testing';

import { CrudModule } from '../crud.module.js';
import { CrudAdapter } from '../infrastructure/adapters/crud.adapter.js';
import { CrudDecoratorException } from '../infrastructure/exceptions/crud-decorator.exception.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';
import { createCrudAdapterProvider } from '../infrastructure/utils/create-crud-adapter-provider.js';
import { getDynamicAdapterToken } from '../infrastructure/utils/crud-infra.utils.js';

class AdminAdapter<T extends object> extends CrudAdapter<T> {}
class PublicAdapter<T extends object> extends CrudAdapter<T> {}

const KEY = 'Photo';

/** The one repository every module shares, as forRoot registers it. */
const shared = createMockRepository();

/** A module registering an adapter for KEY, as forFeature builds one. */
const moduleWith = (adapter: Provider, repository = shared) => {
  @Module({
    providers: [
      { provide: getDynamicRepositoryToken(KEY), useValue: repository },
      adapter,
    ],
  })
  class AdapterModule {}
  return AdapterModule;
};

const built = (adapter: typeof CrudAdapter) =>
  createCrudAdapterProvider({ entity: KEY, adapter });

describe('CRUD adapters registered for one entity key', () => {
  const boot = async (...modules: ReturnType<typeof moduleWith>[]) => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        CrudModule.forRoot({ requestPolicy: new CrudAllowAllPolicy() }),
        ...modules,
      ],
    }).compile();
    const app = moduleRef.createNestApplication();
    try {
      await app.init();
    } finally {
      await app.close();
    }
  };

  it(
    'refuses at startup two adapters of different classes',
    covers('CRUD-SEC-035', async () => {
      await expect(
        boot(moduleWith(built(AdminAdapter)), moduleWith(built(PublicAdapter))),
      ).rejects.toThrow(CrudDecoratorException);
    }),
  );

  it(
    'refuses at startup two adapters of one class over different repositories',
    covers('CRUD-SEC-035', async () => {
      const own = createMockRepository();
      await expect(
        boot(
          moduleWith(built(CrudAdapter)),
          moduleWith(built(CrudAdapter), own),
        ),
      ).rejects.toThrow(CrudDecoratorException);
    }),
  );

  it(
    'refuses at startup a second adapter CRUD did not build',
    covers('CRUD-SEC-035', async () => {
      await expect(
        boot(
          moduleWith(built(CrudAdapter)),
          moduleWith({
            provide: getDynamicAdapterToken(KEY),
            useFactory: () => new CrudAdapter(shared),
          }),
        ),
      ).rejects.toThrow(CrudDecoratorException);
    }),
  );

  it(
    'starts with two adapters CRUD built from one class over one repository',
    covers('CRUD-SEC-035', async () => {
      await expect(
        boot(moduleWith(built(CrudAdapter)), moduleWith(built(CrudAdapter))),
      ).resolves.toBeUndefined();
    }),
  );
});
