import { type RuntimeExceptionOptions } from '@concepta/nestjs-core';

import { CrudException } from './crud.exception.js';

/**
 * A CRUD module's settings hold a value it cannot run with; thrown at
 * startup.
 */
export class CrudSettingsException extends CrudException {
  constructor(options?: RuntimeExceptionOptions) {
    super({ fault: 'usage', ...options });
    this.errorCode = 'CRUD_SETTINGS_ERROR';
  }
}
