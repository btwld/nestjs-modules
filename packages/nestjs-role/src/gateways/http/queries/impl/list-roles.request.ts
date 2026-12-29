import { CrudListQuery } from '@bitwild/nestjs-crud';

import { type RoleInterface } from '../../../../domain/interfaces/role.interface.js';

export class ListRolesRequest extends CrudListQuery<RoleInterface> {}
