import { withOpenApi } from '@bitwild/nestjs-core';
import { createBatchSchema } from '@bitwild/nestjs-crud';

import { roleCreateSchema } from './role-create.schema.js';

export const roleCreateBatchSchema = withOpenApi(
  createBatchSchema(roleCreateSchema),
);
