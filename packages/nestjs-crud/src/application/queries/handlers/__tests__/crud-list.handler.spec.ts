import { covers } from '@tsyche/assurance-ledger/covers';

import { BadRequestException } from '@nestjs/common';

import { mockCrudContext } from '../../../../__fixtures__/crud/mocks/crud-context.mock.js';
import { createPaginatedResponse } from '../../../../__fixtures__/crud/mocks/crud-paginated-response.mock.js';
import { CrudQueryException } from '../../../../infrastructure/exceptions/crud-query.exception.js';
import { CrudListQuery } from '../../impl/crud-list.query.js';
import { CrudListHandler } from '../crud-list.handler.js';

import {
  type TestCrudAdapter,
  type TestEntity,
  createTestAdapter,
} from './fixtures/query-handler-test.fixture.js';

describe('CrudListHandler', () => {
  let adapter: TestCrudAdapter;

  beforeAll(() => {
    adapter = createTestAdapter();
  });

  describe('execute', () => {
    it('should delegate to crudAdapter.list()', async () => {
      const handler = new CrudListHandler<TestEntity>(adapter);
      const context = mockCrudContext<TestEntity>();
      const paginatedResult = createPaginatedResponse<TestEntity>([
        { id: '1', name: 'Alice' },
      ]);

      vi.spyOn(adapter, 'list').mockResolvedValueOnce(paginatedResult);

      const result = await handler.execute(new CrudListQuery(context));

      expect(result).toEqual(paginatedResult);
      expect(adapter.list).toHaveBeenCalledWith(context);
    });

    it(
      'should re-throw HttpException as-is',
      covers('CRUD-SEC-018', async () => {
        const handler = new CrudListHandler<TestEntity>(adapter);
        const context = mockCrudContext<TestEntity>();
        const httpError = new BadRequestException('Invalid query');

        vi.spyOn(adapter, 'list').mockRejectedValueOnce(httpError);

        await expect(
          handler.execute(new CrudListQuery(context)),
        ).rejects.toThrow(httpError);
      }),
    );

    it(
      'should wrap non-Http errors in CrudQueryException',
      covers('CRUD-SEC-018', async () => {
        const handler = new CrudListHandler<TestEntity>(adapter);
        const context = mockCrudContext<TestEntity>();

        vi.spyOn(adapter, 'list').mockRejectedValueOnce(
          new Error('database timeout'),
        );

        await expect(
          handler.execute(new CrudListQuery(context)),
        ).rejects.toThrow(CrudQueryException);
      }),
    );

    it('should name the context’s entity key in CrudQueryException', async () => {
      const handler = new CrudListHandler<TestEntity>(adapter);
      const context = mockCrudContext<TestEntity>({ entity: 'Test' });

      vi.spyOn(adapter, 'list').mockRejectedValueOnce(
        new Error('connection lost'),
      );

      const error = await handler
        .execute(new CrudListQuery(context))
        .catch((e: unknown) => e);

      if (!(error instanceof CrudQueryException)) {
        throw new Error('Expected CrudQueryException to be thrown');
      }
      expect(error.context.entityKey).toEqual('Test');
      expect(error.message).toEqual(
        "Error while trying to query the 'Test' entity",
      );
    });
  });
});
