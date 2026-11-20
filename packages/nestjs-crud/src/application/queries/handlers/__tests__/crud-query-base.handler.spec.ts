import { mockCrudContext } from '../../../../__fixtures__/crud/mocks/crud-context.mock.js';
import { CrudQueryException } from '../../../../infrastructure/exceptions/crud-query.exception.js';
import { CrudReadQuery } from '../../impl/crud-read.query.js';
import { CrudQueryBaseHandler } from '../crud-query-base.handler.js';

import {
  type TestCrudAdapter,
  createTestAdapter,
} from './fixtures/query-handler-test.fixture.js';

describe('CrudQueryBaseHandler', () => {
  let adapter: TestCrudAdapter;

  beforeAll(() => {
    adapter = createTestAdapter();
  });

  describe('execute', () => {
    it('should throw CrudQueryException from base implementation', () => {
      const handler = new CrudQueryBaseHandler(adapter);
      expect(() =>
        handler.execute(new CrudReadQuery(mockCrudContext({ entity: 'Test' }))),
      ).toThrow(CrudQueryException);
    });
  });
});
