import { Global, Module } from '@nestjs/common';
import { CqrsModule, QueryHandler } from '@nestjs/cqrs';

import {
  MockGetUserByIdHandler,
  MockGetUserByEmailHandler,
  MockGetUserByUsernameHandler,
  MockGetUserBySubjectQuery,
  MockConfirmUserEmailHandler,
} from './ports/mock-user-port.provider.js';

export const FIXTURE_USER = {
  id: 'fixture-user-id',
  active: true,
};

/** A subject whose lookup fails, as it would while the user store is down. */
export const FAILING_LOOKUP_SUBJECT = 'failing-lookup-subject';

/** A user whose state a test changes after they sign in. */
export const CHANGING_USER_SUBJECT = 'changing-user-subject';

let changingUserState: 'active' | 'inactive' | 'removed' = 'active';

/** Sets what the user store holds for {@link CHANGING_USER_SUBJECT}. */
export function setChangingUserState(
  state: 'active' | 'inactive' | 'removed',
): void {
  changingUserState = state;
}

let lastSubjectLookupCtx: unknown;

/** The context the user port's last subject lookup was asked with. */
export function getLastSubjectLookupCtx(): unknown {
  return lastSubjectLookupCtx;
}

@QueryHandler(MockGetUserBySubjectQuery)
class GetUserBySubjectHandler {
  async execute(query: MockGetUserBySubjectQuery) {
    lastSubjectLookupCtx = query.ctx;
    if (query.subject === FAILING_LOOKUP_SUBJECT) {
      throw new Error('the user store is down');
    }
    if (query.subject === CHANGING_USER_SUBJECT) {
      return changingUserState === 'removed'
        ? null
        : {
            id: CHANGING_USER_SUBJECT,
            active: changingUserState === 'active',
          };
    }
    return FIXTURE_USER;
  }
}

// AUTHENTICATION_USER_PORT_TOKEN is provided by AuthenticationModule itself
// via `ports.user` (see AppModuleFixture) — this module only supplies the
// CQRS handlers that UserPort dispatches to.
@Global()
@Module({
  imports: [CqrsModule],
  providers: [
    MockGetUserByIdHandler,
    GetUserBySubjectHandler,
    MockGetUserByUsernameHandler,
    MockGetUserByEmailHandler,
    MockConfirmUserEmailHandler,
  ],
})
export class UserModuleFixture {}
