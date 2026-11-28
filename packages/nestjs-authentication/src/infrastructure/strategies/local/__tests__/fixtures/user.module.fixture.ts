import { Global, Module } from '@nestjs/common';
import { CommandHandler, CqrsModule, QueryHandler } from '@nestjs/cqrs';

import {
  MockSetPasswordHandler,
  MockValidatePasswordCommand,
  MockValidateUnknownPasswordHandler,
} from '../../../../../__tests__/fixtures/ports/mock-password-port.provider.js';
import {
  MockGetUserByIdHandler,
  MockGetUserByEmailHandler,
  MockGetUserBySubjectQuery,
  MockGetUserByUsernameQuery,
  MockConfirmUserEmailHandler,
} from '../../../../../__tests__/fixtures/ports/mock-user-port.provider.js';

import {
  LOGIN_SUCCESS,
  STORE_DOWN_USERNAME,
  USER_INACTIVE,
  USER_SUCCESS,
} from './constants.js';

@QueryHandler(MockGetUserByUsernameQuery)
class GetUserByUsernameHandler {
  async execute(query: MockGetUserByUsernameQuery) {
    if (query.username === STORE_DOWN_USERNAME) {
      throw new Error('the user store at db.internal is down');
    }
    return (
      [USER_SUCCESS, USER_INACTIVE].find(
        (user) => user.username === query.username,
      ) ?? null
    );
  }
}

@QueryHandler(MockGetUserBySubjectQuery)
class GetUserBySubjectHandler {
  async execute() {
    return USER_SUCCESS;
  }
}

// Every stored user here has the one password.
@CommandHandler(MockValidatePasswordCommand)
class ValidatePasswordHandler {
  async execute(command: MockValidatePasswordCommand) {
    return command.password === LOGIN_SUCCESS.password;
  }
}

// AUTHENTICATION_USER_PORT_TOKEN / AUTHENTICATION_PASSWORD_PORT_TOKEN are
// provided by AuthenticationModule itself via `ports.user`/`ports.password`
// (see AppModuleFixture) — this module only supplies the CQRS handlers that
// UserPort/PasswordPort dispatch to.
@Global()
@Module({
  imports: [CqrsModule],
  providers: [
    // user port handlers (override username + subject lookups)
    MockGetUserByIdHandler,
    GetUserByUsernameHandler,
    GetUserBySubjectHandler,
    MockGetUserByEmailHandler,
    MockConfirmUserEmailHandler,
    // password port handlers (validate compares the password)
    ValidatePasswordHandler,
    MockValidateUnknownPasswordHandler,
    MockSetPasswordHandler,
  ],
})
export class UserModuleFixture {}
