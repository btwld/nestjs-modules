import { Injectable } from '@nestjs/common';

import { RouteAuditRuleProvider } from './decorators/route-audit-rule-provider.decorator.js';
import { type RouteAuditRuleInterface } from './interfaces/route-audit-rule.interface.js';
import { type RouteAuditSubjectInterface } from './interfaces/route-audit-subject.interface.js';
import { type RouteAuditViolationInterface } from './interfaces/route-audit-violation.interface.js';
import { alwaysAuthenticates } from './utils/always-authenticates.util.js';
import { isReadMethod } from './utils/is-read-method.util.js';

/**
 * `requirePrivateWrites`: no public route lets anyone write. A route marked
 * public on any method but `GET`, `HEAD`, `OPTIONS`, `SEARCH`, `PROPFIND` or
 * `QUERY`, `ALL` included, is flagged unless a guard applied to it or its
 * controller always authenticates (see `markAlwaysAuthenticates`), such as
 * a sign-in or token refresh guard. List the ones anyone may write through,
 * such as sign-up, in `allow`.
 */
@Injectable()
@RouteAuditRuleProvider()
export class RequirePrivateWritesRouteAuditRule implements RouteAuditRuleInterface {
  readonly name = 'requirePrivateWrites';

  audit(subject: RouteAuditSubjectInterface): RouteAuditViolationInterface[] {
    return subject.routes
      .filter(
        (route) =>
          route.public &&
          !isReadMethod(route.method) &&
          !route.guards.some(alwaysAuthenticates),
      )
      .map((route) => ({
        route: route.id,
        message:
          'This public route takes writes, so anyone may call it. Sign its callers in, or allow the route under requirePrivateWrites if anyone may write through it, such as to sign up.',
      }));
  }
}
