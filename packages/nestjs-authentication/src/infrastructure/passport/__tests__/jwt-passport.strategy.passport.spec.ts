import { covers } from '@tsyche/assurance-ledger/covers';
import { Passport } from 'passport';

import { HttpStatus } from '@nestjs/common';

import { JwtVerifyException } from '../../jwt/exceptions/jwt-verify.exception.js';
import { JwtPassportStrategy } from '../jwt-passport.strategy.js';

/** What Passport reports for one request through the strategy. */
const authenticate = (
  strategy: JwtPassportStrategy,
  req: object,
): Promise<{ error: unknown; user: unknown; status: unknown }> =>
  new Promise((resolve) => {
    const passport = new Passport();
    passport.use('test-jwt', strategy);
    passport.authenticate(
      'test-jwt',
      { session: false },
      (error: unknown, user: unknown, _info: unknown, status: unknown) =>
        resolve({ error, user, status }),
    )(req, {}, () => undefined);
  });

// The strategy run by real Passport, which attaches fail, error and success.
describe('JwtPassportStrategy under Passport', () => {
  it(
    'fails a request with no token with a 401',
    covers('AUTHN-INV-010', async () => {
      const strategy = new JwtPassportStrategy(
        { jwtFromRequest: () => null, verifyToken: () => undefined },
        () => undefined,
      );

      expect(await authenticate(strategy, {})).toEqual({
        error: null,
        user: false,
        status: HttpStatus.UNAUTHORIZED,
      });
    }),
  );

  it(
    'turns a verification that throws into JwtVerifyException',
    covers('AUTHN-INV-010', async () => {
      const strategy = new JwtPassportStrategy(
        {
          jwtFromRequest: () => 'a-token',
          verifyToken: () => {
            throw new Error('the key is unreadable');
          },
        },
        () => undefined,
      );

      const { error, user } = await authenticate(strategy, {});

      expect(error).toBeInstanceOf(JwtVerifyException);
      expect(user).toBeUndefined();
    }),
  );
});
