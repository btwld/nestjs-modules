import {
  RuntimeException,
  type RuntimeExceptionOptions,
} from '@bitwild/nestjs-core';

/**
 * Generic exception.
 */
export class JwtException extends RuntimeException {
  constructor(options?: RuntimeExceptionOptions) {
    super(options);
    this.errorCode = 'JWT_ERROR';
  }
}
