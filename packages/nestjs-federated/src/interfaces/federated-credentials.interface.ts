import {
  type ReferenceEmailInterface,
  type ReferenceIdInterface,
  type ReferenceUsernameInterface,
} from '@bitwild/nestjs-core';

/**
 * Credentials Interface
 */
export interface FederatedCredentialsInterface
  extends
    ReferenceIdInterface,
    ReferenceUsernameInterface,
    ReferenceEmailInterface {}
