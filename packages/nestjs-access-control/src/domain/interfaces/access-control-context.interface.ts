import { type ExecutionContext, type PlainLiteralObject } from '@nestjs/common';

import { type Actor } from '@concepta/nestjs-core';

import { type AccessAbility } from './access-ability.type.js';
import { type AccessQueryInterface } from './access-query.interface.js';

/**
 * What an access query service is given to decide a route. Each service
 * gets its own copies of the query and the ability, so nothing it changes
 * in them reaches any later check.
 */
export interface AccessControlContextInterface {
  /** The call's context, as handlers receive it. */
  getContext(): PlainLiteralObject;
  /** Who is acting. */
  getActor(): Actor;
  /** A frozen copy of the grant the route was let through on. */
  getQuery(): AccessQueryInterface;
  /** A copy of the actor's ability, built for this service, for further checks. */
  getAbility(): AccessAbility;
  /** The request, or one of its properties (`params`, `body`, `query`). */
  getRequest(property?: string): unknown;
  getExecutionContext(): ExecutionContext;
}
