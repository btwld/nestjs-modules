import {
  RuntimeException,
  type RuntimeExceptionOptions,
} from '@bitwild/nestjs-core';

export class FileException extends RuntimeException {
  constructor(options?: RuntimeExceptionOptions) {
    super(options);
    this.errorCode = 'FILE_ERROR';
  }
}
