import { withOpenApi } from '@bitwild/nestjs-core';
import { createBatchSchema } from '@bitwild/nestjs-crud';

import { userCreateSchema } from './user-create.schema.js';

export const userCreateBatchSchema = withOpenApi(
  createBatchSchema(userCreateSchema),
);
