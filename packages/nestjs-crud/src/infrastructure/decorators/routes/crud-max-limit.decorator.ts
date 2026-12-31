import { type PlainLiteralObject } from '@nestjs/common';

import { CRUD_MODULE_ROUTE_QUERY_MAX_LIMIT_METADATA } from '../../../crud.constants.js';
import { CrudDecoratorException } from '../../exceptions/crud-decorator.exception.js';
import { type CrudQueryOptionsInterface } from '../../request/interfaces/crud-query-options.interface.js';
import {
  CrudMetadataLookupTarget,
  CrudMetadata,
} from '../../services/crud-metadata.service.js';
import { isMaxLimit } from '../../utils/is-max-limit.util.js';

/**
 * CRUD max limit route decorator.
 *
 * Set the CRUD max limit query option: a positive whole number, or `false`
 * to leave the route uncapped. Any other value is refused with
 * `CRUD_DECORATOR_ERROR`.
 */
export const CrudMaxLimit = CrudMetadata.createWrappedDecorator(
  {
    key: CRUD_MODULE_ROUTE_QUERY_MAX_LIMIT_METADATA,
    lookupTarget: CrudMetadataLookupTarget.MethodAndClass,
  },
  (decorator) =>
    <Entity extends PlainLiteralObject = PlainLiteralObject>(
      maxLimit: CrudQueryOptionsInterface<Entity>['maxLimit'],
    ) => {
      if (maxLimit !== undefined && !isMaxLimit(maxLimit)) {
        throw new CrudDecoratorException({
          message: `Invalid maxLimit ${String(maxLimit)}: a positive whole number or false expected`,
        });
      }
      return decorator(maxLimit);
    },
);
