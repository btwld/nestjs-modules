import { CrudListHandler } from '@bitwild/nestjs-crud';

import { type InvitationInterface } from '../../../../domain/interfaces/invitation.interface.js';

export class ListInvitationsRequestHandler extends CrudListHandler<InvitationInterface> {}
