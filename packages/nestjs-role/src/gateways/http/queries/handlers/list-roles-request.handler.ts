import { CrudListHandler } from '@bitwild/nestjs-crud';

import { type RoleInterface } from '../../../../domain/interfaces/role.interface.js';

export class ListRolesRequestHandler extends CrudListHandler<RoleInterface> {}
