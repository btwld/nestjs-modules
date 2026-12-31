import { withOpenApi } from '@bitwild/nestjs-core';
import { createBatchSchema } from '@bitwild/nestjs-crud';

import { roleAssignmentCreateSchema } from './role-assignment-create.schema.js';

export const roleAssignmentCreateBatchSchema = withOpenApi(
  createBatchSchema(roleAssignmentCreateSchema),
);
