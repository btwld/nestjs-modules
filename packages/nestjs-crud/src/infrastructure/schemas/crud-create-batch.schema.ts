import { z } from 'zod';

/**
 * The batch-create request body for a CRUD resource: `bulk` holds at least
 * one item (`bulk.min(1)`).
 *
 * Callers wrap the result with `withOpenApi`, e.g.
 * `withOpenApi(createBatchSchema(roleCreateSchema))`.
 */
export function createBatchSchema<T extends z.ZodType>(itemSchema: T) {
  return z.object({
    bulk: z.array(itemSchema).min(1),
  });
}
