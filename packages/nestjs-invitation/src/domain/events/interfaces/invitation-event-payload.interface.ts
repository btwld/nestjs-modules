import {
  type AuditInterface,
  type ReferenceIdInterface,
  type ReferenceVersionInterface,
} from '@bitwild/nestjs-core';

import { type InvitationInterface } from '../../interfaces/invitation.interface.js';

export interface InvitationEventPayloadInterface
  extends
    ReferenceIdInterface,
    ReferenceVersionInterface,
    InvitationInterface,
    AuditInterface {}
