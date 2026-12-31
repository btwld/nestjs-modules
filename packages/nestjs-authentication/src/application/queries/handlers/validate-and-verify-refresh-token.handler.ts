import { Inject, Optional, PlainLiteralObject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';

import {
  AUTHENTICATION_JWT_PORT_TOKEN,
  AUTHENTICATION_USER_PORT_TOKEN,
} from '../../../authentication.constants.js';
import { JwtPort } from '../../../domain/ports/jwt.port.js';
import { UserPort } from '../../../domain/ports/user.port.js';
import { AuthenticationRefreshTokenException } from '../../exceptions/authentication-refresh-token.exception.js';
import { AuthenticationUserPortRequiredException } from '../../exceptions/authentication-user-port-required.exception.js';
import { ValidateAndVerifyRefreshTokenQuery } from '../impl/validate-and-verify-refresh-token.query.js';

@QueryHandler(ValidateAndVerifyRefreshTokenQuery)
export class ValidateAndVerifyRefreshTokenHandler implements IQueryHandler<
  ValidateAndVerifyRefreshTokenQuery,
  PlainLiteralObject
> {
  constructor(
    @Inject(AUTHENTICATION_JWT_PORT_TOKEN)
    private readonly jwtPort: JwtPort,
    @Optional()
    @Inject(AUTHENTICATION_USER_PORT_TOKEN)
    private readonly userPort: UserPort | null,
  ) {}

  async execute(
    query: ValidateAndVerifyRefreshTokenQuery,
  ): Promise<PlainLiteralObject> {
    if (!this.userPort) {
      throw new AuthenticationUserPortRequiredException();
    }

    const { ctx, token } = query;

    const payload = await this.jwtPort.verifyRefreshToken(ctx, token);

    const { sub } = payload;
    // A subject that isn't a string is refused like a missing user.
    const user =
      typeof sub === 'string'
        ? await this.userPort.getBySubject(ctx, sub)
        : null;
    // An inactive user is refused like a missing one.
    if (user?.active !== true) {
      throw new AuthenticationRefreshTokenException();
    }

    return payload;
  }
}
