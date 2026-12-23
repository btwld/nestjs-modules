import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';

import { type INestApplication, type CanActivate } from '@nestjs/common';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host.js';
import { Test, type TestingModule } from '@nestjs/testing';

import { AuthenticationModule } from '../../../authentication.module.js';
import { AuthTransportUnsupportedException } from '../../exceptions/auth-transport-unsupported.exception.js';
import { AuthRouterGuards } from '../auth-router.constants.js';
import { AuthRouterGuard } from '../auth-router.guard.js';

import {
  AuthRouterBrokenFixtureGuard,
  AuthRouterFixtureGuard,
} from './fixtures/router-guards.fixture.js';
import { RouterControllerFixture } from './fixtures/router.controller.fixture.js';

describe('RouterController (e2e)', () => {
  let app: INestApplication;
  let moduleFixture: TestingModule;
  let guardsRecord: { google: CanActivate };

  beforeAll(async () => {
    moduleFixture = await Test.createTestingModule({
      imports: [
        AuthenticationModule.forRoot({
          guards: [
            {
              name: 'google',
              guard: AuthRouterFixtureGuard,
            },
            {
              name: 'broken',
              guard: AuthRouterBrokenFixtureGuard,
            },
          ],
        }),
      ],
      controllers: [RouterControllerFixture],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Get the guards record from the module
    guardsRecord = moduleFixture.get(AuthRouterGuards);
  });

  // The app is shared, so each test's spies go with it: no test sees
  // another's calls.
  afterEach(() => {
    vi.restoreAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  describe(RouterControllerFixture.prototype.login, () => {
    it(
      'should call the Auth Router guard and return successfully when provider is specified',
      covers('AUTHN-FEAT-012', async () => {
        const googleGuard = guardsRecord.google;
        const guardSpy = vi.spyOn(googleGuard, 'canActivate');

        await supertest(app.getHttpServer())
          .get('/auth-router/login?provider=google')
          .expect(200);

        // Verify the guard was called
        expect(guardSpy).toHaveBeenCalled();

        // Verify the guard received the correct execution context
        const executionContext = guardSpy.mock.calls[0][0];
        const httpRequest = executionContext.switchToHttp().getRequest();
        expect(httpRequest.query.provider).toBe('google');
      }),
    );

    it('should return 400 when provider is missing (Auth Router exception)', async () => {
      await supertest(app.getHttpServer())
        .get('/auth-router/login')
        .expect(400);
    });

    it('should return 400 when provider is not supported (Auth Router exception)', async () => {
      await supertest(app.getHttpServer())
        .get('/auth-router/login?provider=unsupported')
        .expect(400);
    });

    // The body names neither the provider asked for nor anything the
    // provider guard said.
    it.for<{ name: string; provider: string; sent: object }>([
      {
        name: 'an unregistered provider',
        provider: 'unsupported-name',
        sent: {
          statusCode: 400,
          message: 'The Auth Router provider is not supported.',
          errorCode: 'AUTH_ROUTER_PROVIDER_NOT_SUPPORTED_ERROR',
          error: 'Bad Request',
        },
      },
      {
        name: 'an inherited name',
        provider: 'constructor',
        sent: {
          statusCode: 400,
          message: 'The Auth Router provider is not supported.',
          errorCode: 'AUTH_ROUTER_PROVIDER_NOT_SUPPORTED_ERROR',
          error: 'Bad Request',
        },
      },
    ])('should send a fixed body for $name', ({ provider, sent }, ctx) =>
      covers('AUTHN-SEC-045', async (_ctx: unknown) => {
        const { body } = await supertest(app.getHttpServer()).get(
          `/auth-router/login?provider=${provider}`,
        );

        expect(body).toEqual(sent);
      })(ctx),
    );

    it(
      'should send a fixed 500 body when the provider guard fails',
      covers('AUTHN-SEC-046', async () => {
        const { body } = await supertest(app.getHttpServer()).get(
          '/auth-router/login?provider=broken',
        );

        expect(body).toEqual({
          statusCode: 500,
          message: 'Auth Router authentication failed.',
          errorCode: 'AUTH_ROUTER_AUTHENTICATION_FAILED_ERROR',
          error: 'Internal Server Error',
        });
      }),
    );
  });

  // Only a string provider counts, in the query or, with a code, the state.
  it.for<{ name: string; url: string }>([
    { name: 'no provider', url: '/auth-router/login' },
    { name: 'a blank provider', url: '/auth-router/login?provider=%20%20' },
    {
      name: 'a provider that is not a string',
      // A repeated key arrives as an array.
      url: '/auth-router/login?provider=google&provider=google',
    },
    {
      name: 'a code whose state names no provider',
      url: `/auth-router/callback?code=c&state=${encodeURIComponent('{}')}`,
    },
    {
      name: 'a code with a blank provider',
      url: '/auth-router/callback?code=c&provider=%20%20',
    },
    {
      name: 'a code whose state names a blank provider',
      url: `/auth-router/callback?code=c&state=${encodeURIComponent('{"provider":"  "}')}`,
    },
  ])('refuses $name with a 400', ({ url }, ctx) =>
    covers('AUTHN-SEC-044', async (_ctx: unknown) => {
      const spy = vi.spyOn(guardsRecord.google, 'canActivate');
      const { status, body } = await supertest(app.getHttpServer()).get(url);

      expect({ status, errorCode: body.errorCode }).toEqual({
        status: 400,
        errorCode: 'AUTH_ROUTER_PROVIDER_MISSING_ERROR',
      });
      expect(spy).not.toHaveBeenCalled();
    })(ctx),
  );

  it(
    'refuses a call that is not HTTP before asking any provider guard',
    covers('AUTHN-SEC-040', async () => {
      const spy = vi.spyOn(guardsRecord.google, 'canActivate');
      const message = { query: { provider: 'google' } };
      const context = new ExecutionContextHost(
        [message, {}],
        RouterControllerFixture,
        RouterControllerFixture.prototype.login,
      );
      context.setType('rpc');

      await expect(
        moduleFixture.get(AuthRouterGuard).canActivate(context),
      ).rejects.toBeInstanceOf(AuthTransportUnsupportedException);
      expect(spy).not.toHaveBeenCalled();
    }),
  );

  describe(RouterControllerFixture.prototype.callback, () => {
    it('should call the Auth Router guard and return success response when provider is specified', async () => {
      const googleGuard = guardsRecord.google;
      const guardSpy = vi.spyOn(googleGuard, 'canActivate');

      const response = await supertest(app.getHttpServer())
        .get('/auth-router/callback?provider=google')
        .expect(200);

      // Verify the guard was called
      expect(guardSpy).toHaveBeenCalled();

      // Verify the response contains the expected data
      expect(response.body).toEqual({ ok: 'success' });

      // Verify the guard received the correct execution context
      const executionContext = guardSpy.mock.calls[0][0];
      const httpRequest = executionContext.switchToHttp().getRequest();
      expect(httpRequest.query.provider).toBe('google');

      // Verify the user was attached by the guard
      expect(httpRequest.user).toBeDefined();
      expect(httpRequest.user.id).toBe('fixture-user-allow');
      expect(httpRequest.user.provider).toBe('google');
    });
  });
});
