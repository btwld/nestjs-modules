import { type EventContextHeadersInterface } from '@bitwild/nestjs-core';

export interface CacheEventHeaderInterface extends EventContextHeadersInterface {
  namespace: string;
}
