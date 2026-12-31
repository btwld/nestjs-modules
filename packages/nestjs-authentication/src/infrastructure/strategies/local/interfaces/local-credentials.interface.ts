import {
  type ReferenceActiveInterface,
  type ReferenceIdInterface,
  type ReferenceUsernameInterface,
} from '@bitwild/nestjs-core';
import { type PasswordStorageInterface } from '@bitwild/nestjs-password';

export interface LocalCredentialsInterface
  extends
    ReferenceIdInterface,
    ReferenceUsernameInterface,
    ReferenceActiveInterface,
    PasswordStorageInterface {}
