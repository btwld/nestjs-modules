import { type ReferenceUsernameInterface } from '@bitwild/nestjs-core';
import { type PasswordPlainInterface } from '@bitwild/nestjs-password';

export interface AuthenticationLoginInterface
  extends ReferenceUsernameInterface, PasswordPlainInterface {}
