import { covers } from '@tsyche/assurance-ledger/covers';
import { sign } from 'jsonwebtoken';
import supertest from 'supertest';

import { Controller, Get, type INestApplication } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';

import { AuthenticationModule } from '../authentication.module.js';
import { AuthPublic } from '../infrastructure/decorators/auth-public.decorator.js';
import { JwtGuard } from '../infrastructure/strategies/jwt/jwt.guard.js';

import { mockPasswordPortSettings } from './fixtures/ports/mock-password-port.provider.js';
import { mockUserPortSettings } from './fixtures/ports/mock-user-port.provider.js';
import {
  stubOtpPortSettings,
  stubRecoveryNotificationPortSettings,
  stubVerifyNotificationPortSettings,
} from './fixtures/ports/stub-unused-ports.fixture.js';
import {
  FIXTURE_USER,
  UserModuleFixture,
} from './fixtures/user.module.fixture.js';

const ACCESS_SECRET = 'a'.repeat(32);

@Controller('routes')
class RoutesFixture {
  @Get('unmarked')
  unmarked() {
    return { ok: true };
  }

  @AuthPublic()
  @Get('public')
  open() {
    return { ok: true };
  }
}

const testingModule = () =>
  Test.createTestingModule({
    imports: [
      CqrsModule,
      UserModuleFixture,
      AuthenticationModule.forRoot({
        settings: {
          jwt: {
            access: {
              secret: ACCESS_SECRET,
              signOptions: { expiresIn: '1h' },
            },
            refresh: {
              secret: 'b'.repeat(32),
              signOptions: { expiresIn: '7d' },
            },
          },
          strategies: { jwt: {} },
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
    controllers: [RoutesFixture],
  });

// With the JWT strategy and no appGuard, the module's
// own boot makes JwtGuard guard every route that isn't opened.
describe('the application-wide JWT guard (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    app = (await testingModule().compile()).createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it(
    'guards a route nobody marked',
    covers('AUTHN-SEC-054', async () => {
      await supertest(app.getHttpServer()).get('/routes/unmarked').expect(401);
      await supertest(app.getHttpServer())
        .get('/routes/unmarked')
        .set(
          'Authorization',
          `Bearer ${sign({ sub: FIXTURE_USER.id, token_use: 'access' }, ACCESS_SECRET)}`,
        )
        .expect(200);
    }),
  );

  it(
    'lets a route opened with @AuthPublic() through',
    covers('AUTHN-SEC-054', async () => {
      await supertest(app.getHttpServer()).get('/routes/public').expect(200);
    }),
  );
});

// The README's way to skip authentication in a test: replace the guard the
// application-wide registration receives.
describe('replacing the application-wide JWT guard in a test (e2e)', () => {
  it('lets an unmarked route through the replacement', async () => {
    const app = (
      await testingModule()
        .overrideProvider(JwtGuard)
        .useValue({ canActivate: () => true })
        .compile()
    ).createNestApplication();
    await app.init();

    try {
      await supertest(app.getHttpServer()).get('/routes/unmarked').expect(200);
    } finally {
      await app.close();
    }
  });
});
