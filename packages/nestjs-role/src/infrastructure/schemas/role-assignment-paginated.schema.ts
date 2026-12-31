import { withNamedComponent } from '@bitwild/nestjs-core';
import { paginatedSchema } from '@bitwild/nestjs-crud';

import { roleAssignmentSchema } from './role-assignment.schema.js';

export const roleAssignmentPaginatedSchema = withNamedComponent(
  paginatedSchema(roleAssignmentSchema),
  'RoleAssignmentPaginated',
);
