import { withNamedComponent } from '@bitwild/nestjs-core';
import { paginatedSchema } from '@bitwild/nestjs-crud';

import { invitationSchema } from './invitation.schema.js';

export const invitationPaginatedSchema = withNamedComponent(
  paginatedSchema(invitationSchema),
  'InvitationPaginated',
);
