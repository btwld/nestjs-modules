import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  StreamableFile,
} from '@nestjs/common';

import { findAppContext } from '@bitwild/nestjs-core';

import {
  canReadAccessField,
  isReadAccessFieldDenied,
} from '../../domain/utils/can-read-access-field.util.js';
import { projectAccessFields } from '../../domain/utils/project-access-fields.util.js';
import { AccessDecisionCtx } from '../interfaces/access-decision-context.interface.js';

/**
 * Removes the fields the actor may not read from a checked route's
 * response, under their `read` rules whatever the route's action (see
 * `canReadAccessField`). Each item of an array, and of a page's `data`, is
 * filtered; a route that was not checked passes through.
 *
 * Registered globally, so on the way out it runs after the route's own
 * interceptors, response serialization included. Among application-wide
 * interceptors, one registered in the root's providers or a module
 * imported before `AccessControlModule` runs after it, and one imported
 * after runs before it; startup is refused when that one is a
 * `ClassSerializerInterceptor`.
 */
@Injectable()
export class AccessControlFilter implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((data: unknown) => {
        const ctx = findAppContext(context);

        if (!ctx?.supports(AccessDecisionCtx)) {
          return data;
        }

        const { ability, query } = ctx.with(AccessDecisionCtx);

        // A file has no fields to filter, and is sent through its methods.
        if (data instanceof StreamableFile) {
          return canReadAccessField(ability, query, '') ? data : undefined;
        }

        return projectAccessFields(
          data,
          (path) => canReadAccessField(ability, query, path),
          (path) => isReadAccessFieldDenied(ability, query, path),
        );
      }),
    );
  }
}
