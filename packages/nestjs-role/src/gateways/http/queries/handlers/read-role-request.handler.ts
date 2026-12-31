import { CrudReadHandler } from '@bitwild/nestjs-crud';

import { type RoleInterface } from '../../../../domain/interfaces/role.interface.js';

export class ReadRoleRequestHandler extends CrudReadHandler<RoleInterface> {}
