import { covers } from '@tsyche/assurance-ledger/covers';

import { Controller, Post, type Type, UseGuards } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';

import { CoreModule } from '@concepta/nestjs-core';

import { mockPasswordPortSettings } from '../../../__tests__/fixtures/ports/mock-password-port.provider.js';
import { mockUserPortSettings } from '../../../__tests__/fixtures/ports/mock-user-port.provider.js';
import {
  stubOtpPortSettings,
  stubRecoveryNotificationPortSettings,
  stubVerifyNotificationPortSettings,
} from '../../../__tests__/fixtures/ports/stub-unused-ports.fixture.js';
import { AuthenticationModule } from '../../../authentication.module.js';
import { AuthPublic } from '../../decorators/auth-public.decorator.js';
import { JwtGuard } from '../../strategies/jwt/jwt.guard.js';
import { LocalGuard } from '../../strategies/local/local.guard.js';
import { RefreshGuard } from '../../strategies/refresh/refresh.guard.js';

@Controller('auth')
@AuthPublic({ classLevel: true })
class SignInRoutes {
  @UseGuards(LocalGuard)
  @Post('login')
  login(): void {}

  @UseGuards(RefreshGuard)
  @Post('refresh')
  refresh(): void {}
}

// @AuthPublic() opens the JWT guard, so it signs nobody in here.
@Controller('opened')
class OpenedRoutes {
  @AuthPublic()
  @UseGuards(JwtGuard)
  @Post()
  create(): void {}
}

/** Boots an app with the route audit on; resolves when it starts. */
const boot = async (controllers: Type[]): Promise<void> => {
  const moduleRef = await Test.createTestingModule({
    imports: [
      CqrsModule,
      CoreModule.forRoot({ routeAudit: {} }),
      AuthenticationModule.forRoot({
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
          strategies: { jwt: {}, local: {}, refresh: {} },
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
    controllers,
  }).compile();

  // `close` waits on the start, so it rejects with the same error.
  try {
    await moduleRef.init();
  } finally {
    await moduleRef.close();
  }
};

// core's requirePrivateWrites with the module's own guards.
describe('requirePrivateWrites in an application', () => {
  it(
    'lets a public sign-in or refresh write through with no allow entry',
    covers('AUTHN-SEC-069', async () => {
      await expect(boot([SignInRoutes])).resolves.toBeUndefined();
    }),
  );

  it(
    'flags a public write whose only guard the public mark opens',
    covers('AUTHN-SEC-069', async () => {
      await expect(boot([OpenedRoutes])).rejects.toThrow(
        '[requirePrivateWrites] POST /opened:',
      );
    }),
  );
});
