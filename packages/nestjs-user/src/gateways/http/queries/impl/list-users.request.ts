import { CrudListQuery } from '@bitwild/nestjs-crud';

import { type UserInterface } from '../../../../domain/interfaces/user.interface.js';

export class ListUsersRequest extends CrudListQuery<UserInterface> {}
