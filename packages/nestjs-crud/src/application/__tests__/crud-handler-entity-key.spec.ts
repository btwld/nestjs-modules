import { mockCrudContext } from '../../__fixtures__/crud/mocks/crud-context.mock.js';
import { CrudQueryException } from '../../infrastructure/exceptions/crud-query.exception.js';
import { CrudCreateBatchHandler } from '../commands/handlers/crud-create-batch.handler.js';
import { CrudCreateHandler } from '../commands/handlers/crud-create.handler.js';
import { CrudDeleteHandler } from '../commands/handlers/crud-delete.handler.js';
import { CrudReplaceHandler } from '../commands/handlers/crud-replace.handler.js';
import { CrudRestoreHandler } from '../commands/handlers/crud-restore.handler.js';
import { CrudSoftDeleteHandler } from '../commands/handlers/crud-soft-delete.handler.js';
import { CrudUpdateHandler } from '../commands/handlers/crud-update.handler.js';
import { CrudCreateBatchCommand } from '../commands/impl/crud-create-batch.command.js';
import { CrudCreateCommand } from '../commands/impl/crud-create.command.js';
import { CrudDeleteCommand } from '../commands/impl/crud-delete.command.js';
import { CrudReplaceCommand } from '../commands/impl/crud-replace.command.js';
import { CrudRestoreCommand } from '../commands/impl/crud-restore.command.js';
import { CrudSoftDeleteCommand } from '../commands/impl/crud-soft-delete.command.js';
import { CrudUpdateCommand } from '../commands/impl/crud-update.command.js';
import {
  type TestCrudAdapter,
  type TestEntity,
  createTestAdapter,
} from '../queries/handlers/__tests__/fixtures/query-handler-test.fixture.js';
import { CrudListHandler } from '../queries/handlers/crud-list.handler.js';
import { CrudReadHandler } from '../queries/handlers/crud-read.handler.js';
import { CrudListQuery } from '../queries/impl/crud-list.query.js';
import { CrudReadQuery } from '../queries/impl/crud-read.query.js';

const ENTITY_KEY = 'Test';
const ctx = () => mockCrudContext<TestEntity>({ entity: ENTITY_KEY });

describe('a built-in handler wrapping an unexpected error', () => {
  let adapter: TestCrudAdapter;

  beforeEach(() => {
    adapter = createTestAdapter();
    const failure = new Error('connection lost');
    vi.spyOn(adapter, 'list').mockRejectedValue(failure);
    vi.spyOn(adapter, 'read').mockRejectedValue(failure);
    vi.spyOn(adapter, 'create').mockRejectedValue(failure);
    vi.spyOn(adapter, 'createBatch').mockRejectedValue(failure);
    vi.spyOn(adapter, 'update').mockRejectedValue(failure);
    vi.spyOn(adapter, 'replace').mockRejectedValue(failure);
    vi.spyOn(adapter, 'delete').mockRejectedValue(failure);
    vi.spyOn(adapter, 'softDelete').mockRejectedValue(failure);
    vi.spyOn(adapter, 'restore').mockRejectedValue(failure);
  });

  test.for<{
    name: string;
    run: (adapter: TestCrudAdapter) => Promise<unknown>;
  }>([
    {
      name: 'list',
      run: (a) => new CrudListHandler(a).execute(new CrudListQuery(ctx())),
    },
    {
      name: 'read',
      run: (a) => new CrudReadHandler(a).execute(new CrudReadQuery(ctx())),
    },
    {
      name: 'create',
      run: (a) =>
        new CrudCreateHandler(a).execute(new CrudCreateCommand(ctx(), {})),
    },
    {
      name: 'createBatch',
      run: (a) =>
        new CrudCreateBatchHandler(a).execute(
          new CrudCreateBatchCommand(ctx(), { bulk: [] }),
        ),
    },
    {
      name: 'update',
      run: (a) =>
        new CrudUpdateHandler(a).execute(new CrudUpdateCommand(ctx(), {})),
    },
    {
      name: 'replace',
      run: (a) =>
        new CrudReplaceHandler(a).execute(new CrudReplaceCommand(ctx(), {})),
    },
    {
      name: 'delete',
      run: (a) =>
        new CrudDeleteHandler(a).execute(new CrudDeleteCommand(ctx())),
    },
    {
      name: 'softDelete',
      run: (a) =>
        new CrudSoftDeleteHandler(a).execute(new CrudSoftDeleteCommand(ctx())),
    },
    {
      name: 'restore',
      run: (a) =>
        new CrudRestoreHandler(a).execute(new CrudRestoreCommand(ctx())),
    },
  ])('names the entity key on $name', async ({ run }) => {
    const error = await run(adapter).catch((e: unknown) => e);

    if (!(error instanceof CrudQueryException)) {
      throw new Error('Expected CrudQueryException to be thrown');
    }
    expect(error.context.entityKey).toEqual(ENTITY_KEY);
    expect(error.safeMessage).toEqual('Internal Server Error');
  });
});
