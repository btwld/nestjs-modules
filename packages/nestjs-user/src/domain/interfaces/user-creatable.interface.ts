import { type PasswordPlainInterface } from '@bitwild/nestjs-password';

import { type UserInterface } from './user.interface.js';

export interface UserCreatableInterface
  extends
    Pick<UserInterface, 'username' | 'email'>,
    Partial<Pick<UserInterface, 'active'>>,
    Partial<PasswordPlainInterface> {}
