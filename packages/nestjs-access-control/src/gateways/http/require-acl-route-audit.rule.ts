import { Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import {
  RouteAuditRuleProvider,
  type RouteAuditRuleInterface,
  type RouteAuditSubjectInterface,
  type RouteAuditViolationInterface,
} from '@concepta/nestjs-core';

import {
  ACCESS_CONTROL_MODULE_GRANT_METADATA,
  ACCESS_CONTROL_MODULE_NO_GRANT_METADATA,
} from '../../access-control.constants.js';
import { type AccessControlGrantOptionInterface } from '../../domain/interfaces/access-control-grant-option.interface.js';

/**
 * `requireAcl`: every route declares an access-control grant, or is marked
 * `@AccessControlNoGrant()`. A route without either is open to every caller
 * who gets past authentication. A public route is checked too: whether a
 * caller must sign in and whether a grant must pass are separate choices.
 */
@Injectable()
@RouteAuditRuleProvider()
export class RequireAclRouteAuditRule implements RouteAuditRuleInterface {
  readonly name = 'requireAcl';

  constructor(private readonly reflector: Reflector) {}

  audit(subject: RouteAuditSubjectInterface): RouteAuditViolationInterface[] {
    return subject.routes
      .filter((route) => {
        const targets = [route.handler, route.controller];
        const grants = this.reflector.getAllAndOverride<
          AccessControlGrantOptionInterface[] | undefined
        >(ACCESS_CONTROL_MODULE_GRANT_METADATA, targets);
        const noGrant = this.reflector.getAllAndOverride<true | undefined>(
          ACCESS_CONTROL_MODULE_NO_GRANT_METADATA,
          targets,
        );

        return !grants?.length && noGrant !== true;
      })
      .map((route) => ({
        route: route.id,
        message:
          'No access-control grant on this route, so every caller who gets past authentication may call it. Add a grant decorator, such as @AccessControlReadMany(), or mark the route @AccessControlNoGrant() if every caller may.',
      }));
  }
}
