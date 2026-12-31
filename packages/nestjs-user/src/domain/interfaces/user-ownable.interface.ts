import { type ReferenceId } from '@bitwild/nestjs-core';

import { type UserInterface } from './user.interface.js';

export interface UserOwnableInterface {
  userId: ReferenceId;
  user?: UserInterface;
}
