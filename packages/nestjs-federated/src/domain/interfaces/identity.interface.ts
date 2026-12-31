import { type ReferenceId } from '@bitwild/nestjs-core';

export interface IdentityInterface {
  provider: string;
  subject: string;
  userId: ReferenceId;
}
