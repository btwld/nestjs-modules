import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';

import {
  Controller,
  Get,
  type INestApplication,
  Module,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';

import { CoreModule, RouteAuditFailedException } from '@concepta/nestjs-core';

import { AuthenticationModule } from '../authentication.module.js';
import { type AuthenticatedUserInterface } from '../domain/interfaces/authenticated-user.interface.js';
import { type AuthenticationSettingsInterface } from '../infrastructure/config/interfaces/authentication-settings.interface.js';
import { AuthPublic } from '../infrastructure/decorators/auth-public.decorator.js';
import { AuthUser } from '../infrastructure/decorators/auth-user.decorator.js';
import {
  OWN_GUARD_USER,
  RequestUserOnlyGuardFixture,
} from '../infrastructure/strategies/jwt/__tests__/fixtures/request-user-only.guard.fixture.js';
import { LOGIN_SUCCESS } from '../infrastructure/strategies/local/__tests__/fixtures/constants.js';
import { UserModuleFixture as LocalUserModuleFixture } from '../infrastructure/strategies/local/__tests__/fixtures/user.module.fixture.js';
import { LocalGuard } from '../infrastructure/strategies/local/local.guard.js';

import { mockPasswordPortSettings } from './fixtures/ports/mock-password-port.provider.js';
import { mockUserPortSettings } from './fixtures/ports/mock-user-port.provider.js';
import {
  stubOtpPortSettings,
  stubRecoveryNotificationPortSettings,
  stubVerifyNotificationPortSettings,
} from './fixtures/ports/stub-unused-ports.fixture.js';
import { UserModuleFixture } from './fixtures/user.module.fixture.js';

const JWT: AuthenticationSettingsInterface['jwt'] = {
  access: { secret: 'a'.repeat(32), signOptions: { expiresIn: '1h' } },
  refresh: { secret: 'b'.repeat(32), signOptions: { expiresIn: '7d' } },
};

const PORTS = {
  user: mockUserPortSettings,
  password: mockPasswordPortSettings,
  otp: stubOtpPortSettings,
  recoveryNotification: stubRecoveryNotificationPortSettings,
  verifyNotification: stubVerifyNotificationPortSettings,
};

/** A feature module that registers authentication with register(). */
const featureWith = (settings: AuthenticationSettingsInterface) => {
  @Module({
    imports: [AuthenticationModule.register({ settings, ports: PORTS })],
  })
  class FeatureFixture {}
  return FeatureFixture;
};

/** Routes in the root module, outside the feature that registered the module. */
@Controller('root')
class RootRoutes {
  @AuthPublic()
  @UseGuards(RequestUserOnlyGuardFixture)
  @Get('own-guard')
  ownGuard(@AuthUser() user?: AuthenticatedUserInterface) {
    return { id: user?.id ?? null };
  }

  @Get('unmarked')
  unmarked() {
    return { ok: true };
  }
}

@Controller('auth')
class LoginRoutes {
  @UseGuards(LocalGuard)
  @Post('login')
  login(@AuthUser() user?: AuthenticatedUserInterface) {
    return { id: user?.id ?? null };
  }
}

const start = async (
  imports: Parameters<typeof Test.createTestingModule>[0]['imports'],
  controllers: (new () => object)[],
) => {
  const moduleRef = await Test.createTestingModule({
    imports: [CqrsModule, ...(imports ?? [])],
    controllers,
  }).compile();
  const app = moduleRef.createNestApplication();
  await app.init();
  return app;
};

// What a register() registration adds to the whole application.
describe('a register() registration (e2e)', () => {
  let app: INestApplication | undefined;

  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  it(
    'adds the user overlay to routes outside its module',
    covers('AUTHN-INV-024', async () => {
      app = await start(
        [UserModuleFixture, featureWith({ jwt: JWT })],
        [RootRoutes],
      );

      await supertest(app.getHttpServer())
        .get('/root/own-guard')
        .expect(200, { id: OWN_GUARD_USER.id });
    }),
  );

  it(
    'adds the application-wide JWT guard with settings.strategies.jwt',
    covers('AUTHN-INV-024', async () => {
      app = await start(
        [UserModuleFixture, featureWith({ jwt: JWT, strategies: { jwt: {} } })],
        [RootRoutes],
      );

      await supertest(app.getHttpServer()).get('/root/unmarked').expect(401);
    }),
  );

  it(
    'adds the requireAuth rule to the route audit',
    covers('AUTHN-INV-024', async () => {
      const failure = await start(
        [
          CoreModule.forRoot({ routeAudit: {} }),
          UserModuleFixture,
          featureWith({ jwt: JWT }),
        ],
        [RootRoutes],
      ).then(
        (started) => {
          app = started;
          return undefined;
        },
        (error: unknown) => error,
      );

      expect(failure).toBeInstanceOf(RouteAuditFailedException);
      expect(String(Reflect.get(Object(failure), 'message'))).toContain(
        '[requireAuth] GET /root/unmarked',
      );
    }),
  );
});

describe('local sign-in without a login schema (e2e)', () => {
  let app: INestApplication;

  afterEach(async () => {
    await app.close();
  });

  it(
    'fails every sign-in with a 500',
    covers('AUTHN-INV-016', async () => {
      app = await start(
        [
          LocalUserModuleFixture,
          AuthenticationModule.forRoot({
            appGuard: false,
            settings: {
              jwt: JWT,
              strategies: { local: { loginSchema: undefined } },
            },
            ports: PORTS,
          }),
        ],
        [LoginRoutes],
      );

      await supertest(app.getHttpServer())
        .post('/auth/login')
        .send(LOGIN_SUCCESS)
        .expect(500);
    }),
  );
});
