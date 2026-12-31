import { CrudUpdateCommand } from '@bitwild/nestjs-crud';

import { type InvitationAcceptableInterface } from '../../../../domain/interfaces/invitation-acceptable.interface.js';

export class AcceptInvitationRequest extends CrudUpdateCommand<
  InvitationAcceptableInterface,
  InvitationAcceptableInterface
> {}
