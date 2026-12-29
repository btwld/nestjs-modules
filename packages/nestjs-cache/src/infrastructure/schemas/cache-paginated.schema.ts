import { withNamedComponent } from '@bitwild/nestjs-core';
import { paginatedSchema } from '@bitwild/nestjs-crud';

import { cacheSchema } from './cache.schema.js';

export const cachePaginatedSchema = withNamedComponent(
  paginatedSchema(cacheSchema),
  'CachePaginated',
);
