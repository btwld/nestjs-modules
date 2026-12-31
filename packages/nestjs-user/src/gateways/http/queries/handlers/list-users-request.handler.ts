import { CrudListHandler } from '@bitwild/nestjs-crud';

import { type UserInterface } from '../../../../domain/interfaces/user.interface.js';

export class ListUsersRequestHandler extends CrudListHandler<UserInterface> {}
