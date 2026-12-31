import { type AssigneeRelationInterface } from '@bitwild/nestjs-core';

import { type RoleRelationInterface } from './role-relation.interface.js';

export interface RoleAssignmentCreatableInterface
  extends RoleRelationInterface, AssigneeRelationInterface {}
