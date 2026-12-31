import { z } from 'zod';

import { CRUD_CREATE_BATCH_DEFAULT_MAX } from '../../crud.constants.js';
import { type CreateBatchSchemaOptionsInterface } from '../interfaces/create-batch-schema-options.interface.js';

/**
 * The batch-create request body for a CRUD resource: `bulk` holds at least
 * one item, and at most `max` (1,000 unless given). A longer `bulk` is
 * refused without checking its items.
 *
 * Callers wrap the result with `withOpenApi`, e.g.
 * `withOpenApi(createBatchSchema(roleCreateSchema))`.
 */
export function createBatchSchema<T extends z.ZodType>(
  itemSchema: T,
  {
    max = CRUD_CREATE_BATCH_DEFAULT_MAX,
  }: CreateBatchSchemaOptionsInterface = {},
) {
  return z.object({
    bulk: z.array(itemSchema).min(1).max(max),
  });
}
