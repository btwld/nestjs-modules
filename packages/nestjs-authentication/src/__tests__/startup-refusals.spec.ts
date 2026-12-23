import { covers } from '@tsyche/assurance-ledger/covers';

import { CqrsModule } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';

import { AuthenticationModule } from '../authentication.module.js';
import { GuardsPolicy } from '../domain/policies/guards.policy.js';
import { type AuthenticationPortsInterface } from '../infrastructure/config/interfaces/authentication-options.interface.js';
import { type AuthenticationSettingsInterface } from '../infrastructure/config/interfaces/authentication-settings.interface.js';
import { AuthenticationFeatureConfigException } from '../infrastructure/exceptions/authentication-feature-config.exception.js';

import { mockPasswordPortSettings } from './fixtures/ports/mock-password-port.provider.js';
import { mockUserPortSettings } from './fixtures/ports/mock-user-port.provider.js';
import {
  stubOtpPortSettings,
  stubRecoveryNotificationPortSettings,
  stubVerifyNotificationPortSettings,
} from './fixtures/ports/stub-unused-ports.fixture.js';

const JWT: AuthenticationSettingsInterface['jwt'] = {
  access: { secret: 'a'.repeat(32), signOptions: { expiresIn: '1h' } },
  refresh: { secret: 'b'.repeat(32), signOptions: { expiresIn: '7d' } },
};

/** Every port, less the ones named: the type keeps them, the value doesn't. */
const portsWithout = (
  ...left: (keyof AuthenticationPortsInterface)[]
): AuthenticationPortsInterface => {
  const ports: AuthenticationPortsInterface = {
    user: mockUserPortSettings,
    password: mockPasswordPortSettings,
    otp: stubOtpPortSettings,
    recoveryNotification: stubRecoveryNotificationPortSettings,
    verifyNotification: stubVerifyNotificationPortSettings,
  };
  left.forEach((key) => Reflect.deleteProperty(ports, key));
  return ports;
};

const RECOVERY_PORTS: {
  left: keyof AuthenticationPortsInterface;
  port: string;
}[] = [
  { left: 'otp', port: 'OtpPort' },
  { left: 'user', port: 'UserPort' },
  { left: 'password', port: 'PasswordPort' },
  { left: 'recoveryNotification', port: 'RecoveryNotificationPort' },
];

const VERIFY_PORTS: typeof RECOVERY_PORTS = [
  { left: 'otp', port: 'OtpPort' },
  { left: 'user', port: 'UserPort' },
  { left: 'verifyNotification', port: 'VerifyNotificationPort' },
];

type StartupRow = {
  name: string;
  id:
    | 'AUTHN-SEC-047'
    | 'AUTHN-SEC-049'
    | 'AUTHN-SEC-051'
    | 'AUTHN-SEC-052'
    | 'AUTHN-SEC-053';
  settings: AuthenticationSettingsInterface;
  ports?: AuthenticationPortsInterface;
  refusal: AuthenticationFeatureConfigException;
};

const start = (
  settings: AuthenticationSettingsInterface,
  ports?: AuthenticationPortsInterface,
) =>
  Test.createTestingModule({
    imports: [
      CqrsModule,
      AuthenticationModule.forRoot({ appGuard: false, settings, ports }),
    ],
  }).compile();

// Each feature refuses to start, through the real module, without what it
// needs.
describe('startup refusals', () => {
  it.for<StartupRow>([
    {
      name: 'the jwt strategy without settings.jwt',
      id: 'AUTHN-SEC-047',
      settings: { strategies: { jwt: {} } },
      ports: portsWithout(),
      refusal: new AuthenticationFeatureConfigException('jwt strategy', [
        'jwt token config',
      ]),
    },
    {
      name: 'the refresh strategy without settings.jwt',
      id: 'AUTHN-SEC-049',
      settings: { strategies: { refresh: {} } },
      ports: portsWithout(),
      refusal: new AuthenticationFeatureConfigException('refresh strategy', [
        'jwt token config',
      ]),
    },
    {
      name: 'local sign-in without ports',
      id: 'AUTHN-SEC-051',
      settings: { jwt: JWT, strategies: { local: {} } },
      refusal: new AuthenticationFeatureConfigException('local strategy', [
        'UserPort',
        'PasswordPort',
      ]),
    },
    {
      name: 'local sign-in without the user port',
      id: 'AUTHN-SEC-051',
      settings: { jwt: JWT, strategies: { local: {} } },
      ports: portsWithout('user'),
      refusal: new AuthenticationFeatureConfigException('local strategy', [
        'UserPort',
      ]),
    },
    {
      name: 'local sign-in without the password port',
      id: 'AUTHN-SEC-051',
      settings: { jwt: JWT, strategies: { local: {} } },
      ports: portsWithout('password'),
      refusal: new AuthenticationFeatureConfigException('local strategy', [
        'PasswordPort',
      ]),
    },
    ...RECOVERY_PORTS.map(({ left, port }): StartupRow => ({
      name: `recovery without the ${left} port`,
      id: 'AUTHN-SEC-052',
      settings: { jwt: JWT, mfa: { recovery: {} } },
      ports: portsWithout(left),
      refusal: new AuthenticationFeatureConfigException('mfa.recovery', [port]),
    })),
    ...VERIFY_PORTS.map(({ left, port }): StartupRow => ({
      name: `verification without the ${left} port`,
      id: 'AUTHN-SEC-053',
      settings: { jwt: JWT, mfa: { verify: {} } },
      ports: portsWithout(left),
      refusal: new AuthenticationFeatureConfigException('mfa.verify', [port]),
    })),
  ])('fails startup with $name', ({ id, settings, ports, refusal }, ctx) =>
    covers(id, async (_ctx: unknown) => {
      await expect(start(settings, ports)).rejects.toThrow(refusal);
    })(ctx),
  );

  it(
    'turns guards on, with no disable callback, without settings.guards',
    covers('AUTHN-SEC-055', async () => {
      const moduleRef = await start({ jwt: JWT }, portsWithout());
      const policy = moduleRef.get(GuardsPolicy);

      expect(policy.enable).toBe(true);
      expect(
        policy.disable(Object.create(null), { canActivate: () => true }),
      ).toBe(false);
      await moduleRef.close();
    }),
  );
});
