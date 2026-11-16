import { z } from 'zod';

import { conformsTo, withNamedComponent } from '@concepta/nestjs-core';
import { mutableAggregateSchema } from '@concepta/nestjs-core/aggregate';

import { type CacheInterface } from '../../domain/interfaces/cache.interface.js';

/**
 * `expiresIn` is intentionally NOT part of this (response) schema — it is
 * request-only. The persisted/response entity only ever carries the
 * computed `expirationDate`, and `.parse()` rejects a declared required
 * field that's absent, so `expiresIn` is added only on the request schemas
 * (`cacheCreateSchema`/`cacheUpdateSchema`), where clients send it.
 */
export const cacheSchema = withNamedComponent(
  conformsTo<CacheInterface>()(
    mutableAggregateSchema.extend({
      key: z.string().meta({ description: 'key' }),
      type: z.string().meta({ description: 'type' }),
      data: z.string().nullable().meta({ description: 'data' }),
      assigneeId: z.string().min(1).meta({ description: 'assignee id' }),
      expirationDate: z
        .date()
        .nullable()
        .meta({ description: 'Expiration date of the cache entry' }),
    }),
  ),
  'Cache',
);
