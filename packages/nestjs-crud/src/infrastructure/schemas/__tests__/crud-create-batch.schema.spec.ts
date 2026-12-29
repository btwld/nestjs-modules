import { covers } from '@tsyche/assurance-ledger/covers';
import { z } from 'zod';

import { createBatchSchema } from '../crud-create-batch.schema.js';

describe(createBatchSchema, () => {
  const itemSchema = z.object({ id: z.string(), name: z.string() });
  const schema = createBatchSchema(itemSchema);

  it(
    'accepts a bulk array of the item schema',
    covers('CRUD-FEAT-025', () => {
      const result = schema.parse({ bulk: [{ id: '1', name: 'a' }] });

      expect(result).toEqual({ bulk: [{ id: '1', name: 'a' }] });
    }),
  );

  it(
    'rejects an empty bulk array (matching legacy @ArrayNotEmpty())',
    covers('CRUD-INV-027', () => {
      const result = schema.safeParse({ bulk: [] });

      expect(result.success).toBe(false);
    }),
  );

  it(
    'accepts 1,000 items, and refuses more, by default',
    covers('CRUD-SEC-037', () => {
      const items = (length: number) => ({
        bulk: Array.from({ length }, () => ({ id: '1', name: 'a' })),
      });

      expect(schema.safeParse(items(1000)).success).toBe(true);
      expect(schema.safeParse(items(1001)).success).toBe(false);
    }),
  );

  it(
    'refuses a bulk over the maximum without checking its items',
    covers('CRUD-SEC-037', () => {
      const itemCheck = vi.fn(() => true);
      const checked = createBatchSchema(z.unknown().refine(itemCheck));

      const result = checked.safeParse({ bulk: Array(1001).fill({}) });

      expect(result.error?.issues).toEqual([
        expect.objectContaining({
          code: 'too_big',
          maximum: 1000,
          path: ['bulk'],
        }),
      ]);
      expect(itemCheck).not.toHaveBeenCalled();
    }),
  );

  it(
    'takes the maximum it is given',
    covers('CRUD-SEC-037', () => {
      const small = createBatchSchema(itemSchema, { max: 2 });
      const item = { id: '1', name: 'a' };

      expect(small.safeParse({ bulk: [item, item] }).success).toBe(true);
      expect(small.safeParse({ bulk: [item, item, item] }).success).toBe(false);
    }),
  );

  it('rejects an item that does not match the item schema', () => {
    const result = schema.safeParse({ bulk: [{ id: 1, name: 'a' }] });

    expect(result.success).toBe(false);
  });
});
