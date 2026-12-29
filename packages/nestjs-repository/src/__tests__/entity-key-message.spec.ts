import { type PlainLiteralObject } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { CoreModule } from '@concepta/nestjs-core';

import { type RepositoryProviderOptions } from '../interfaces/repository-provider-options.interface.js';
import { type RepositoryBindingInterface } from '../repository/interfaces/repository-binding.interface.js';
import { type RepositoryMetadataInterface } from '../repository/interfaces/repository-metadata.interface.js';
import { bindRepository } from '../repository/repository-adapter.js';
import { SortOrder } from '../repository/repository.types.js';
import { Where } from '../repository/where.helpers.js';
import { RepositoryModule } from '../repository.module.js';
import { TransactionFactoryRegistry } from '../transaction/transaction-factory-registry.js';
import { TransactionScope } from '../transaction/transaction-scope.js';
import { getDynamicRepositoryToken } from '../utils/get-dynamic-repository-token.js';

import {
  INVOICE_METADATA,
  INVOICE_TOKEN,
} from '../__fixtures__/memory/cascade.fixture.js';
import { MemoryRepositoryFixture } from '../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../__fixtures__/memory/memory-repository.module.fixture.js';
import {
  ORDER_LINE_METADATA,
  ORDER_LINE_TOKEN,
  ORDER_METADATA,
  ORDER_TOKEN,
  OrderEntityFixture,
  OrderLineEntityFixture,
  type OrderLineFixture,
  VERSIONED_ORDER_METADATA,
  VERSIONED_ORDER_TOKEN,
} from '../__fixtures__/memory/order.fixture.js';
import { expectNamedByKey } from '../__fixtures__/message-sending-filter.fixture.js';

/**
 * A memory repository registered under `key`, whose class name differs from
 * it, as a TypeORM entity's does.
 */
function repository<Entity extends PlainLiteralObject>(
  key: string,
  metadata: RepositoryMetadataInterface<Entity>,
  binding: RepositoryBindingInterface = {},
): MemoryRepositoryFixture<Entity> {
  const repo = new MemoryRepositoryFixture(key, metadata);
  bindRepository(repo, binding);
  return repo;
}

/**
 * `value` with `field` set to `given`: the types allow only columns, and a
 * caller building names at runtime can still send another.
 */
function withField<Value extends object>(
  value: Value,
  field: string,
  given: unknown,
): Value {
  const copy = { ...value };
  Reflect.set(copy, field, given);
  return copy;
}

const orders = (binding?: RepositoryBindingInterface) =>
  repository(ORDER_TOKEN, ORDER_METADATA, binding);
const lines = () => repository(ORDER_LINE_TOKEN, ORDER_LINE_METADATA);
const versioned = () =>
  repository(VERSIONED_ORDER_TOKEN, VERSIONED_ORDER_METADATA);
const invoices = () => repository(INVOICE_TOKEN, INVOICE_METADATA);

const ORDER = { id: 'o1', tenantId: 't1', description: 'first' };

/** A refusal the repository raises, by key and class of its entity. */
const REFUSALS: [string, () => Promise<unknown>, string, string][] = [
  [
    'a read within a name that is no column',
    () => orders().find(withField({}, 'within', ['nope'])),
    ORDER_TOKEN,
    'Order',
  ],
  [
    'a read selecting a name that is no column',
    () => orders().find(withField({}, 'select', ['nope'])),
    ORDER_TOKEN,
    'Order',
  ],
  [
    'a read sorting on a name that is no column of a joined relation',
    () =>
      lines().find({
        join: [{ relation: 'order' }],
        order: [{ field: 'nope', order: SortOrder.ASC, relation: 'order' }],
      }),
    ORDER_LINE_TOKEN,
    'OrderLine',
  ],
  [
    'a write naming a property that is no column',
    () => orders().create(withField(ORDER, 'nope', 1)),
    ORDER_TOKEN,
    'Order',
  ],
  [
    'a write giving a column a function',
    () => orders().create(withField(ORDER, 'description', () => 'x')),
    ORDER_TOKEN,
    'Order',
  ],
  [
    'a write carrying a relation',
    () =>
      lines().create({
        id: 'l1',
        tenantId: 't1',
        sku: 's',
        order: { id: 'o1' },
      }),
    ORDER_LINE_TOKEN,
    'OrderLine',
  ],
  [
    'an update changing the primary key',
    async () => {
      const repo = orders();
      const stored = await repo.create(ORDER);
      return repo.update(stored, { id: 'o2' });
    },
    ORDER_TOKEN,
    'Order',
  ],
  [
    'a create setting the delete date',
    () => orders().create({ ...ORDER, dateDeleted: new Date() }),
    ORDER_TOKEN,
    'Order',
  ],
  [
    'a create naming a stored row',
    async () => {
      const repo = orders();
      await repo.create(ORDER);
      return repo.create(ORDER);
    },
    ORDER_TOKEN,
    'Order',
  ],
  [
    'a createMany naming one key twice',
    () => orders().createMany([ORDER, ORDER]),
    ORDER_TOKEN,
    'Order',
  ],
  [
    'an update of a soft-deleted row',
    async () => {
      const repo = orders();
      const removed = await repo.softDelete(await repo.create(ORDER));
      return repo.update(removed, { description: 'second' });
    },
    ORDER_TOKEN,
    'Order',
  ],
  [
    'an update expecting another version',
    async () => {
      const repo = versioned();
      const stored = await repo.create({ ...ORDER, version: 1 });
      return repo.update(stored, { description: 'x' }, { expectedVersion: 2 });
    },
    VERSIONED_ORDER_TOKEN,
    'VersionedOrder',
  ],
  [
    'a guarded soft delete of a deleted row the stored version moved past',
    async () => {
      const repo = versioned();
      const removed = await repo.softDelete(
        await repo.create({ ...ORDER, version: 2 }),
      );
      return repo.softDelete(
        { ...removed, version: 1 },
        { expectedVersion: 1 },
      );
    },
    VERSIONED_ORDER_TOKEN,
    'VersionedOrder',
  ],
  [
    'a guarded restore of a live row the stored version moved past',
    async () => {
      const repo = versioned();
      const stored = await repo.create({ ...ORDER, version: 2 });
      return repo.restore(
        { ...stored, dateDeleted: null, version: 1 },
        { expectedVersion: 1 },
      );
    },
    VERSIONED_ORDER_TOKEN,
    'VersionedOrder',
  ],
  [
    'an update of an append-only entity',
    async () => {
      const repo = orders({
        writePolicy: { access: 'append-only', reason: 'ledger' },
      });
      const stored = await repo.create(ORDER);
      return repo.update(stored, { description: 'second' });
    },
    ORDER_TOKEN,
    'Order',
  ],
  [
    'a write inside a read-only scope',
    () =>
      new TransactionScope(new TransactionFactoryRegistry()).runReadOnly(
        {},
        (ctx) => orders().create(ORDER, { ctx }),
      ),
    ORDER_TOKEN,
    'Order',
  ],
  [
    'an update of a row the adapter no longer stores',
    async () => {
      const repo = orders();
      const stored = await repo.create(ORDER);
      const adapter = repository(ORDER_TOKEN, ORDER_METADATA);
      return adapter.update({ ...stored, dateDeleted: null }, {});
    },
    ORDER_TOKEN,
    'Order',
  ],
  [
    'a read joining a relation the entity does not declare',
    () => lines().find(withField({}, 'join', [{ relation: 'nope' }])),
    ORDER_LINE_TOKEN,
    'OrderLine',
  ],
  [
    'a read filtering on a relation it does not join',
    () => lines().find({ where: Where.rel('order', Where.eq('id', 'o1')) }),
    ORDER_LINE_TOKEN,
    'OrderLine',
  ],
  [
    'a read sorting by a to-many relation',
    () =>
      invoices().find({
        join: [{ relation: 'lines' }],
        order: [{ field: 'sku', order: SortOrder.ASC, relation: 'lines' }],
      }),
    INVOICE_TOKEN,
    'Invoice',
  ],
  [
    'a read sorting in no direction',
    () =>
      orders().find({
        order: [
          withField({ field: 'id', order: SortOrder.ASC }, 'order', 'UP'),
        ],
      }),
    ORDER_TOKEN,
    'Order',
  ],
  [
    'a soft delete of an entity with no delete date',
    () =>
      lines().softDelete({ id: 'l1', tenantId: 't1', sku: 's', orderId: 'o1' }),
    ORDER_LINE_TOKEN,
    'OrderLine',
  ],
  [
    'an update of a row passed without its primary key',
    () => orders().update(withField(ORDER, 'id', undefined), {}),
    ORDER_TOKEN,
    'Order',
  ],
  [
    'an update of a row passed without its delete date',
    () => orders().update(ORDER, { description: 'second' }),
    ORDER_TOKEN,
    'Order',
  ],
  [
    'an update expecting a version of an entity with none',
    async () => {
      const repo = orders();
      const stored = await repo.create(ORDER);
      return repo.update(stored, {}, { expectedVersion: 1 });
    },
    ORDER_TOKEN,
    'Order',
  ],
  [
    'an update of a row passed without its version',
    () =>
      versioned().update({ ...ORDER, dateDeleted: null }, { description: 'x' }),
    VERSIONED_ORDER_TOKEN,
    'VersionedOrder',
  ],
];

describe('a refusal names the entity key, never its class', () => {
  it.for(REFUSALS)('%s', async ([_label, call, entityKey, entityName]) => {
    const error = await call().then(
      () => undefined,
      (caught: unknown) => caught,
    );

    expectNamedByKey(error, entityKey, entityName);
  });
});

describe('a refusal of an unknown column of a joined relation', () => {
  const LINES = { key: ORDER_LINE_TOKEN, entity: OrderLineEntityFixture };
  const ORDERS = { key: ORDER_TOKEN, entity: OrderEntityFixture };

  it.for<[string, RepositoryProviderOptions[], string]>([
    [
      'names the related entity by its key',
      [LINES, ORDERS],
      'Cannot read order-lines.order — not a column of orders: nope. ' +
        'Filter and sort on its own columns',
    ],
    [
      'names no key when the related entity is not registered',
      [LINES],
      'Cannot read order-lines.order — not a column of the related entity: ' +
        'nope. Filter and sort on its own columns',
    ],
  ])('%s', async ([_label, entities, message]) => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        CoreModule.forRoot(),
        RepositoryModule.forRoot({
          adapters: [{ adapter: MemoryRepositoryModuleFixture, entities }],
        }),
      ],
    }).compile();
    const repo = moduleRef.get<MemoryRepositoryFixture<OrderLineFixture>>(
      getDynamicRepositoryToken(ORDER_LINE_TOKEN),
    );

    await expect(
      repo.find({
        join: [{ relation: 'order' }],
        where: Where.rel('order', Where.eq('nope', 'x')),
      }),
    ).rejects.toThrow(message);
    await moduleRef.close();
  });
});
