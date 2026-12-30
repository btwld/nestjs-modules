import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
} from '@nestjs/common';

import { ActorCtx, frozenActor, getAppContext } from '@bitwild/nestjs-core';

/**
 * Stands in for authentication: `X-Roles: staff` signs in a person with that
 * role. A request without it has no actor.
 *
 * A real application never takes a role from the client like this. There,
 * authentication verifies the user, and access control's `actorResolver`, or
 * a guard of your own, defines `ActorCtx` from that user, once and immutably,
 * as this does.
 */
@Injectable()
export class DemoActorGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<{ headers: Record<string, string | undefined> }>();

    const roles = request.headers['x-roles'];
    if (roles) {
      getAppContext(request).defineOverlay(
        ActorCtx,
        frozenActor({ kind: 'role', roles: roles.split(',') }),
        { immutable: true },
      );
    }

    return true;
  }
}
