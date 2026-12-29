import { type ReferenceId } from '@bitwild/nestjs-core';

/**
 * Belongs to role.
 */
export interface RoleRelationInterface<T extends ReferenceId = ReferenceId> {
  roleId: T;
}
