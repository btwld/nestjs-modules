import { type ReferenceEmailInterface } from '@bitwild/nestjs-core';

import { type InvitationCreatableInterface } from './invitation-creatable.interface.js';

export interface InvitationCreatableByEmailInterface
  extends
    Pick<InvitationCreatableInterface, 'category' | 'constraints'>,
    ReferenceEmailInterface {}
