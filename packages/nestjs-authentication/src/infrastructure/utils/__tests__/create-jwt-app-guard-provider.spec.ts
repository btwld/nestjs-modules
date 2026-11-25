import { type CanActivate } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';

import { covers } from '../../../manifest.covers.js';
import { type AuthenticationOptionsExtrasInterface } from '../../config/interfaces/authentication-options-extras.interface.js';
import { type AuthenticationOptionsInterface } from '../../config/interfaces/authentication-options.interface.js';
import { createJwtAppGuardProvider } from '../create-jwt-app-guard-provider.js';

const OPTIONS = Symbol('options');

/** The global guard `forRoot` would register, from its options and extras. */
function appGuardFor(
  options: AuthenticationOptionsInterface,
  extras: AuthenticationOptionsExtrasInterface,
  defaultGuard: CanActivate,
): unknown {
  const provider = createJwtAppGuardProvider(OPTIONS, extras);
  if (!('useFactory' in provider)) {
    throw new Error('expected a factory provider');
  }
  expect(provider.provide).toBe(APP_GUARD);
  return provider.useFactory(options, defaultGuard);
}

const WITH_JWT: AuthenticationOptionsInterface = {
  settings: { strategies: { jwt: {} } },
};

describe('createJwtAppGuardProvider', () => {
  const defaultGuard: CanActivate = { canActivate: () => true };
  const yours: CanActivate = { canActivate: () => false };

  it(
    'should register the default JWT guard when no appGuard is given',
    covers('AUTHN-SEC-054', () => {
      expect(appGuardFor(WITH_JWT, {}, defaultGuard)).toBe(defaultGuard);
    }),
  );

  it(
    'should register the appGuard instance itself, not one built for it',
    covers(['AUTHN-INV-019', 'AUTHN-FEAT-011'], () => {
      expect(appGuardFor(WITH_JWT, { appGuard: yours }, defaultGuard)).toBe(
        yours,
      );
    }),
  );

  it(
    'should register no global guard when appGuard is false',
    covers('AUTHN-INV-018', () => {
      expect(appGuardFor(WITH_JWT, { appGuard: false }, defaultGuard)).toBe(
        null,
      );
    }),
  );

  it.for<{ name: string; options: AuthenticationOptionsInterface }>([
    { name: 'no settings', options: {} },
    { name: 'no strategies', options: { settings: {} } },
    { name: 'no jwt strategy', options: { settings: { strategies: {} } } },
  ])(
    'should ignore appGuard with $name, registering no global guard',
    ({ options }, ctx) =>
      covers('AUTHN-INV-020', (_ctx: unknown) => {
        expect(appGuardFor(options, { appGuard: yours }, defaultGuard)).toBe(
          null,
        );
      })(ctx),
  );
});
