import { CrudDeleteCommand } from '@bitwild/nestjs-crud';

import { type UserInterface } from '../../../../domain/interfaces/user.interface.js';

export class DeleteUserRequest extends CrudDeleteCommand<UserInterface> {}
