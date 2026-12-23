import { covers } from '@tsyche/assurance-ledger/covers';

import {
  type CanActivate,
  Controller,
  Get,
  Injectable,
  type Provider,
  type Type,
  UseGuards,
} from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { CqrsModule } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';

import { CoreModule, RouteAuditFailedException } from '@concepta/nestjs-core';

import { mockPasswordPortSettings } from '../../../__tests__/fixtures/ports/mock-password-port.provider.js';
import { mockUserPortSettings } from '../../../__tests__/fixtures/ports/mock-user-port.provider.js';
import {
  stubOtpPortSettings,
  stubRecoveryNotificationPortSettings,
  stubVerifyNotificationPortSettings,
} from '../../../__tests__/fixtures/ports/stub-unused-ports.fixture.js';
import { AuthenticationModule } from '../../../authentication.module.js';
import { type GuardsPolicySettingsInterface } from '../../../domain/policies/guards.policy.js';
import { AuthPublic } from '../../decorators/auth-public.decorator.js';
import { JwtGuard } from '../../strategies/jwt/jwt.guard.js';

const ROUTE =
  'No authentication guard runs on this route. Apply one, or mark the route @AuthPublic() if it is open on purpose.';
const NONE =
  'No authentication guard runs on any route. Configure settings.strategies.jwt to register the JWT guard globally, or mark the routes that are open on purpose with @AuthPublic().';
const OFF =
  'Authentication guards are turned off (settings.guards.enable is false), so the JWT guard lets every call through. Turn them back on.';

const audit = (lines: string[]) =>
  `The route audit found ${lines.length} violation(s):\n` +
  lines.map((line) => `  - [requireAuth] ${line}`).join('\n');

@Controller('mixed')
class MixedRoutes {
  @UseGuards(JwtGuard)
  @Get('guarded')
  guarded(): void {}

  @Get('first')
  first(): void {}

  @Get('second')
  second(): void {}

  @AuthPublic()
  @Get('public')
  open(): void {}
}

@Controller('guarded-controller')
@UseGuards(JwtGuard)
class GuardedController {
  @Get()
  list(): void {}
}

@Controller('open')
class OpenRoutes {
  @Get('first')
  first(): void {}

  @Get('second')
  second(): void {}
}

@Controller('public')
class PublicRoutes {
  @AuthPublic()
  @Get('first')
  first(): void {}

  @UseGuards(JwtGuard)
  @Get('guarded')
  guarded(): void {}
}

@Injectable()
class PlainGuard implements CanActivate {
  canActivate(): boolean {
    return true;
  }
}

/** Boots an app with the route audit on; resolves when it starts. */
const boot = async (options: {
  controllers: Type[];
  appGuard?: false | CanActivate;
  guards?: GuardsPolicySettingsInterface;
  providers?: Provider[];
}): Promise<void> => {
  const moduleRef = await Test.createTestingModule({
    imports: [
      CqrsModule,
      CoreModule.forRoot({ routeAudit: {} }),
      AuthenticationModule.forRoot({
        ...(options.appGuard === undefined
          ? {}
          : { appGuard: options.appGuard }),
        settings: {
          jwt: {
            access: {
              secret: 'a'.repeat(32),
              signOptions: { expiresIn: '1h' },
            },
            refresh: {
              secret: 'b'.repeat(32),
              signOptions: { expiresIn: '7d' },
            },
          },
          strategies: { jwt: {} },
          guards: options.guards,
        },
        ports: {
          user: mockUserPortSettings,
          password: mockPasswordPortSettings,
          otp: stubOtpPortSettings,
          recoveryNotification: stubRecoveryNotificationPortSettings,
          verifyNotification: stubVerifyNotificationPortSettings,
        },
      }),
    ],
    controllers: options.controllers,
    providers: options.providers ?? [],
  }).compile();

  // `close` waits on the start, so it rejects with the same error.
  try {
    await moduleRef.init();
  } finally {
    await moduleRef.close();
  }
};

const failureOf = (options: Parameters<typeof boot>[0]) =>
  boot(options).then(
    () => undefined,
    (error: unknown) => error,
  );

// requireAuth through real applications, the routes as Nest scans them.
describe('requireAuth in an application', () => {
  it(
    'reports once that guards are turned off',
    covers('AUTHN-SEC-056', async () => {
      const failure = await failureOf({
        controllers: [MixedRoutes],
        guards: { enable: false },
      });

      expect(failure).toBeInstanceOf(RouteAuditFailedException);
      expect(failure).toHaveProperty('message', audit([`application: ${OFF}`]));
    }),
  );

  it(
    'starts behind a guard given as appGuard',
    covers('AUTHN-SEC-057', async () => {
      await expect(
        boot({ controllers: [OpenRoutes], appGuard: new PlainGuard() }),
      ).resolves.toBeUndefined();
    }),
  );

  it(
    'flags each route no authentication guard runs on',
    covers(['AUTHN-SEC-058', 'AUTHN-SEC-061'], async () => {
      const failure = await failureOf({
        controllers: [MixedRoutes, GuardedController],
        appGuard: false,
      });

      expect(failure).toHaveProperty(
        'message',
        audit([`GET /mixed/first: ${ROUTE}`, `GET /mixed/second: ${ROUTE}`]),
      );
    }),
  );

  it(
    'reports once when no route is authenticated',
    covers('AUTHN-SEC-059', async () => {
      const failure = await failureOf({
        controllers: [OpenRoutes],
        appGuard: false,
      });

      expect(failure).toHaveProperty(
        'message',
        audit([`application: ${NONE}`]),
      );
    }),
  );

  it(
    'does not count a plain-object guard because the appGuard is one',
    covers('AUTHN-SEC-060', async () => {
      const failure = await failureOf({
        controllers: [MixedRoutes, GuardedController],
        appGuard: { canActivate: () => true },
        providers: [
          { provide: APP_GUARD, useValue: { canActivate: () => true } },
        ],
      });

      expect(failure).toHaveProperty(
        'message',
        audit([`GET /mixed/first: ${ROUTE}`, `GET /mixed/second: ${ROUTE}`]),
      );
    }),
  );

  it(
    'exempts a route marked @AuthPublic()',
    covers('AUTHN-SEC-061', async () => {
      await expect(
        boot({ controllers: [PublicRoutes], appGuard: false }),
      ).resolves.toBeUndefined();
    }),
  );
});
