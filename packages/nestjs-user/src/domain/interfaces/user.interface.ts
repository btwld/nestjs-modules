import {
  type ReferenceActiveInterface,
  type ReferenceEmailInterface,
  type ReferenceUsernameInterface,
} from '@bitwild/nestjs-core';

export interface UserInterface
  extends
    ReferenceEmailInterface,
    ReferenceUsernameInterface,
    ReferenceActiveInterface {}
