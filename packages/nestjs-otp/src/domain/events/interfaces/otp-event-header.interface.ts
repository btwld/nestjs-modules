import { type EventContextHeadersInterface } from '@bitwild/nestjs-core';

export interface OtpEventHeaderInterface extends EventContextHeadersInterface {
  namespace: string;
}
