import { withNamedComponent } from '@bitwild/nestjs-core';
import { paginatedSchema } from '@bitwild/nestjs-crud';

import { userSchema } from './user.schema.js';

export const userPaginatedSchema = withNamedComponent(
  paginatedSchema(userSchema),
  'UserPaginated',
);
