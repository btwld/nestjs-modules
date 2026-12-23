import { covers } from '@tsyche/assurance-ledger/covers';
import { sign, verify } from 'jsonwebtoken';

import { CommandBus, CqrsModule, QueryBus } from '@nestjs/cqrs';
import { Test, type TestingModule } from '@nestjs/testing';

import { IssueAccessTokenCommand } from '../application/commands/impl/issue-access-token.command.js';
import { IssueRefreshTokenCommand } from '../application/commands/impl/issue-refresh-token.command.js';
import { AuthenticationAccessTokenException } from '../application/exceptions/authentication-access-token.exception.js';
import { AuthenticationRefreshTokenException } from '../application/exceptions/authentication-refresh-token.exception.js';
import { AuthenticationUserPortRequiredException } from '../application/exceptions/authentication-user-port-required.exception.js';
import { ValidateAndVerifyAccessTokenQuery } from '../application/queries/impl/validate-and-verify-access-token.query.js';
import { ValidateAndVerifyRefreshTokenQuery } from '../application/queries/impl/validate-and-verify-refresh-token.query.js';
import { ValidateTokenQuery } from '../application/queries/impl/validate-token.query.js';
import { AuthenticationModule } from '../authentication.module.js';
import { type TokenOptionsInterface } from '../domain/interfaces/token-options.interface.js';
import { type JwtPolicySettingsInterface } from '../domain/policies/jwt.policy.js';
import { type AuthenticationPortsInterface } from '../infrastructure/config/interfaces/authentication-options.interface.js';

import { mockPasswordPortSettings } from './fixtures/ports/mock-password-port.provider.js';
import { mockUserPortSettings } from './fixtures/ports/mock-user-port.provider.js';
import {
  stubOtpPortSettings,
  stubRecoveryNotificationPortSettings,
  stubVerifyNotificationPortSettings,
} from './fixtures/ports/stub-unused-ports.fixture.js';
import {
  CHANGING_USER_SUBJECT,
  FIXTURE_USER,
  UserModuleFixture,
  setChangingUserState,
} from './fixtures/user.module.fixture.js';

const ACCESS = 'a'.repeat(32);
const REFRESH = 'b'.repeat(32);

const PORTS: AuthenticationPortsInterface = {
  user: mockUserPortSettings,
  password: mockPasswordPortSettings,
  otp: stubOtpPortSettings,
  recoveryNotification: stubRecoveryNotificationPortSettings,
  verifyNotification: stubVerifyNotificationPortSettings,
};

const jwtSettings = (
  access: TokenOptionsInterface['signOptions'],
  refresh: TokenOptionsInterface['signOptions'],
): JwtPolicySettingsInterface => ({
  access: { secret: ACCESS, signOptions: access },
  refresh: { secret: REFRESH, signOptions: refresh },
});

const start = (
  jwt: JwtPolicySettingsInterface,
  ports?: AuthenticationPortsInterface,
) =>
  Test.createTestingModule({
    imports: [
      CqrsModule,
      UserModuleFixture,
      AuthenticationModule.forRoot({
        appGuard: false,
        settings: { jwt },
        ports,
      }),
    ],
  }).compile();

/** A token's claims, read with the key it must verify with. */
const claimsOf = (token: string, secret: string) => {
  const claims = verify(token, secret);
  if (typeof claims === 'string') throw new Error('expected claims');
  return claims;
};

// The token commands and queries, through the real module, the real JWT
// port and the real user port.
describe('issuing and checking tokens', () => {
  let moduleRef: TestingModule;
  let commands: CommandBus;
  let queries: QueryBus;

  const issue = (use: 'access' | 'refresh', sub: string) =>
    commands.execute(
      use === 'access'
        ? new IssueAccessTokenCommand({}, { sub })
        : new IssueRefreshTokenCommand({}, { sub }),
    );

  beforeEach(async () => {
    setChangingUserState('active');
    moduleRef = await start(
      jwtSettings({ expiresIn: '1h' }, { expiresIn: '7d' }),
      PORTS,
    );
    await moduleRef.init();
    commands = moduleRef.get(CommandBus);
    queries = moduleRef.get(QueryBus);
  });

  afterEach(async () => {
    setChangingUserState('active');
    await moduleRef.close();
  });

  it(
    'issues a token with the subject, a fresh id, its issue time and expiry, signed by its type',
    covers('AUTHN-SEC-014', async () => {
      const first = await issue('access', FIXTURE_USER.id);
      const second = await issue('access', FIXTURE_USER.id);
      const refresh = await issue('refresh', FIXTURE_USER.id);

      const claims = claimsOf(first, ACCESS);
      expect({
        sub: claims.sub,
        jti: typeof claims.jti,
        iat: typeof claims.iat,
        lifetime: (claims.exp ?? 0) - (claims.iat ?? 0),
      }).toEqual({
        sub: FIXTURE_USER.id,
        jti: 'string',
        iat: 'number',
        lifetime: 3600,
      });
      expect(claimsOf(second, ACCESS).jti).not.toEqual(claims.jti);
      expect(claimsOf(refresh, REFRESH).sub).toEqual(FIXTURE_USER.id);
      expect(() => verify(first, REFRESH)).toThrow();
      expect(() => verify(refresh, ACCESS)).toThrow();
    }),
  );

  it(
    'verifies each query with its own type: the other type fails it',
    covers('AUTHN-SEC-010', async () => {
      const access = await issue('access', FIXTURE_USER.id);
      const refresh = await issue('refresh', FIXTURE_USER.id);

      await expect(
        queries.execute(new ValidateAndVerifyAccessTokenQuery({}, access)),
      ).resolves.toEqual(expect.objectContaining({ sub: FIXTURE_USER.id }));
      await expect(
        queries.execute(new ValidateAndVerifyRefreshTokenQuery({}, refresh)),
      ).resolves.toEqual(expect.objectContaining({ sub: FIXTURE_USER.id }));
      await expect(
        queries.execute(new ValidateAndVerifyAccessTokenQuery({}, refresh)),
      ).rejects.toThrow();
      await expect(
        queries.execute(new ValidateAndVerifyRefreshTokenQuery({}, access)),
      ).rejects.toThrow();
    }),
  );

  it.for<{
    name: string;
    state: 'inactive' | 'removed';
  }>([
    { name: 'turned off', state: 'inactive' },
    { name: 'not found', state: 'removed' },
  ])('refuses a verified token whose user is $name', ({ state }, ctx) =>
    covers(['AUTHN-SEC-011', 'AUTHN-SEC-012'], async (_ctx: unknown) => {
      const access = await issue('access', CHANGING_USER_SUBJECT);
      const refresh = await issue('refresh', CHANGING_USER_SUBJECT);
      setChangingUserState(state);

      const accessRefusal = await queries
        .execute(new ValidateAndVerifyAccessTokenQuery({}, access))
        .catch((error: unknown) => error);
      const refreshRefusal = await queries
        .execute(new ValidateAndVerifyRefreshTokenQuery({}, refresh))
        .catch((error: unknown) => error);

      expect(accessRefusal).toBeInstanceOf(AuthenticationAccessTokenException);
      expect(Reflect.get(Object(accessRefusal), 'httpStatus')).toBe(401);
      expect(refreshRefusal).toBeInstanceOf(
        AuthenticationRefreshTokenException,
      );
      expect(Reflect.get(Object(refreshRefusal), 'httpStatus')).toBe(401);
    })(ctx),
  );

  it.for<{ name: string; payload: object; before?: 'inactive' | 'removed' }>([
    { name: 'a sub that is not a string', payload: { sub: 42 } },
    {
      name: 'a user not found',
      payload: { sub: CHANGING_USER_SUBJECT },
      before: 'removed',
    },
    {
      name: 'a user turned off',
      payload: { sub: CHANGING_USER_SUBJECT },
      before: 'inactive',
    },
  ])('answers false for $name', ({ payload, before }, ctx) =>
    covers('AUTHN-SEC-013', async (_ctx: unknown) => {
      if (before) setChangingUserState(before);

      await expect(
        queries.execute(new ValidateTokenQuery({}, payload)),
      ).resolves.toBe(false);
    })(ctx),
  );

  it(
    'refuses an expired token',
    covers('AUTHN-SEC-018', async () => {
      const past = Math.floor(Date.now() / 1000) - 60;
      const expired = (secret: string, use: string) =>
        sign(
          { sub: FIXTURE_USER.id, token_use: use, iat: past - 60, exp: past },
          secret,
        );

      await expect(
        queries.execute(
          new ValidateAndVerifyAccessTokenQuery({}, expired(ACCESS, 'access')),
        ),
      ).rejects.toThrow();
      await expect(
        queries.execute(
          new ValidateAndVerifyRefreshTokenQuery(
            {},
            expired(REFRESH, 'refresh'),
          ),
        ),
      ).rejects.toThrow();
    }),
  );
});

describe('token lifetimes', () => {
  it.for<{
    name: string;
    access: TokenOptionsInterface['signOptions'];
    refresh: TokenOptionsInterface['signOptions'];
    lifetimes: [number, number];
  }>([
    {
      name: 'a number of seconds',
      access: { expiresIn: 120 },
      refresh: { expiresIn: 240 },
      lifetimes: [120, 240],
    },
    {
      name: 'a duration',
      access: { expiresIn: '2h' },
      refresh: { expiresIn: '3d' },
      lifetimes: [7200, 259200],
    },
    {
      name: 'none, an hour and a day',
      access: {},
      refresh: {},
      lifetimes: [3600, 86400],
    },
  ])('sets the expiry from $name', ({ access, refresh, lifetimes }, ctx) =>
    covers('AUTHN-SEC-015', async (_ctx: unknown) => {
      const moduleRef = await start(jwtSettings(access, refresh), PORTS);
      await moduleRef.init();
      const commands = moduleRef.get(CommandBus);
      const lifetime = (token: string, secret: string) => {
        const claims = claimsOf(token, secret);
        return (claims.exp ?? 0) - (claims.iat ?? 0);
      };

      const accessToken: string = await commands.execute(
        new IssueAccessTokenCommand({}, { sub: FIXTURE_USER.id }),
      );
      const refreshToken: string = await commands.execute(
        new IssueRefreshTokenCommand({}, { sub: FIXTURE_USER.id }),
      );

      expect([
        lifetime(accessToken, ACCESS),
        lifetime(refreshToken, REFRESH),
      ]).toEqual(lifetimes);
      await moduleRef.close();
    })(ctx),
  );
});

describe('the token queries without a user port', () => {
  it(
    'refuses before verifying anything',
    covers('AUTHN-SEC-009', async () => {
      const moduleRef = await start(
        jwtSettings({ expiresIn: '1h' }, { expiresIn: '7d' }),
      );
      await moduleRef.init();
      const queries = moduleRef.get(QueryBus);
      // Not a token at all: a verification would fail on it first.
      const garbage = 'not-a-token';

      for (const query of [
        new ValidateAndVerifyAccessTokenQuery({}, garbage),
        new ValidateAndVerifyRefreshTokenQuery({}, garbage),
        new ValidateTokenQuery({}, { sub: FIXTURE_USER.id }),
      ]) {
        await expect(queries.execute(query)).rejects.toBeInstanceOf(
          AuthenticationUserPortRequiredException,
        );
      }
      await moduleRef.close();
    }),
  );
});
