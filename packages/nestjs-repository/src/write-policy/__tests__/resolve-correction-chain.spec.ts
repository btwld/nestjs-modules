import { covers } from '@tsyche/assurance-ledger/covers';

import { type PlainLiteralObject } from '@nestjs/common';

import { AppContextHost } from '@bitwild/nestjs-core';

import { columnFixture } from '../../__fixtures__/column-metadata.fixture.js';
import { MemoryRepositoryFixture } from '../../__fixtures__/memory/memory-repository.fixture.js';
import {
  OrderRowScopeFixture,
  type TenantScopeFixture,
} from '../../__fixtures__/memory/order-row-scope.fixture.js';
import { type RepositoryInterface } from '../../repository/interfaces/repository.interface.js';
import {
  attachRowScope,
  bindRepository,
} from '../../repository/repository-adapter.js';
import { RowScopeCtx } from '../../row-scope/interfaces/row-scope-context.interface.js';
import { CorrectionChainCycleException } from '../exceptions/correction-chain-cycle.exception.js';
import { CorrectionChainDepthException } from '../exceptions/correction-chain-depth.exception.js';
import {
  type CorrectionChainRecord,
  resolveCorrectionChain,
} from '../resolve-correction-chain.js';

interface Item extends CorrectionChainRecord {
  id: string;
  correctedId: string | null;
  amount: string;
}

class ScopedItem implements CorrectionChainRecord {
  declare id: string;
  declare correctedId: string | null;
  declare tenantId: string;
}

const item = (
  id: string,
  correctedId: string | null,
  amount: string,
): Item => ({
  id,
  correctedId,
  amount,
});

/**
 * Stands in for the repository, resolving `correctedId = x` from a fixed set.
 *
 * `visible` models row scope: a record outside the caller's scope resolves as
 * a miss, exactly as a scoped repository would report it.
 */
function repositoryOf(
  rows: Item[],
  visible: (row: Item) => boolean = () => true,
): { repository: RepositoryInterface<Item>; reads: PlainLiteralObject[] } {
  const reads: PlainLiteralObject[] = [];

  const repository = {
    async findOne(options: PlainLiteralObject): Promise<Item | null> {
      reads.push(options);

      const where = options.where;
      const target =
        where && typeof where === 'object' && 'value' in where
          ? where.value
          : undefined;

      return (
        rows.find((row) => row.correctedId === target && visible(row)) ?? null
      );
    },
  } as unknown as RepositoryInterface<Item>;

  return { repository, reads };
}

describe('resolveCorrectionChain', () => {
  it('returns the record itself when nothing corrects it', async () => {
    const original = item('a', null, '100.00');
    const { repository } = repositoryOf([original]);

    expect(await resolveCorrectionChain(repository, original)).toBe(original);
  });

  it('follows a single correction', async () => {
    const original = item('a', null, '100.00');
    const correction = item('b', 'a', '90.00');
    const { repository } = repositoryOf([original, correction]);

    expect(await resolveCorrectionChain(repository, original)).toBe(correction);
  });

  it(
    'follows a chain to the end',
    covers('REPOSITORY-FEAT-023', async () => {
      const rows = [
        item('a', null, '100.00'),
        item('b', 'a', '90.00'),
        item('c', 'b', '95.00'),
        item('d', 'c', '93.00'),
      ];
      const { repository } = repositoryOf(rows);

      const effective = await resolveCorrectionChain(repository, rows[0]);

      expect(effective.id).toBe('d');
    }),
  );

  it(
    'forwards the caller ctx on every read, so the chain joins their transaction and scope',
    covers('REPOSITORY-SEC-066', async () => {
      const rows = [item('a', null, '100.00'), item('b', 'a', '90.00')];
      const { repository, reads } = repositoryOf(rows);
      const ctx = { marker: 'caller' };

      await resolveCorrectionChain(repository, rows[0], { ctx });

      expect(reads).toHaveLength(2);
      for (const read of reads) {
        expect(read.ctx).toBe(ctx);
      }
    }),
  );

  /**
   * Row scope applies to the resolver's own reads, so a correction the caller
   * cannot see stops the chain rather than being reported as existing.
   */
  it(
    'stops at the last record the caller can see',
    covers('REPOSITORY-SEC-066', async () => {
      const rows = [
        item('a', null, '100.00'),
        item('b', 'a', '90.00'),
        item('c', 'b', '95.00'),
      ];
      const { repository } = repositoryOf(rows, (row) => row.id !== 'c');

      const effective = await resolveCorrectionChain(repository, rows[0]);

      expect(effective.id).toBe('b');
    }),
  );

  it(
    'follows a correction only for a caller whose row scope reaches it',
    covers('REPOSITORY-SEC-066', async () => {
      const ctxFor = (scope: TenantScopeFixture) => {
        const ctx = new AppContextHost();
        ctx.defineOverlay(RowScopeCtx, scope, { immutable: true });
        return ctx;
      };
      const acme = ctxFor({ tenantId: 'acme' });
      const globex = ctxFor({ tenantId: 'globex' });
      const admin = ctxFor({ tenantId: 'acme', role: 'admin' });

      const items = new MemoryRepositoryFixture<ScopedItem>('items', {
        name: 'ScopedItem',
        type: ScopedItem,
        urn: 'urn:memory:ScopedItem',
        columns: [
          columnFixture('id', { isPrimary: true }),
          columnFixture('correctedId'),
          columnFixture('tenantId'),
        ],
        relations: [],
      });
      bindRepository(items, {
        rowScope: { access: 'scoped', resolver: OrderRowScopeFixture },
      });
      attachRowScope(items, new OrderRowScopeFixture());

      const original = await items.create(
        { id: 'a', correctedId: null },
        { ctx: acme },
      );
      await items.create({ id: 'b', correctedId: 'a' }, { ctx: acme });
      await items.create({ id: 'c', correctedId: 'b' }, { ctx: globex });

      const effective = await Promise.all(
        [acme, admin].map((ctx) =>
          resolveCorrectionChain(items, original, { ctx }),
        ),
      );

      expect(effective.map(({ id }) => id)).toEqual(['b', 'c']);
    }),
  );

  describe('cycles', () => {
    /**
     * Reachable whenever ids are caller-supplied: `create` stays open on an
     * append-only entity by design, so the repository layer cannot prevent
     * `a` and `b` correcting each other. Every record on a cycle is
     * corrected by another, so returning any of them would present a
     * superseded record as the one in effect.
     */
    it(
      'refuses a two-record cycle',
      covers('REPOSITORY-SEC-066', async () => {
        const rows = [item('a', 'b', '100.00'), item('b', 'a', '90.00')];
        const { repository, reads } = repositoryOf(rows);

        const error = await resolveCorrectionChain(repository, rows[0]).catch(
          (e: unknown) => e,
        );

        expect(error).toBeInstanceOf(CorrectionChainCycleException);
        expect(error).toMatchObject({
          errorCode: 'CORRECTION_CHAIN_CYCLE_ERROR',
          context: { recordId: 'a', repeatedId: 'a' },
        });
        expect(reads).toHaveLength(2);
      }),
    );

    it(
      'refuses a self-reference',
      covers('REPOSITORY-SEC-066', async () => {
        const selfish = item('a', 'a', '100.00');
        const { repository } = repositoryOf([selfish]);

        await expect(
          resolveCorrectionChain(repository, selfish),
        ).rejects.toThrow(CorrectionChainCycleException);
      }),
    );

    const chainOf = (length: number) =>
      Array.from({ length }, (_, i) =>
        item(`r${i}`, i === 0 ? null : `r${i - 1}`, '1.00'),
      );

    it(
      'resolves a chain of exactly maxDepth corrections',
      covers('REPOSITORY-SEC-066', async () => {
        const rows = chainOf(4);
        const { repository } = repositoryOf(rows);

        const effective = await resolveCorrectionChain(repository, rows[0], {
          maxDepth: 3,
        });

        expect(effective.id).toBe('r3');
      }),
    );

    it(
      'follows up to 100 corrections when no maxDepth is given',
      covers('REPOSITORY-SEC-066', async () => {
        const most = chainOf(101);
        const tooMany = chainOf(102);

        const effective = await resolveCorrectionChain(
          repositoryOf(most).repository,
          most[0],
        );
        const error = await resolveCorrectionChain(
          repositoryOf(tooMany).repository,
          tooMany[0],
        ).catch((caught: unknown) => caught);

        expect(effective.id).toBe('r100');
        expect(error).toBeInstanceOf(CorrectionChainDepthException);
        expect(error).toMatchObject({
          errorCode: 'CORRECTION_CHAIN_DEPTH_ERROR',
        });
      }),
    );

    /**
     * Returning `r3` here would present a superseded record as the one in
     * effect.
     */
    it(
      'refuses a chain longer than maxDepth corrections',
      covers('REPOSITORY-SEC-066', async () => {
        const rows = chainOf(50);
        const { repository, reads } = repositoryOf(rows);

        await expect(
          resolveCorrectionChain(repository, rows[0], { maxDepth: 3 }),
        ).rejects.toThrow(CorrectionChainDepthException);
        expect(reads).toHaveLength(4);
      }),
    );
  });
});
