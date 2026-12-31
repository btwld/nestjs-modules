import { randomUUID } from 'crypto';

import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';

import { type INestApplication } from '@nestjs/common';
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
  AUTHENTICATION_PASSWORD_PORT_TOKEN,
  AUTHENTICATION_RECOVERY_NOTIFICATION_PORT_TOKEN,
  AUTHENTICATION_USER_PORT_TOKEN,
  AUTHENTICATION_VERIFY_NOTIFICATION_PORT_TOKEN,
} from '../../../authentication.constants.js';
import { AuthenticationModule } from '../../../authentication.module.js';
import { type AuthenticationMfaSettingsInterface } from '../../config/interfaces/authentication-settings.interface.js';
import { RecoveryController } from '../recovery/__tests__/fixtures/recovery.controller.fixture.js';
import { VerifyControllerFixture } from '../verify/__tests__/fixtures/verify.controller.fixture.js';

const ANA = {
  id: 'ana-id',
  email: 'ana@example.com',
  username: 'ana',
  active: true,
};
const BEN = {
  id: 'ben-id',
  email: 'ben@example.com',
  username: 'ben',
  active: true,
};

/**
 * The app's side of the ports, in memory: users, a passcode store that
 * matches by namespace and category, and spies on what is sent and set.
 */
const appPorts = () => {
  const users = new Map([ANA, BEN].map((user) => [user.id, user]));
  // Each passcode as the app's store holds it.
  const passcodes: {
    namespace: string;
    category: string;
    passcode: string;
    assigneeId: string;
  }[] = [];
  const created = vi.fn();
  const consumed = vi.fn();
  const cleared = vi.fn();
  const setPassword = vi.fn();
  const sendRecoverLogin = vi.fn();
  const sendRecoverPassword = vi.fn();
  const sendPasswordUpdated = vi.fn();
  const sendVerify = vi.fn();
  const confirmEmail = vi.fn(
    async (_ctx: unknown, id: string) => users.get(id) ?? null,
  );
  const matches = (
    stored: (typeof passcodes)[number],
    namespace: string,
    category: string,
  ) => stored.namespace === namespace && stored.category === category;

  return {
    users,
    passcodes,
    created,
    consumed,
    cleared,
    setPassword,
    sendRecoverLogin,
    sendRecoverPassword,
    sendPasswordUpdated,
    sendVerify,
    confirmEmail,
    /** A passcode stored as the module would have created it. */
    store(namespace: string, category: string, assigneeId: string) {
      const passcode = randomUUID();
      passcodes.push({ namespace, category, passcode, assigneeId });
      return passcode;
    },
    user: {
      getByEmail: async (_ctx: unknown, email: string) =>
        [...users.values()].find((user) => user.email === email) ?? null,
      getById: async (_ctx: unknown, id: string) => users.get(id) ?? null,
      confirmEmail,
    },
    password: { setPassword },
    otp: {
      create: async (
        ctx: unknown,
        namespace: string,
        otp: { category: string; assigneeId: string },
        options?: unknown,
      ) => {
        created(ctx, namespace, otp, options);
        const passcode = randomUUID();
        passcodes.push({
          namespace,
          category: otp.category,
          passcode,
          assigneeId: otp.assigneeId,
        });
        return { passcode, expirationDate: new Date() };
      },
      validate: async (
        _ctx: unknown,
        namespace: string,
        otp: { category: string; passcode: string },
      ) => {
        const found = passcodes.find(
          (stored) =>
            matches(stored, namespace, otp.category) &&
            stored.passcode === otp.passcode,
        );
        return found ? { assigneeId: found.assigneeId } : null;
      },
      consume: async (
        _ctx: unknown,
        namespace: string,
        otp: { category: string; passcode: string },
      ) => {
        consumed(namespace, otp);
        const at = passcodes.findIndex(
          (stored) =>
            matches(stored, namespace, otp.category) &&
            stored.passcode === otp.passcode,
        );
        if (at < 0) return null;
        const [found] = passcodes.splice(at, 1);
        return { assigneeId: found.assigneeId };
      },
      clear: async (
        _ctx: unknown,
        namespace: string,
        otp: { category: string; assigneeId: string },
      ) => {
        cleared(namespace, otp);
        for (let at = passcodes.length - 1; at >= 0; at--) {
          const stored = passcodes[at];
          if (
            matches(stored, namespace, otp.category) &&
            stored.assigneeId === otp.assigneeId
          ) {
            passcodes.splice(at, 1);
          }
        }
      },
    },
  };
};

const MFA: AuthenticationMfaSettingsInterface = {
  recovery: {
    otp: { category: 'app-recovery', namespace: 'appOtp', expiresIn: '15m' },
  },
  verify: {
    otp: { category: 'app-verify', namespace: 'appOtp', expiresIn: '2h' },
  },
};

const start = async (
  ports: ReturnType<typeof appPorts>,
  mfa: AuthenticationMfaSettingsInterface = MFA,
) => {
  const moduleRef = await Test.createTestingModule({
    imports: [
      CqrsModule,
      AuthenticationModule.forRoot({
        appGuard: false,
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
          mfa,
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
    controllers: [RecoveryController, VerifyControllerFixture],
  })
    .overrideProvider(AUTHENTICATION_USER_PORT_TOKEN)
    .useValue(ports.user)
    .overrideProvider(AUTHENTICATION_PASSWORD_PORT_TOKEN)
    .useValue(ports.password)
    .overrideProvider(AUTHENTICATION_OTP_PORT_TOKEN)
    .useValue(ports.otp)
    .overrideProvider(AUTHENTICATION_RECOVERY_NOTIFICATION_PORT_TOKEN)
    .useValue({
      sendRecoverLogin: ports.sendRecoverLogin,
      sendRecoverPassword: ports.sendRecoverPassword,
      sendPasswordUpdated: ports.sendPasswordUpdated,
    })
    .overrideProvider(AUTHENTICATION_VERIFY_NOTIFICATION_PORT_TOKEN)
    .useValue({ sendVerify: ports.sendVerify })
    .compile();
  const app = moduleRef.createNestApplication();
  await app.init();
  return app;
};

// The recovery and verification flows through the real services and
// controllers; the ports are the app's, in memory.
describe('passcode flows (e2e)', () => {
  let app: INestApplication;
  let ports: ReturnType<typeof appPorts>;

  beforeEach(async () => {
    ports = appPorts();
    app = await start(ports);
  });

  afterEach(async () => {
    await app.close();
  });

  const updatePassword = (passcode: string) =>
    supertest(app.getHttpServer())
      .patch('/auth/recovery/password')
      .send({ passcode, newPassword: 'a-new-password' });
  const confirm = (passcode: string) =>
    supertest(app.getHttpServer())
      .patch('/auth/verify/confirm')
      .send({ passcode });

  // An email no user has: nothing is sent, no passcode is made, and the
  // answer is the one a known email gets.
  it.for<{
    name: string;
    path: string;
    sends: 'sendRecoverLogin' | 'sendRecoverPassword' | 'sendVerify';
  }>([
    {
      name: 'login recovery',
      path: '/auth/recovery/login',
      sends: 'sendRecoverLogin',
    },
    {
      name: 'password recovery',
      path: '/auth/recovery/password',
      sends: 'sendRecoverPassword',
    },
    { name: 'verification', path: '/auth/verify/send', sends: 'sendVerify' },
  ])(
    'answers $name for an unknown email as for a known one, sending and creating nothing',
    ({ path, sends }, ctx) =>
      covers('AUTHN-SEC-024', async (_ctx: unknown) => {
        const request = (email: string) =>
          supertest(app.getHttpServer())
            .post(path)
            .send({ email })
            .then(({ status, body }) => ({ status, body }));

        const unknown = await request('nobody@example.com');
        expect(ports[sends]).not.toHaveBeenCalled();
        expect(ports.created).not.toHaveBeenCalled();
        expect(ports.passcodes).toEqual([]);

        const known = await request(ANA.email);
        expect(unknown).toEqual(known);
        expect(ports[sends]).toHaveBeenCalledTimes(1);
      })(ctx),
  );

  it.for<{
    name: string;
    path: string;
    sends: 'sendRecoverPassword' | 'sendVerify';
    otp: object;
  }>([
    {
      name: 'password recovery',
      path: '/auth/recovery/password',
      sends: 'sendRecoverPassword',
      otp: { category: 'app-recovery', type: 'uuid', expiresIn: '15m' },
    },
    {
      name: 'verification',
      path: '/auth/verify/send',
      sends: 'sendVerify',
      otp: { category: 'app-verify', type: 'uuid', expiresIn: '2h' },
    },
  ])(
    'creates the $name passcode for the user the email names and sends it only there',
    ({ path, sends, otp }, ctx) =>
      covers('AUTHN-SEC-025', async (_ctx: unknown) => {
        await supertest(app.getHttpServer())
          .post(path)
          .send({ email: ANA.email });

        expect(ports.created).toHaveBeenCalledTimes(1);
        expect(ports.created).toHaveBeenCalledWith(
          expect.anything(),
          'appOtp',
          expect.objectContaining({ ...otp, assigneeId: ANA.id }),
          expect.anything(),
        );
        expect(ports[sends]).toHaveBeenCalledTimes(1);
        expect(ports[sends]).toHaveBeenCalledWith(
          expect.anything(),
          ANA.email,
          expect.objectContaining({ passcode: ports.passcodes[0].passcode }),
        );
      })(ctx),
  );

  it(
    'sets the new password for the passcode’s user only',
    covers('AUTHN-SEC-026', async () => {
      const passcode = ports.store('appOtp', 'app-recovery', ANA.id);

      await updatePassword(passcode).expect(200);

      expect(ports.setPassword).toHaveBeenCalledTimes(1);
      expect(ports.setPassword).toHaveBeenCalledWith(
        expect.anything(),
        'a-new-password',
        ANA.id,
      );
    }),
  );

  it.for<{ name: string; arrange: (p: ReturnType<typeof appPorts>) => string }>(
    [
      {
        name: 'a passcode that does not validate',
        arrange: () => randomUUID(),
      },
      {
        name: 'a passcode whose user is gone',
        arrange: (p) => {
          const passcode = p.store('appOtp', 'app-recovery', ANA.id);
          p.users.delete(ANA.id);
          return passcode;
        },
      },
    ],
  )('sets no password for $name', ({ arrange }, ctx) =>
    covers('AUTHN-SEC-026', async (_ctx: unknown) => {
      const { status, body } = await updatePassword(arrange(ports));

      expect({ status, errorCode: body.errorCode }).toEqual({
        status: 400,
        errorCode: 'AUTH_RECOVERY_OTP_INVALID_ERROR',
      });
      expect(ports.setPassword).not.toHaveBeenCalled();
    })(ctx),
  );

  it(
    'notifies the user and clears their recovery passcodes, and no one else’s',
    covers('AUTHN-SEC-027', async () => {
      const used = ports.store('appOtp', 'app-recovery', ANA.id);
      ports.store('appOtp', 'app-recovery', ANA.id);
      const verifyPasscode = ports.store('appOtp', 'app-verify', ANA.id);
      const bens = ports.store('appOtp', 'app-recovery', BEN.id);

      await updatePassword(used).expect(200);

      expect(ports.sendPasswordUpdated).toHaveBeenCalledTimes(1);
      expect(ports.sendPasswordUpdated).toHaveBeenCalledWith(
        expect.anything(),
        ANA.email,
      );
      expect(ports.passcodes.map(({ passcode }) => passcode).sort()).toEqual(
        [verifyPasscode, bens].sort(),
      );
    }),
  );

  it.for<{ name: string; path: 'recovery' | 'verify'; category: string }>([
    {
      name: 'a verification passcode for a password update',
      path: 'recovery',
      category: 'app-verify',
    },
    {
      name: 'a recovery passcode for a confirmation',
      path: 'verify',
      category: 'app-recovery',
    },
  ])('refuses $name', ({ path, category }, ctx) =>
    covers('AUTHN-SEC-028', async (_ctx: unknown) => {
      const passcode = ports.store('appOtp', category, ANA.id);

      await (path === 'recovery' ? updatePassword : confirm)(passcode).expect(
        400,
      );
      expect(ports.setPassword).not.toHaveBeenCalled();
      expect(ports.confirmEmail).not.toHaveBeenCalled();
      expect(ports.passcodes).toHaveLength(1);
    })(ctx),
  );

  // What authentication itself sends the OTP port, whatever the store does.
  it.for<{ name: string; path: 'recovery' | 'verify'; category: string }>([
    { name: 'a password update', path: 'recovery', category: 'app-recovery' },
    { name: 'a confirmation', path: 'verify', category: 'app-verify' },
  ])(
    'asks the OTP port with its own namespace and category for $name',
    ({ path, category }, ctx) =>
      covers('AUTHN-SEC-028', async (_ctx: unknown) => {
        const passcode = ports.store('appOtp', category, ANA.id);

        await (path === 'recovery' ? updatePassword : confirm)(passcode).expect(
          200,
        );

        expect(ports.consumed.mock.calls).toEqual([
          ['appOtp', { category, passcode }],
        ]);
        expect(ports.cleared.mock.calls).toEqual([
          ['appOtp', { category, assigneeId: ANA.id }],
        ]);
      })(ctx),
  );

  it(
    'refuses a passcode of its own category in another namespace',
    covers('AUTHN-SEC-028', async () => {
      const passcode = ports.store('otherOtp', 'app-recovery', ANA.id);

      await updatePassword(passcode).expect(400);
      expect(ports.setPassword).not.toHaveBeenCalled();
    }),
  );

  it.for<{ name: string; arrange: (p: ReturnType<typeof appPorts>) => string }>(
    [
      {
        name: 'a passcode that does not validate',
        arrange: () => randomUUID(),
      },
      {
        name: 'a passcode whose confirmation finds no user',
        arrange: (p) => {
          const passcode = p.store('appOtp', 'app-verify', ANA.id);
          p.users.delete(ANA.id);
          return passcode;
        },
      },
    ],
  )('refuses to confirm with $name', ({ arrange }, ctx) =>
    covers('AUTHN-SEC-029', async (_ctx: unknown) => {
      const { status, body } = await confirm(arrange(ports));

      expect({ status, errorCode: body.errorCode }).toEqual({
        status: 400,
        errorCode: 'AUTH_VERIFY_OTP_INVALID_ERROR',
      });
    })(ctx),
  );
});
