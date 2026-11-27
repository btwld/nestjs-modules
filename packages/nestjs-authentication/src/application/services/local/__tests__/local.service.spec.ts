import { mock } from 'vitest-mock-extended';

import { type PasswordPort } from '../../../../domain/ports/password.port.js';
import { type UserPort } from '../../../../domain/ports/user.port.js';
import { covers } from '../../../../manifest.covers.js';
import { LocalInvalidPasswordException } from '../../../exceptions/local-invalid-password.exception.js';
import { LocalUserInactiveException } from '../../../exceptions/local-user-inactive.exception.js';
import { LocalUsernameNotFoundException } from '../../../exceptions/local-username-not-found.exception.js';
import { type LocalValidateUserInterface } from '../interfaces/local-validate-user.interface.js';
import { LocalService } from '../local.service.js';

describe(LocalService.name, () => {
  const USERNAME = 'test';
  const PASSWORD = 'test';

  let service: LocalService;
  let userPort: UserPort;
  let passwordPort: PasswordPort;

  beforeEach(() => {
    userPort = mock<UserPort>();
    passwordPort = mock<PasswordPort>();

    service = new LocalService(userPort, passwordPort);
  });

  // Either message may be sent, so neither tells the caller why.
  describe('the refusal message', () => {
    const SHARED =
      'The provided username or password is incorrect. Please try again.';
    const NAME = 'alice@example.com';
    const stored = { id: 'uuid', username: NAME, email: NAME };

    it.for<{
      cause: string;
      user: typeof stored & { active: boolean };
      valid: boolean;
    }>([
      {
        cause: 'an unknown username',
        user: { ...stored, active: true },
        valid: true,
      },
      {
        cause: 'an inactive user',
        user: { ...stored, active: false },
        valid: true,
      },
      {
        cause: 'a wrong password',
        user: { ...stored, active: true },
        valid: false,
      },
    ])('names nothing for $cause', ({ cause, user, valid }, ctx) =>
      covers('AUTHN-SEC-063', async (_ctx: unknown) => {
        void userPort.getByUsername;
        vi.spyOn(userPort, 'getByUsername').mockResolvedValue(
          cause === 'an unknown username' ? null : user,
        );
        void passwordPort.validate;
        vi.spyOn(passwordPort, 'validate').mockResolvedValue(valid);

        const refusal = await service
          .validateUser({}, { username: NAME, password: 'secret' })
          .catch((error: unknown) => error);

        expect(refusal).toMatchObject({
          message: SHARED,
          safeMessage: SHARED,
          context: { username: NAME },
        });
      })(ctx),
    );
  });

  describe('validateUser', () => {
    const USER = {
      active: false,
      id: 'uuid',
      username: 'username',
      email: 'user@test.com',
      password: 'password',
      passwordHash: 'hash',
      passwordSalt: 'salt',
    };
    it(
      'should throw an error if no user is found for the given username',
      covers('AUTHN-SEC-003', async () => {
        void userPort.getByUsername;
        vi.spyOn(userPort, 'getByUsername').mockResolvedValue(null);

        const t = () =>
          service.validateUser({}, {
            username: USERNAME,
            password: PASSWORD,
          } as LocalValidateUserInterface);
        await expect(t).rejects.toThrow(LocalUsernameNotFoundException);
      }),
    );

    it(
      'should throw an error if the user is inactive',
      covers('AUTHN-SEC-004', async () => {
        void userPort.getByUsername;
        vi.spyOn(userPort, 'getByUsername').mockResolvedValue(USER);

        const t = () =>
          service.validateUser({}, {
            username: USERNAME,
            password: PASSWORD,
          } as LocalValidateUserInterface);
        await expect(t).rejects.toThrow(LocalUserInactiveException);
      }),
    );

    // Only `active: true` signs in, whatever the user store leaves out.
    it.each([undefined, null])(
      'should refuse a user whose active is %s as inactive',
      async (active) => {
        const stored = { ...USER };
        Reflect.set(stored, 'active', active);
        void userPort.getByUsername;
        vi.spyOn(userPort, 'getByUsername').mockResolvedValue(stored);
        void passwordPort.validate;
        vi.spyOn(passwordPort, 'validate').mockResolvedValue(true);

        await expect(
          service.validateUser({}, { username: USERNAME, password: PASSWORD }),
        ).rejects.toThrow(LocalUserInactiveException);
      },
    );

    it(
      'should throw an error if the password is invalid',
      covers('AUTHN-SEC-005', async () => {
        void userPort.getByUsername;
        vi.spyOn(userPort, 'getByUsername').mockResolvedValue({
          ...USER,
          active: true,
        });
        void passwordPort.validate;
        vi.spyOn(passwordPort, 'validate').mockResolvedValue(false);

        const t = () =>
          service.validateUser({}, {
            username: USER.username,
            password: USER.password,
          } as LocalValidateUserInterface);
        await expect(t).rejects.toThrow(LocalInvalidPasswordException);
      }),
    );

    it(
      'should return the user if the user is found, active, and the password is valid',
      covers('AUTHN-SEC-006', async () => {
        const activeUser = { ...USER, active: true };
        void userPort.getByUsername;
        vi.spyOn(userPort, 'getByUsername').mockResolvedValue(activeUser);
        void passwordPort.validate;
        vi.spyOn(passwordPort, 'validate').mockResolvedValue(true);

        const result = await service.validateUser({}, {
          username: USER.username,
          password: USER.password,
        } as LocalValidateUserInterface);

        expect(result).toEqual(activeUser);
      }),
    );
  });
});
