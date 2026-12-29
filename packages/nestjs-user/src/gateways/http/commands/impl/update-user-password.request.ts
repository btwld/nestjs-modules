import { CrudUpdateCommand } from '@bitwild/nestjs-crud';
import { type PasswordUpdateInterface } from '@bitwild/nestjs-password';

export class UpdateUserPasswordRequest extends CrudUpdateCommand<
  PasswordUpdateInterface,
  PasswordUpdateInterface
> {}
