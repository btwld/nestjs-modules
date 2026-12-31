import { covers } from '@tsyche/assurance-ledger/covers';
import { mock } from 'vitest-mock-extended';

import { type JwtPort } from '../../../../domain/ports/jwt.port.js';
import {
  type AuthenticationUserResult,
  type UserPort,
} from '../../../../domain/ports/user.port.js';
import { AuthenticationRefreshTokenException } from '../../../exceptions/authentication-refresh-token.exception.js';
import { AuthenticationUserPortRequiredException } from '../../../exceptions/authentication-user-port-required.exception.js';
import { ValidateAndVerifyRefreshTokenQuery } from '../../impl/validate-and-verify-refresh-token.query.js';
import { ValidateAndVerifyRefreshTokenHandler } from '../validate-and-verify-refresh-token.handler.js';

describe(ValidateAndVerifyRefreshTokenHandler.name, () => {
  const token = 'refresh-token';
  const payload = { sub: 'user-1' };
  const user: NonNullable<AuthenticationUserResult> = {
    id: 'user-1',
    email: 'user@example.com',
    username: 'user',
    active: true,
  };

  describe('with UserPort', () => {
    let jwtPort: JwtPort;
    let userPort: UserPort;
    let handler: ValidateAndVerifyRefreshTokenHandler;

    beforeEach(() => {
      jwtPort = mock<JwtPort>();
      userPort = mock<UserPort>();
      void jwtPort.verifyRefreshToken;
      vi.spyOn(jwtPort, 'verifyRefreshToken').mockResolvedValue(payload);
      handler = new ValidateAndVerifyRefreshTokenHandler(jwtPort, userPort);
    });

    it('should return payload when token is valid and user is found', async () => {
      void userPort.getBySubject;
      vi.spyOn(userPort, 'getBySubject').mockResolvedValue(user);
      const query = new ValidateAndVerifyRefreshTokenQuery({}, token);
      const result = await handler.execute(query);
      expect(result).toEqual(payload);
    });

    it.each([false, undefined, null])(
      'refuses a user whose active is %s like a missing one',
      async (active) => {
        const stored = { ...user };
        Reflect.set(stored, 'active', active);
        void userPort.getBySubject;
        vi.spyOn(userPort, 'getBySubject').mockResolvedValue(stored);
        const query = new ValidateAndVerifyRefreshTokenQuery({}, token);

        await expect(handler.execute(query)).rejects.toThrow(
          AuthenticationRefreshTokenException,
        );
      },
    );

    it(
      'should throw AuthenticationRefreshTokenException when user is not found',
      covers('AUTHN-SEC-012', async () => {
        void userPort.getBySubject;
        vi.spyOn(userPort, 'getBySubject').mockResolvedValue(null);
        const query = new ValidateAndVerifyRefreshTokenQuery({}, token);
        await expect(handler.execute(query)).rejects.toThrow(
          AuthenticationRefreshTokenException,
        );
      }),
    );

    test.for([
      ['a number', 123],
      ['missing', undefined],
      ['null', null],
      ['an object', { id: 'user-1' }],
    ])(
      'refuses a verified token whose subject is %s without looking it up',
      covers('AUTHN-SEC-068', async ([, sub]) => {
        void jwtPort.verifyRefreshToken;
        vi.spyOn(jwtPort, 'verifyRefreshToken').mockResolvedValue({ sub });
        void userPort.getBySubject;
        const getBySubject = vi
          .spyOn(userPort, 'getBySubject')
          .mockResolvedValue(user);
        const query = new ValidateAndVerifyRefreshTokenQuery({}, token);

        await expect(handler.execute(query)).rejects.toThrow(
          AuthenticationRefreshTokenException,
        );
        expect(getBySubject).not.toHaveBeenCalled();
      }),
    );

    it(
      'should throw when JWT verify fails',
      covers('AUTHN-SEC-010', async () => {
        void jwtPort.verifyRefreshToken;
        vi.spyOn(jwtPort, 'verifyRefreshToken').mockRejectedValue(
          new Error('invalid'),
        );
        const query = new ValidateAndVerifyRefreshTokenQuery({}, token);
        await expect(handler.execute(query)).rejects.toThrow();
      }),
    );
  });

  describe('without UserPort', () => {
    let jwtPort: JwtPort;
    let handler: ValidateAndVerifyRefreshTokenHandler;

    beforeEach(() => {
      jwtPort = mock<JwtPort>();
      void jwtPort.verifyRefreshToken;
      vi.spyOn(jwtPort, 'verifyRefreshToken').mockResolvedValue(payload);
      handler = new ValidateAndVerifyRefreshTokenHandler(jwtPort, null);
    });

    it(
      'refuses to validate, rather than accepting every signed token',
      covers('AUTHN-SEC-009', async () => {
        const query = new ValidateAndVerifyRefreshTokenQuery({}, token);
        await expect(handler.execute(query)).rejects.toThrow(
          AuthenticationUserPortRequiredException,
        );
      }),
    );
  });
});
