import { covers } from '@tsyche/assurance-ledger/covers';

import { ModuleRef } from '@nestjs/core';
import { Test } from '@nestjs/testing';

import { getDynamicRepositoryToken } from '@concepta/nestjs-repository';
import { createMockRepository } from '@concepta/nestjs-repository/testing';

import { CrudAdapter } from '../../adapters/crud.adapter.js';
import { createCrudAdapterProvider } from '../create-crud-adapter-provider.js';
import { getDynamicAdapterToken } from '../crud-infra.utils.js';
import { resolveCrudAdapter } from '../resolve-crud-adapter.js';

class LowerFixture {}
class UpperFixture {}

describe('the CRUD adapter of an entity key', () => {
  it(
    'is told apart from one whose key differs only in case',
    covers('CRUD-SEC-035', async () => {
      const moduleRef = await Test.createTestingModule({
        providers: [
          {
            provide: getDynamicRepositoryToken('photo'),
            useValue: createMockRepository({ type: LowerFixture }),
          },
          {
            provide: getDynamicRepositoryToken('Photo'),
            useValue: createMockRepository({ type: UpperFixture }),
          },
          createCrudAdapterProvider({ entity: 'photo', adapter: CrudAdapter }),
          createCrudAdapterProvider({ entity: 'Photo', adapter: CrudAdapter }),
        ],
      }).compile();
      const ref = moduleRef.get(ModuleRef);

      expect(getDynamicAdapterToken('photo')).not.toEqual(
        getDynamicAdapterToken('Photo'),
      );
      expect(resolveCrudAdapter(ref, 'photo').entityType()).toBe(LowerFixture);
      expect(resolveCrudAdapter(ref, 'Photo').entityType()).toBe(UpperFixture);
    }),
  );
});
