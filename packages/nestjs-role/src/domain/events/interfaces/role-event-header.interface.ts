import { type EventContextHeadersInterface } from '@bitwild/nestjs-core';

export interface RoleEventHeaderInterface extends EventContextHeadersInterface {
  namespace: string;
}
