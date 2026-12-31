import { type ReferenceId } from '@bitwild/nestjs-core';

/**
 * Belongs to user.
 */
export interface UserRelationInterface<T extends ReferenceId = ReferenceId> {
  userId: T;
}
