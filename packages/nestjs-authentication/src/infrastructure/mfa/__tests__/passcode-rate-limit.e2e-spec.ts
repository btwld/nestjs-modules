import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';

import {
  HttpException,
  HttpStatus,
  type INestApplication,
  Module,
} from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';

import { mockPasswordPortSettings } from '../../../__tests__/fixtures/ports/mock-password-port.provider.js';
import { mockUserPortSettings } from '../../../__tests__/fixtures/ports/mock-user-port.provider.js';
import {
  stubOtpPortSettings,
  stubRecoveryNotificationPortSettings,
  stubVerifyNotificationPortSettings,
} from '../../../__tests__/fixtures/ports/stub-unused-ports.fixture.js';
import {
  AUTHENTICATION_OTP_PORT_TOKEN,
  AUTHENTICATION_RECOVERY_NOTIFICATION_PORT_TOKEN,
  AUTHENTICATION_USER_PORT_TOKEN,
  AUTHENTICATION_VERIFY_NOTIFICATION_PORT_TOKEN,
} from '../../../authentication.constants.js';
import { AuthenticationModule } from '../../../authentication.module.js';
import { RecoveryController } from '../recovery/__tests__/fixtures/recovery.controller.fixture.js';
import { VerifyControllerFixture } from '../verify/__tests__/fixtures/verify.controller.fixture.js';

const SENT = 'sent@example.com';
const LIMITED = 'limited@example.com';
const UNKNOWN = 'nobody@example.com';

@Module({
  imports: [
    CqrsModule,
    AuthenticationModule.forRoot({
      appGuard: false,
      settings: {
        jwt: {
          access: {
            secret: 'test-access-secret',
            signOptions: { expiresIn: '1h' },
          },
          refresh: {
            secret: 'test-refresh-secret',
            signOptions: { expiresIn: '7d' },
          },
        },
        mfa: { recovery: {}, verify: {} },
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
})
class PasscodeAppFixture {}

// A known email past its passcode limit is answered as an unknown one is.
describe('passcode requests past the rate limit (e2e)', () => {
  let app: INestApplication;
  const sendRecoverPassword = vi.fn();
  const sendVerify = vi.fn();

  beforeEach(async () => {
    sendRecoverPassword.mockReset();
    sendVerify.mockReset();
    const moduleRef = await Test.createTestingModule({
      imports: [PasscodeAppFixture],
      controllers: [RecoveryController, VerifyControllerFixture],
    })
      .overrideProvider(AUTHENTICATION_USER_PORT_TOKEN)
      .useValue({
        getByEmail: async (_ctx: unknown, email: string) =>
          email === UNKNOWN
            ? null
            : { id: email, email, username: email, active: true },
      })
      .overrideProvider(AUTHENTICATION_OTP_PORT_TOKEN)
      .useValue({
        create: async (
          _ctx: unknown,
          _namespace: string,
          otp: { assigneeId: string },
        ) => {
          if (otp.assigneeId === LIMITED) {
            throw new HttpException(
              'Passcode limit reached for this user',
              HttpStatus.TOO_MANY_REQUESTS,
            );
          }
          return { passcode: 'PASSCODE', expirationDate: new Date() };
        },
      })
      .overrideProvider(AUTHENTICATION_RECOVERY_NOTIFICATION_PORT_TOKEN)
      .useValue({ sendRecoverPassword })
      .overrideProvider(AUTHENTICATION_VERIFY_NOTIFICATION_PORT_TOKEN)
      .useValue({ sendVerify })
      .compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it.for<{ feature: string; path: string; sends: typeof sendVerify }>([
    {
      feature: 'password recovery',
      path: '/auth/recovery/password',
      sends: sendRecoverPassword,
    },
    { feature: 'verification', path: '/auth/verify/send', sends: sendVerify },
  ])(
    'answers $feature for a limited email with the same status and body',
    ({ path, sends }, ctx) =>
      covers('AUTHN-SEC-024', async (_ctx: unknown) => {
        const request = (email: string) =>
          supertest(app.getHttpServer())
            .post(path)
            .send({ email })
            .then(({ status, body }) => ({ status, body }));

        const unknown = await request(UNKNOWN);
        const limited = await request(LIMITED);
        const sent = await request(SENT);

        expect(limited).toEqual(unknown);
        expect(sent).toEqual(unknown);
        expect(unknown.status).toBeLessThan(300);
        // Only the email under its limit was sent a passcode.
        expect(sends).toHaveBeenCalledTimes(1);
        expect(sends).toHaveBeenCalledWith(
          expect.anything(),
          SENT,
          expect.anything(),
        );
      })(ctx),
  );
});
