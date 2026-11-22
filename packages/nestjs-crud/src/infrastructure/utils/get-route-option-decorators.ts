import { type PlainLiteralObject } from '@nestjs/common';

import { CrudParams } from '../decorators/routes/crud-params.decorator.js';
import { CrudResponsePaginated } from '../decorators/routes/crud-response-paginated.decorator.js';
import { CrudResponseResource } from '../decorators/routes/crud-response-resource.decorator.js';
import { type CrudRequestConfig } from '../request/interfaces/crud-request-config.interface.js';
import { type CrudResponseConfig } from '../request/interfaces/crud-response-config.interface.js';

/**
 * Resolve the request and response options a route shares with its
 * controller into method decorators: its `request.params` and its
 * `response.resource` and `response.paginated` schemas. Each one given
 * replaces the controller's for the route; one not given adds nothing.
 *
 * @param request - The route's request options.
 * @param response - The route's response options.
 * @returns A metadata decorator for each option given.
 */
export function getRouteOptionDecorators<T extends PlainLiteralObject>(
  request?: CrudRequestConfig<T>,
  response?: CrudResponseConfig,
): MethodDecorator[] {
  const decorators: MethodDecorator[] = [];

  if (request?.params !== undefined) {
    decorators.push(CrudParams<T>(request.params));
  }
  if (response?.resource !== undefined) {
    decorators.push(CrudResponseResource(response.resource));
  }
  if (response?.paginated !== undefined) {
    decorators.push(CrudResponsePaginated(response.paginated));
  }

  return decorators;
}
