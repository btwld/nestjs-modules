import { covers } from '@tsyche/assurance-ledger/covers';

import { type PlainLiteralObject } from '@nestjs/common';

import { type RepositoryInterface } from '../../repository/interfaces/repository.interface.js';
import { Where } from '../../repository/where.helpers.js';
import { createMockRepository, createMockTransaction } from '../../testing.js';
import { type TransactionScope } from '../../transaction/transaction-scope.js';

interface Photo {
  id: string;
  name: string;
}

/** An implementer's service, as its own unit tests would build it. */
class PhotoAlbum {
  readonly announced: string[] = [];

  constructor(
    private readonly photos: RepositoryInterface<Photo>,
    private readonly transaction: TransactionScope,
  ) {}

  async nameOf(ctx: PlainLiteralObject, id: string) {
    const photo = await this.photos.findOne({
      ctx,
      where: Where.eq('id', id),
    });
    return photo?.name ?? 'unknown';
  }

  async add(ctx: PlainLiteralObject, name: string) {
    return this.transaction.run(ctx, async (txCtx) => {
      const photo = await this.photos.create({ name }, { ctx: txCtx });
      txCtx.trx.onCommit(() => {
        this.announced.push(photo.id);
      });
      return photo;
    });
  }
}

describe('the ./testing entry point', () => {
  it(
    'gives a mocked repository an implementer stubs and checks',
    covers('REPOSITORY-FEAT-005', async () => {
      const photos = createMockRepository<Photo>({ name: 'Photo' });
      photos.findOne.mockResolvedValue({ id: 'p1', name: 'Sunset' });
      const album = new PhotoAlbum(photos, createMockTransaction().transaction);

      expect({
        name: await album.nameOf({}, 'p1'),
        calls: photos.findOne.mock.calls,
        metadata: {
          name: photos.metadata.name,
          urn: photos.metadata.urn,
          columns: photos.metadata.columns,
        },
      }).toEqual({
        name: 'Sunset',
        calls: [[{ ctx: {}, where: Where.eq('id', 'p1') }]],
        metadata: {
          name: 'Photo',
          urn: 'urn:mock:MockEntity',
          columns: [],
        },
      });
    }),
  );

  it(
    'gives a mocked transaction that runs the work and records its commit hooks',
    covers('REPOSITORY-FEAT-005', async () => {
      const photos = createMockRepository<Photo>();
      photos.create.mockResolvedValue({ id: 'p2', name: 'Dawn' });
      const { transaction, trxHandle } = createMockTransaction();
      const album = new PhotoAlbum(photos, transaction);

      const added = await album.add({}, 'Dawn');
      // The mock records the hook; the test runs it as a commit would.
      for (const [hook] of trxHandle.onCommit.mock.calls) hook();

      expect({
        added,
        runs: transaction.run.mock.calls.length,
        commitHooks: trxHandle.onCommit.mock.calls.length,
        announced: album.announced,
      }).toEqual({
        added: { id: 'p2', name: 'Dawn' },
        runs: 1,
        commitHooks: 1,
        announced: ['p2'],
      });
    }),
  );
});
