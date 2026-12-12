import { covers } from '@tsyche/assurance-ledger/covers';
import { mock } from 'vitest-mock-extended';

import {
  type AuthenticationUserResult,
  type UserPort,
} from '../../../../domain/ports/user.port.js';
import { AuthenticationUserPortRequiredException } from '../../../exceptions/authentication-user-port-required.exception.js';
import { ValidateTokenQuery } from '../../impl/validate-token.query.js';
import { ValidateTokenHandler } from '../validate-token.handler.js';

describe(ValidateTokenHandler.name, () => {
  const payload = { sub: 'user-1' };
  const user: NonNullable<AuthenticationUserResult> = {
    id: 'user-1',
    email: 'user@example.com',
    username: 'user',
    active: true,
  };

  describe('with UserPort', () => {
    let userPort: UserPort;
    let handler: ValidateTokenHandler;

    beforeEach(() => {
      userPort = mock<UserPort>();
      handler = new ValidateTokenHandler(userPort);
    });

    it(
      'should return true when user is found',
      covers('AUTHN-FEAT-026', async () => {
        void userPort.getBySubject;
        vi.spyOn(userPort, 'getBySubject').mockResolvedValue(user);
        const query = new ValidateTokenQuery({}, payload);
        const result = await handler.execute(query);
        expect(result).toBe(true);
      }),
    );

    it.each([false, undefined, null])(
      'returns false for a user whose active is %s, as for a missing one',
      async (active) => {
        const stored = { ...user };
        Reflect.set(stored, 'active', active);
        void userPort.getBySubject;
        vi.spyOn(userPort, 'getBySubject').mockResolvedValue(stored);
        const query = new ValidateTokenQuery({}, payload);

        await expect(handler.execute(query)).resolves.toBe(false);
      },
    );

    it(
      'should return false when user is not found',
      covers('AUTHN-SEC-013', async () => {
        void userPort.getBySubject;
        vi.spyOn(userPort, 'getBySubject').mockResolvedValue(null);
        const query = new ValidateTokenQuery({}, payload);
        const result = await handler.execute(query);
        expect(result).toBe(false);
      }),
    );

    it(
      'should return false when sub is not a string',
      covers('AUTHN-SEC-013', async () => {
        const query = new ValidateTokenQuery({}, { sub: 123 });
        const result = await handler.execute(query);
        expect(result).toBe(false);
        expect(userPort.getBySubject).not.toHaveBeenCalled();
      }),
    );
  });

  describe('without UserPort', () => {
    it(
      'refuses to validate, rather than accepting every signed token',
      covers('AUTHN-SEC-009', async () => {
        const handler = new ValidateTokenHandler(null);
        const query = new ValidateTokenQuery({}, payload);
        await expect(handler.execute(query)).rejects.toThrow(
          AuthenticationUserPortRequiredException,
        );
      }),
    );
  });
});
