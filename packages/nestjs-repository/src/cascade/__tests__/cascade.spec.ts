import { covers } from '@tsyche/assurance-ledger/covers';

import { HttpStatus, Module, type PlainLiteralObject } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import { AppContextHost, CoreModule } from '@bitwild/nestjs-core';

import {
  CATEGORY_TOKEN,
  CategoryEntityFixture,
  INVOICE_LINE_TOKEN,
  INVOICE_TOKEN,
  InvoiceEntityFixture,
  type InvoiceFixture,
  InvoiceLineEntityFixture,
  type InvoiceLineFixture,
  LINE_NOTE_TOKEN,
  LineNoteEntityFixture,
  type LineNoteFixture,
  PAYMENT_TOKEN,
  PaymentEntityFixture,
  type PaymentFixture,
  RECEIPT_TOKEN,
  ReceiptEntityFixture,
  type ReceiptFixture,
  REFUND_TOKEN,
  RefundEntityFixture,
  TenantRowScopeFixture,
  PAYOUT_TOKEN,
  PayoutEntityFixture,
  TIP_TOKEN,
  TipEntityFixture,
} from '../../__fixtures__/memory/cascade.fixture.js';
import {
  AUTHOR_TAG_TOKEN,
  AUTHOR_TOKEN,
  AuthorEntityFixture,
  AuthorTagEntityFixture,
  TAG_TOKEN,
  TagEntityFixture,
} from '../../__fixtures__/memory/federation.fixture.js';
import { type MemoryRepositoryFixture } from '../../__fixtures__/memory/memory-repository.fixture.js';
import { MemoryRepositoryModuleFixture } from '../../__fixtures__/memory/memory-repository.module.fixture.js';
import { type TenantScopeFixture } from '../../__fixtures__/memory/order-row-scope.fixture.js';
import { expectNamedByKey } from '../../__fixtures__/message-sending-filter.fixture.js';
import { CascadeWriteException } from '../../exceptions/cascade-write.exception.js';
import { EntityAlreadyExistsException } from '../../exceptions/entity-already-exists.exception.js';
import { EntityNotFoundException } from '../../exceptions/entity-not-found.exception.js';
import { PrimaryKeyImmutableException } from '../../exceptions/primary-key-immutable.exception.js';
import { RelationWriteException } from '../../exceptions/relation-write.exception.js';
import { AfterFind, RepoHook } from '../../hooks/repository-hook.decorators.js';
import { type RepositoryProviderOptions } from '../../interfaces/repository-provider-options.interface.js';
import { Where } from '../../repository/where.helpers.js';
import { RepositoryModule } from '../../repository.module.js';
import { RowScopeCtx } from '../../row-scope/interfaces/row-scope-context.interface.js';
import { getDynamicRepositoryToken } from '../../utils/get-dynamic-repository-token.js';

const ctxFor = (scope: TenantScopeFixture): AppContextHost => {
  const ctx = new AppContextHost();
  ctx.defineOverlay(RowScopeCtx, scope, { immutable: true });
  return ctx;
};

const ACME = ctxFor({ tenantId: 'acme' });
const GLOBEX = ctxFor({ tenantId: 'globex' });

@Module({
  providers: [TenantRowScopeFixture],
  exports: [TenantRowScopeFixture],
})
class ResolverModule {}

const TENANT_SCOPED = {
  access: 'scoped',
  resolver: TenantRowScopeFixture,
} as const;

const INVOICES: RepositoryProviderOptions = {
  key: INVOICE_TOKEN,
  entity: InvoiceEntityFixture,
  rowScope: TENANT_SCOPED,
  relations: { lines: { cascade: true }, receipt: { cascade: true } },
};

const LINES: RepositoryProviderOptions = {
  key: INVOICE_LINE_TOKEN,
  entity: InvoiceLineEntityFixture,
  rowScope: TENANT_SCOPED,
  relations: { notes: { cascade: true } },
};

const NOTES: RepositoryProviderOptions = {
  key: LINE_NOTE_TOKEN,
  entity: LineNoteEntityFixture,
  rowScope: TENANT_SCOPED,
};

const RECEIPTS: RepositoryProviderOptions = {
  key: RECEIPT_TOKEN,
  entity: ReceiptEntityFixture,
  rowScope: TENANT_SCOPED,
};

function compile(
  entities: RepositoryProviderOptions[],
  withResolvers = true,
): Promise<TestingModule> {
  return Test.createTestingModule({
    imports: [
      RepositoryModule.forRoot({
        imports: withResolvers ? [ResolverModule] : [],
        adapters: [{ adapter: MemoryRepositoryModuleFixture, entities }],
      }),
    ],
  }).compile();
}

describe('cascading writes', () => {
  let moduleRef: TestingModule;
  let invoices: MemoryRepositoryFixture<InvoiceFixture>;
  let lines: MemoryRepositoryFixture<InvoiceLineFixture>;
  let notes: MemoryRepositoryFixture<LineNoteFixture>;
  let receipts: MemoryRepositoryFixture<ReceiptFixture>;

  beforeEach(async () => {
    moduleRef = await compile([INVOICES, LINES, NOTES, RECEIPTS]);
    await moduleRef.init();
    invoices = moduleRef.get(getDynamicRepositoryToken(INVOICE_TOKEN));
    lines = moduleRef.get(getDynamicRepositoryToken(INVOICE_LINE_TOKEN));
    notes = moduleRef.get(getDynamicRepositoryToken(LINE_NOTE_TOKEN));
    receipts = moduleRef.get(getDynamicRepositoryToken(RECEIPT_TOKEN));
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  const skus = () => lines.stored.map(({ sku }) => sku);

  /** An ACME invoice with two lines, a note on the first, and a receipt. */
  const seed = () =>
    invoices.create(
      {
        number: 'A-1',
        lines: [
          { sku: 'widget', notes: [{ text: 'fragile' }] },
          { sku: 'gear' },
        ],
        receipt: { total: 10 },
      },
      { ctx: ACME },
    );

  describe('create', () => {
    it('writes each related row through its own repository', async () => {
      const invoice = await seed();
      const [widget, gear] = invoice.lines ?? [];

      expect(invoice).toEqual({
        id: invoice.id,
        tenantId: 'acme',
        number: 'A-1',
        dateDeleted: null,
        lines: [
          {
            id: widget?.id,
            tenantId: 'acme',
            invoiceId: invoice.id,
            sku: 'widget',
            dateDeleted: null,
            notes: [
              {
                id: widget?.notes?.[0]?.id,
                tenantId: 'acme',
                lineId: widget?.id,
                text: 'fragile',
                dateDeleted: null,
              },
            ],
          },
          {
            id: gear?.id,
            tenantId: 'acme',
            invoiceId: invoice.id,
            sku: 'gear',
            dateDeleted: null,
          },
        ],
        receipt: {
          id: invoice.receipt?.id,
          tenantId: 'acme',
          invoiceId: invoice.id,
          total: 10,
          dateDeleted: null,
        },
      });
      expect(skus()).toEqual(['widget', 'gear']);
      expect(notes.stored).toHaveLength(1);
      expect(receipts.stored).toHaveLength(1);
    });

    it(
      'sets the foreign key to the parent, whatever the payload held',
      covers(['REPOSITORY-SEC-050', 'REPOSITORY-FEAT-025'], async () => {
        const invoice = await invoices.create(
          { number: 'A-1', lines: [{ sku: 'widget', invoiceId: 'elsewhere' }] },
          { ctx: ACME },
        );

        expect(lines.stored.map(({ invoiceId }) => invoiceId)).toEqual([
          invoice.id,
        ]);
      }),
    );

    it("runs the related entity's own row scope", async () => {
      await expect(
        invoices.create(
          { number: 'A-1', lines: [{ sku: 'widget', tenantId: 'globex' }] },
          { ctx: ACME },
        ),
      ).rejects.toMatchObject({ httpStatus: HttpStatus.FORBIDDEN });

      expect(lines.stored).toEqual([]);
    });

    it('writes each related row of every created parent', async () => {
      const created = await invoices.createMany(
        [
          { number: 'A-1', lines: [{ sku: 'widget' }] },
          { number: 'A-2', lines: [{ sku: 'gear' }] },
        ],
        { ctx: ACME },
      );

      expect(
        lines.stored.map(({ invoiceId, sku }) => ({ invoiceId, sku })),
      ).toEqual([
        { invoiceId: created[0]?.id, sku: 'widget' },
        { invoiceId: created[1]?.id, sku: 'gear' },
      ]);
      expect(created.map((invoice) => invoice.lines?.length)).toEqual([1, 1]);
    });

    it.for<[string, PlainLiteralObject]>([
      ['an object for a to-many relation', { lines: { sku: 'widget' } }],
      ['a list of no rows for a to-many relation', { lines: ['widget'] }],
      ['a list for a to-one relation', { receipt: [{ total: 1 }] }],
      ['a key for a to-one relation', { receipt: 'receipt-1' }],
      [
        'a wrong to-one beside a right to-many',
        { lines: [{ sku: 'widget' }], receipt: [{ total: 1 }] },
      ],
    ])(
      'refuses %s',
      covers('REPOSITORY-SEC-051', async ([_name, payload]) => {
        // As a request body would arrive: untyped.
        const untyped: MemoryRepositoryFixture<PlainLiteralObject> =
          moduleRef.get(getDynamicRepositoryToken(INVOICE_TOKEN));

        const error = await untyped
          .create({ number: 'A-1', ...payload }, { ctx: ACME })
          .catch((caught: unknown) => caught);

        expect(error).toBeInstanceOf(CascadeWriteException);
        expect(error).toMatchObject({
          errorCode: 'CASCADE_WRITE_REFUSED_ERROR',
          httpStatus: HttpStatus.BAD_REQUEST,
        });
        expectNamedByKey(error, INVOICE_TOKEN, 'Invoice');
        expect([invoices.stored, lines.stored, receipts.stored]).toEqual([
          [],
          [],
          [],
        ]);
      }),
    );

    it.for<
      [
        string,
        (
          repository: MemoryRepositoryFixture<PlainLiteralObject>,
          stored: PlainLiteralObject,
          data: PlainLiteralObject,
        ) => Promise<unknown>,
      ]
    >([
      [
        'createMany',
        (repository, _stored, data) =>
          repository.createMany([{ number: 'A-2' }, data], { ctx: ACME }),
      ],
      [
        'update',
        (repository, stored, data) =>
          repository.update(stored, data, { ctx: ACME }),
      ],
      [
        'replace',
        (repository, stored, data) =>
          repository.replace(stored, data, { ctx: ACME }),
      ],
      [
        'upsert',
        (repository, stored, data) =>
          repository.upsert(
            { ...data, id: stored.id, tenantId: 'acme' },
            { ctx: ACME },
          ),
      ],
    ])(
      'refuses the wrong shape before %s writes anything',
      covers('REPOSITORY-SEC-051', async ([_name, write]) => {
        const invoice = await seed();
        const before = [invoices.stored, lines.stored, receipts.stored];
        // As a request body would arrive: untyped.
        const untyped: MemoryRepositoryFixture<PlainLiteralObject> =
          moduleRef.get(getDynamicRepositoryToken(INVOICE_TOKEN));

        await expect(
          write(untyped, invoice, {
            number: 'changed',
            lines: [{ sku: 'bolt' }],
            receipt: [{ total: 1 }],
          }),
        ).rejects.toThrow(CascadeWriteException);

        expect([invoices.stored, lines.stored, receipts.stored]).toEqual(
          before,
        );
      }),
    );

    it(
      'still refuses a relation that does not cascade',
      covers('REPOSITORY-OPT-022', async () => {
        await expect(
          lines.create(
            { sku: 'widget', invoice: { number: 'A-1' } },
            { ctx: ACME },
          ),
        ).rejects.toThrow(RelationWriteException);

        expect(invoices.stored).toEqual([]);
      }),
    );
  });

  describe('update', () => {
    it(
      'updates listed rows, creates new ones, and leaves the rest',
      covers('REPOSITORY-FEAT-025', async () => {
        const invoice = await seed();
        const [widget] = invoice.lines ?? [];

        const updated = await invoices.update(
          invoice,
          { lines: [{ id: widget?.id, sku: 'widget-2' }, { sku: 'bolt' }] },
          { ctx: ACME },
        );

        expect(skus()).toEqual(['widget-2', 'gear', 'bolt']);
        expect(updated.lines?.map(({ sku }) => sku)).toEqual([
          'widget-2',
          'bolt',
        ]);
      }),
    );

    it('leaves related rows alone when the payload does not name them', async () => {
      const invoice = await seed();

      await invoices.update(invoice, { number: 'A-2' }, { ctx: ACME });

      expect(skus()).toEqual(['widget', 'gear']);
    });

    it("refuses to take another invoice's line", async () => {
      const invoice = await seed();
      const other = await invoices.create(
        { number: 'A-2', lines: [{ sku: 'nut' }] },
        { ctx: ACME },
      );
      const nut = other.lines?.[0];

      await expect(
        invoices.update(
          invoice,
          { lines: [{ id: nut?.id, sku: 'nut' }] },
          { ctx: ACME },
        ),
      ).rejects.toThrow(EntityAlreadyExistsException);

      expect(lines.stored.find(({ id }) => id === nut?.id)?.invoiceId).toBe(
        other.id,
      );
    });

    it('updates the one to-one related row the payload names without a key', async () => {
      const invoice = await seed();

      await invoices.update(invoice, { receipt: { total: 20 } }, { ctx: ACME });

      expect(
        receipts.stored.map(({ id: receiptId, total }) => ({
          id: receiptId,
          total,
        })),
      ).toEqual([{ id: invoice.receipt?.id, total: 20 }]);
    });

    it('refuses a to-one payload naming a different row', async () => {
      const invoice = await seed();

      await expect(
        invoices.update(
          invoice,
          { receipt: { id: 'fresh', total: 20 } },
          { ctx: ACME },
        ),
      ).rejects.toThrow(PrimaryKeyImmutableException);

      expect(receipts.stored.map(({ total }) => total)).toEqual([10]);
    });

    it('deletes a to-one related row set to null', async () => {
      const invoice = await seed();

      await invoices.update(invoice, { receipt: null }, { ctx: ACME });

      expect(receipts.stored).toEqual([]);
    });

    it.for<
      [
        string,
        { total: number } | null,
        (
          invoice: InvoiceFixture,
          data: { number: string; receipt: { total: number } | null },
        ) => Promise<unknown>,
      ]
    >([
      [
        'an update writes',
        { total: 20 },
        (invoice, data) => invoices.update(invoice, data, { ctx: ACME }),
      ],
      [
        'an update sets to null',
        null,
        (invoice, data) => invoices.update(invoice, data, { ctx: ACME }),
      ],
      [
        'a replace writes',
        { total: 20 },
        (invoice, data) => invoices.replace(invoice, data, { ctx: ACME }),
      ],
      [
        'an upsert writes',
        { total: 20 },
        (invoice, data) =>
          invoices.upsert(
            { ...data, id: invoice.id, tenantId: 'acme' },
            { ctx: ACME },
          ),
      ],
    ])(
      'refuses a to-one relation with more than one stored row that %s',
      covers('REPOSITORY-SEC-051', async ([_name, receipt, write]) => {
        const invoice = await seed();
        await receipts.create(
          { invoiceId: invoice.id, total: 11 },
          { ctx: ACME },
        );

        const error = await write(invoice, { number: 'A-1', receipt }).catch(
          (caught: unknown) => caught,
        );

        expect(error).toBeInstanceOf(CascadeWriteException);
        expect(error).toMatchObject({
          errorCode: 'CASCADE_WRITE_REFUSED_ERROR',
          httpStatus: HttpStatus.CONFLICT,
          message: expect.stringContaining('one stored row, not 2'),
        });
        expectNamedByKey(error, INVOICE_TOKEN, 'Invoice');

        expect(receipts.stored.map(({ total }) => total)).toEqual([10, 11]);
      }),
    );
  });

  describe('replace', () => {
    it('also deletes the related rows the payload leaves out', async () => {
      const invoice = await seed();
      const [widget] = invoice.lines ?? [];

      await invoices.replace(
        invoice,
        { number: 'A-1', lines: [{ id: widget?.id, sku: 'widget' }] },
        { ctx: ACME },
      );

      expect(skus()).toEqual(['widget']);
    });

    it('deletes a to-one related row replaced with null', async () => {
      const invoice = await seed();

      await invoices.replace(
        invoice,
        { number: 'A-1', receipt: null },
        { ctx: ACME },
      );

      expect(receipts.stored).toEqual([]);
    });

    it('keeps the to-one related row it names without a key', async () => {
      const invoice = await seed();

      await invoices.replace(
        invoice,
        { number: 'A-1', receipt: { total: 20 } },
        { ctx: ACME },
      );

      expect(receipts.stored.map(({ id: receiptId }) => receiptId)).toEqual([
        invoice.receipt?.id,
      ]);
    });
  });

  it('keeps the entity type on a result holding related rows', async () => {
    expect(await seed()).toBeInstanceOf(InvoiceEntityFixture);
  });

  it('replaces the related rows on an upsert onto a stored row', async () => {
    const invoice = await seed();

    await invoices.upsert(
      { id: invoice.id, number: 'A-1', lines: [{ sku: 'bolt' }] },
      { ctx: ACME },
    );

    expect(skus()).toEqual(['bolt']);
  });

  describe('delete', () => {
    it(
      'deletes related rows first, at every depth',
      covers(['REPOSITORY-SEC-055', 'REPOSITORY-FEAT-025'], async () => {
        const invoice = await seed();

        await invoices.delete(invoice, { ctx: ACME });

        expect(invoices.stored).toEqual([]);
        expect(lines.stored).toEqual([]);
        expect(notes.stored).toEqual([]);
        expect(receipts.stored).toEqual([]);
      }),
    );

    it('deletes the related rows of every deleted parent', async () => {
      const invoice = await seed();

      await invoices.deleteMany([invoice], { ctx: ACME });

      expect(lines.stored).toEqual([]);
      expect(notes.stored).toEqual([]);
    });

    it("touches nothing of another tenant's invoice", async () => {
      const invoice = await seed();

      await expect(
        invoices.delete(invoice, { ctx: GLOBEX }),
      ).rejects.toMatchObject({ httpStatus: HttpStatus.NOT_FOUND });

      expect(skus()).toEqual(['widget', 'gear']);
      expect(notes.stored).toHaveLength(1);
    });
  });

  it(
    'soft deletes and restores related rows at every depth',
    covers('REPOSITORY-FEAT-025', async () => {
      const invoice = await seed();

      await invoices.softDelete(invoice, { ctx: ACME });

      expect(await lines.count({ ctx: ACME })).toBe(0);
      expect(await notes.count({ ctx: ACME })).toBe(0);
      expect(await receipts.count({ ctx: ACME })).toBe(0);

      const [deleted] = await invoices.find({ withDeleted: true, ctx: ACME });
      await invoices.restore(deleted, { ctx: ACME });

      expect(await lines.count({ ctx: ACME })).toBe(2);
      expect(await notes.count({ ctx: ACME })).toBe(1);
      expect(await receipts.count({ ctx: ACME })).toBe(1);
    }),
  );

  it(
    'restores no related row when the parent is not deleted',
    covers('REPOSITORY-FEAT-025', async () => {
      const invoice = await seed();
      const gear = await lines.findOne({
        where: Where.eq('sku', 'gear'),
        ctx: ACME,
      });
      if (!gear) throw new Error('seeded line missing');
      await lines.softDelete(gear, { ctx: ACME });

      await invoices.restore(invoice, { ctx: ACME });

      expect(skus()).toEqual(['widget', 'gear']);
      expect((await lines.find({ ctx: ACME })).map(({ sku }) => sku)).toEqual([
        'widget',
      ]);
    }),
  );
});

describe('cascading into an unscoped entity', () => {
  let moduleRef: TestingModule;
  let invoices: MemoryRepositoryFixture<InvoiceFixture>;
  let receipts: MemoryRepositoryFixture<ReceiptFixture>;

  beforeEach(async () => {
    moduleRef = await compile([
      INVOICES,
      LINES,
      NOTES,
      { key: RECEIPT_TOKEN, entity: ReceiptEntityFixture },
    ]);
    await moduleRef.init();
    invoices = moduleRef.get(getDynamicRepositoryToken(INVOICE_TOKEN));
    receipts = moduleRef.get(getDynamicRepositoryToken(RECEIPT_TOKEN));
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  // Nothing scopes the receipts, so only the invoice's own scope check keeps
  // another tenant from reaching them.
  it.each(['delete', 'softDelete'] as const)(
    "%s touches nothing of another tenant's invoice",
    async (operation) => {
      const invoice = await invoices.create(
        { number: 'A-1', receipt: { total: 10 } },
        { ctx: ACME },
      );

      await expect(
        invoices[operation](invoice, { ctx: GLOBEX }),
      ).rejects.toMatchObject({ httpStatus: HttpStatus.NOT_FOUND });

      expect(receipts.stored.map(({ dateDeleted }) => dateDeleted)).toEqual([
        null,
      ]);
    },
  );
});

describe('cascade startup checks', () => {
  const refuses = (entities: RepositoryProviderOptions[], message: string) =>
    expect(compile(entities)).rejects.toThrow(message);

  it(
    'refuses a relation whose foreign key the entity holds',
    covers('REPOSITORY-SEC-056', async () => {
      await refuses(
        [
          INVOICES,
          { ...LINES, relations: { invoice: { cascade: true } } },
          NOTES,
          RECEIPTS,
        ],
        '"invoice-lines" relation "invoice" cannot cascade: InvoiceLine holds ' +
          'its foreign key, and a write never changes the row it points to.',
      );
    }),
  );

  it(
    'refuses a many-to-many relation',
    covers('REPOSITORY-SEC-056', async () => {
      await expect(
        compile(
          [
            {
              key: AUTHOR_TOKEN,
              entity: AuthorEntityFixture,
              relations: { tags: { cascade: true } },
            },
            { key: TAG_TOKEN, entity: TagEntityFixture },
            { key: AUTHOR_TAG_TOKEN, entity: AuthorTagEntityFixture },
          ],
          false,
        ),
      ).rejects.toThrow(
        '"authors" relation "tags" cannot cascade: it is many-to-many. Write ' +
          'its junction rows through their own repository.',
      );
    }),
  );

  it('refuses a relation that is also federated', async () => {
    await refuses(
      [
        {
          ...INVOICES,
          relations: { lines: { cascade: true, federated: true } },
        },
        LINES,
        NOTES,
        RECEIPTS,
      ],
      '"invoices" relation "lines" cannot be both federated and cascade.',
    );
  });

  it(
    'refuses a relation whose rows are not registered',
    covers('REPOSITORY-SEC-056', async () => {
      await refuses(
        [INVOICES, LINES, NOTES],
        '"invoices" relation "receipt" cascades, but no repository for Receipt ' +
          'is registered in forRoot().',
      );
    }),
  );

  it(
    "refuses a relation joined on something other than the entity's key",
    covers('REPOSITORY-SEC-056', async () => {
      await refuses(
        [
          { ...INVOICES, relations: { refundsByNumber: { cascade: true } } },
          LINES,
          NOTES,
          RECEIPTS,
          { key: REFUND_TOKEN, entity: RefundEntityFixture },
        ],
        '"invoices" relation "refundsByNumber" cannot cascade: it is joined on ' +
          '"number", and only a join on Invoice\'s primary key column ' +
          'identifies its rows.',
      );
    }),
  );

  it(
    'refuses a relation from an entity without a primary key',
    covers('REPOSITORY-SEC-056', async () => {
      await expect(
        compile(
          [
            {
              key: PAYOUT_TOKEN,
              entity: PayoutEntityFixture,
              relations: { refunds: { cascade: true } },
            },
            { key: REFUND_TOKEN, entity: RefundEntityFixture },
          ],
          false,
        ),
      ).rejects.toThrow(
        '"payouts" relation "refunds" cannot cascade: Payout has no primary ' +
          'key column, so its related rows cannot be found by it.',
      );
    }),
  );

  it(
    'refuses a relation into rows without a primary key',
    covers('REPOSITORY-SEC-056', async () => {
      await expect(
        compile(
          [
            {
              key: PAYMENT_TOKEN,
              entity: PaymentEntityFixture,
              relations: { tips: { cascade: true } },
            },
            { key: TIP_TOKEN, entity: TipEntityFixture },
          ],
          false,
        ),
      ).rejects.toThrow(
        '"payments" relation "tips" cannot cascade: Tip has no primary key ' +
          'column, so its rows cannot be told apart to keep, update or delete.',
      );
    }),
  );

  it(
    'refuses cascade relations that lead back to where they started',
    covers('REPOSITORY-SEC-056', async () => {
      await expect(
        compile(
          [
            {
              key: CATEGORY_TOKEN,
              entity: CategoryEntityFixture,
              relations: { children: { cascade: true } },
            },
          ],
          false,
        ),
      ).rejects.toThrow(
        'Cascade relations form a cycle: "categories".children → ' +
          '"categories". Remove cascade from one of them.',
      );
    }),
  );

  it(
    'refuses a soft-deleted entity cascading to rows without a delete date',
    covers('REPOSITORY-SEC-056', async () => {
      await refuses(
        [
          { ...INVOICES, relations: { refunds: { cascade: true } } },
          LINES,
          NOTES,
          RECEIPTS,
          { key: REFUND_TOKEN, entity: RefundEntityFixture },
        ],
        '"invoices" relation "refunds" cannot cascade: Invoice is soft ' +
          'deleted, and Refund has no delete date column.',
      );
    }),
  );

  describe('into append-only rows', () => {
    const payments = (appendOnly: boolean): RepositoryProviderOptions => ({
      key: PAYMENT_TOKEN,
      entity: PaymentEntityFixture,
      relations: { refunds: { cascade: true } },
      ...(appendOnly
        ? { writePolicy: { access: 'append-only', reason: 'ledger' } }
        : {}),
    });
    const refunds: RepositoryProviderOptions = {
      key: REFUND_TOKEN,
      entity: RefundEntityFixture,
      writePolicy: { access: 'append-only', reason: 'ledger' },
    };

    it(
      'is refused from an entity that can change',
      covers('REPOSITORY-SEC-057', async () => {
        await expect(
          compile([payments(false), refunds], false),
        ).rejects.toThrow(
          '"payments" relation "refunds" cascades into append-only Refund, so ' +
            'an update or delete of Payment could not reach it. Remove cascade, ' +
            'or make "payments" append-only too.',
        );
      }),
    );

    it(
      'is allowed from an append-only entity, whose creates cascade',
      covers('REPOSITORY-SEC-057', async () => {
        const moduleRef = await compile([payments(true), refunds], false);
        await moduleRef.init();
        const repo: MemoryRepositoryFixture<PaymentFixture> = moduleRef.get(
          getDynamicRepositoryToken(PAYMENT_TOKEN),
        );

        const payment = await repo.create({
          amount: 5,
          refunds: [{ amount: 1 }],
        });
        await moduleRef.close();

        expect(payment.refunds?.map(({ amount }) => amount)).toEqual([1]);
      }),
    );
  });
});

describe('cascading without row scope', () => {
  const unscoped = (options: RepositoryProviderOptions) => {
    const { rowScope: _rowScope, ...rest } = options;
    return rest;
  };

  let moduleRef: TestingModule;
  let invoices: MemoryRepositoryFixture<InvoiceFixture>;
  let lines: MemoryRepositoryFixture<InvoiceLineFixture>;

  beforeEach(async () => {
    moduleRef = await compile(
      [INVOICES, LINES, NOTES, RECEIPTS].map(unscoped),
      false,
    );
    await moduleRef.init();
    invoices = moduleRef.get(getDynamicRepositoryToken(INVOICE_TOKEN));
    lines = moduleRef.get(getDynamicRepositoryToken(INVOICE_LINE_TOKEN));
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it(
    'deletes no related row when a parent a deleteMany names is no longer stored',
    covers('REPOSITORY-INV-003', async () => {
      const kept = await invoices.create({
        number: 'A-1',
        lines: [{ sku: 'widget' }],
      });
      const gone = await invoices.create({ number: 'B-1' });
      await invoices.delete(gone);

      const error = await invoices
        .deleteMany([kept, gone])
        .catch((caught: unknown) => caught);

      expect(error).toBeInstanceOf(EntityNotFoundException);
      expectNamedByKey(error, INVOICE_TOKEN, 'Invoice');

      expect(invoices.stored).toHaveLength(1);
      expect(lines.stored.map(({ sku }) => sku)).toEqual(['widget']);
    }),
  );
});

/** Hides the bolt line from every read of the lines. */
@RepoHook()
class HidesBoltHook {
  @AfterFind() hide(found: InvoiceLineFixture[]): InvoiceLineFixture[] {
    return found.filter(({ sku }) => sku !== 'bolt');
  }
}

/** Hides every receipt from every read of the receipts. */
@RepoHook()
class HidesReceiptsHook {
  @AfterFind() hide(): ReceiptFixture[] {
    return [];
  }
}

describe('cascading into rows a read hook hides', () => {
  let moduleRef: TestingModule;
  let invoices: MemoryRepositoryFixture<InvoiceFixture>;
  let lines: MemoryRepositoryFixture<InvoiceLineFixture>;
  let receipts: MemoryRepositoryFixture<ReceiptFixture>;
  let invoice: InvoiceFixture;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        CoreModule.forRoot(),
        RepositoryModule.forRoot({
          adapters: [
            {
              adapter: MemoryRepositoryModuleFixture,
              entities: [
                {
                  key: INVOICE_TOKEN,
                  entity: InvoiceEntityFixture,
                  relations: {
                    lines: { cascade: true },
                    receipt: { cascade: true },
                  },
                },
                {
                  key: INVOICE_LINE_TOKEN,
                  entity: InvoiceLineEntityFixture,
                  hooks: [HidesBoltHook],
                },
                { key: LINE_NOTE_TOKEN, entity: LineNoteEntityFixture },
                {
                  key: RECEIPT_TOKEN,
                  entity: ReceiptEntityFixture,
                  hooks: [HidesReceiptsHook],
                },
              ],
            },
          ],
        }),
      ],
      providers: [HidesBoltHook, HidesReceiptsHook],
    }).compile();
    await moduleRef.init();
    invoices = moduleRef.get(getDynamicRepositoryToken(INVOICE_TOKEN));
    lines = moduleRef.get(getDynamicRepositoryToken(INVOICE_LINE_TOKEN));
    receipts = moduleRef.get(getDynamicRepositoryToken(RECEIPT_TOKEN));
    invoice = await invoices.create({
      number: 'A-1',
      lines: [{ sku: 'widget' }, { sku: 'gear' }, { sku: 'bolt' }],
      receipt: { total: 10 },
    });
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it('deletes the rows it finds and leaves a hidden one as it is', async () => {
    await invoices.delete(invoice);

    expect(invoices.stored).toEqual([]);
    expect(lines.stored.map(({ sku }) => sku)).toEqual(['bolt']);
  });

  it('creates a second row for a to-one whose row is hidden', async () => {
    await invoices.update(invoice, { receipt: { total: 20 } });

    expect(receipts.stored.map(({ total }) => total)).toEqual([10, 20]);
  });

  it('refuses a payload row that carries the key of a hidden one', async () => {
    const bolt = lines.stored.find(({ sku }) => sku === 'bolt');

    await expect(
      invoices.update(invoice, { lines: [{ id: bolt?.id, sku: 'nut' }] }),
    ).rejects.toThrow(EntityAlreadyExistsException);

    expect(lines.stored.map(({ sku }) => sku)).toEqual([
      'widget',
      'gear',
      'bolt',
    ]);
  });
});
