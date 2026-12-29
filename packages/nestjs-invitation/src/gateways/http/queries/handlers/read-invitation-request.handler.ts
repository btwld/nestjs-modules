import { CrudReadHandler } from '@bitwild/nestjs-crud';

import { type InvitationInterface } from '../../../../domain/interfaces/invitation.interface.js';

export class ReadInvitationRequestHandler extends CrudReadHandler<InvitationInterface> {}
