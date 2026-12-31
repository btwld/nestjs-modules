import { CrudListQuery } from '@bitwild/nestjs-crud';

import { type InvitationInterface } from '../../../../domain/interfaces/invitation.interface.js';

export class ListInvitationsRequest extends CrudListQuery<InvitationInterface> {}
