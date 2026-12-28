import { HttpStatus } from '@nestjs/common';

import { RuntimeException } from '@concepta/nestjs-core';

import { type EntityExceptionOptionsInterface } from './entity-exception-options.interface.js';

/**
 * Exception thrown when a write payload carries a relation.
 *
 * A write sets the entity's own columns only. An owning relation is written
 * through its foreign key column; any other relation changes rows in another
 * table, which are written through their own repository so their row scope,
 * write policy and hooks run.
 */
export class RelationWriteException extends RuntimeException {
  declare context: RuntimeException['context'] & {
    entityKey: string;
    entityName?: string;
    relation: string;
    foreignKey: string[];
  };

  constructor(
    entityKey: string,
    relation: string,
    foreignKey: string[],
    options: EntityExceptionOptionsInterface = {},
  ) {
    const { entityName, ...runtime } = options;
    super({
      ...(foreignKey.length
        ? {
            message: 'Cannot write %s.%s — send its foreign key %s instead',
            messageParams: [entityKey, relation, foreignKey.join(', ')],
          }
        : {
            message:
              'Cannot write %s.%s — it would change rows in another table. ' +
              'Write those rows through their own repository',
            messageParams: [entityKey, relation],
          }),
      httpStatus: HttpStatus.BAD_REQUEST,
      fault: 'client',
      ...runtime,
    });

    this.context = {
      ...this.context,
      entityKey,
      ...(entityName === undefined ? {} : { entityName }),
      relation,
      foreignKey,
    };
    this.errorCode = 'RELATION_WRITE_REFUSED_ERROR';
  }
}
