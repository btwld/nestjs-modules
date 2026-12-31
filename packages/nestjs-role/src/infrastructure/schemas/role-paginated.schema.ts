import { withNamedComponent } from '@bitwild/nestjs-core';
import { paginatedSchema } from '@bitwild/nestjs-crud';

import { roleSchema } from './role.schema.js';

export const rolePaginatedSchema = withNamedComponent(
  paginatedSchema(roleSchema),
  'RolePaginated',
);
