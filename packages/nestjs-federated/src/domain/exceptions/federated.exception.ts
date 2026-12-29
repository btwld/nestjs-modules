import {
  RuntimeException,
  type RuntimeExceptionOptions,
} from '@bitwild/nestjs-core';

export class FederatedException extends RuntimeException {
  constructor(options?: RuntimeExceptionOptions) {
    super(options);
    this.errorCode = 'FEDERATED_ERROR';
  }
}
