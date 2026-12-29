import { type ReferenceActiveInterface } from '@bitwild/nestjs-core';
import { type PasswordStorageInterface } from '@bitwild/nestjs-password';

import { type UserOwnableInterface } from './user-ownable.interface.js';

export interface UserCredentialInterface
  extends
    PasswordStorageInterface,
    UserOwnableInterface,
    ReferenceActiveInterface {
  validFrom: Date;
  validTo: Date | null;
}
