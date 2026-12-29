import {
  RuntimeException,
  type RuntimeExceptionOptions,
} from '@bitwild/nestjs-core';

/**
 * Generic invitation exception.
 */
export class InvitationException extends RuntimeException {
  constructor(options?: RuntimeExceptionOptions) {
    super(options);
    this.errorCode = 'INVITATION_ERROR';
  }
}
