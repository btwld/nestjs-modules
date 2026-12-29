import { Command } from '@nestjs/cqrs';

import { type CrudContextInterface } from '@bitwild/nestjs-crud';

export class SendInvitationRequest extends Command<void> {
  constructor(public readonly context: CrudContextInterface) {
    super();
  }
}
