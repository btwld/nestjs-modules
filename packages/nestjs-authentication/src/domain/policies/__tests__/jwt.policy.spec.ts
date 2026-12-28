import { createPrivateKey, generateKeyPairSync } from 'node:crypto';

import { covers } from '@tsyche/assurance-ledger/covers';
import { type MockInstance } from 'vitest';

import { JwtSharedKeyException } from '../../exceptions/jwt-shared-key.exception.js';
import { type TokenOptionsInterface } from '../../interfaces/token-options.interface.js';
import { JwtPolicy } from '../jwt.policy.js';

describe(JwtPolicy.name, () => {
  let emitWarningSpy: MockInstance<typeof process.emitWarning>;

  beforeEach(() => {
    emitWarningSpy = vi
      .spyOn(process, 'emitWarning')
      .mockImplementation(() => undefined);
  });

  afterEach(() => {
    emitWarningSpy.mockRestore();
  });

  const strongSecret = 'a'.repeat(32);
  const otherStrongSecret = 'b'.repeat(32);
  const pair = generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const PEM = pair.privateKey
    .export({ format: 'pem', type: 'pkcs8' })
    .toString();
  const PUBLIC_PEM = pair.publicKey
    .export({ format: 'pem', type: 'spki' })
    .toString();
  const other = generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const OTHER_PEM = other.privateKey
    .export({ format: 'pem', type: 'pkcs8' })
    .toString();
  const OTHER_PUBLIC_PEM = other.publicKey
    .export({ format: 'pem', type: 'spki' })
    .toString();

  describe('construction', () => {
    it('should default to empty options when none provided', () => {
      const policy = new JwtPolicy({});

      expect(policy.access).toEqual({});
      expect(policy.refresh).toEqual({});
    });

    it('should expose provided access and refresh options', () => {
      const policy = new JwtPolicy({
        access: { secret: strongSecret, signOptions: { expiresIn: '15m' } },
        refresh: {
          secret: otherStrongSecret,
          signOptions: { expiresIn: '7d' },
        },
      });

      expect(policy.access).toEqual({
        secret: strongSecret,
        signOptions: { expiresIn: '15m' },
      });
      expect(policy.refresh).toEqual({
        secret: otherStrongSecret,
        signOptions: { expiresIn: '7d' },
      });
    });
  });

  describe('security warnings', () => {
    it(
      'should warn when access secret is shorter than 32 characters',
      covers('AUTHN-INV-001', () => {
        new JwtPolicy({
          access: { secret: 'short', signOptions: { expiresIn: '15m' } },
          refresh: {
            secret: otherStrongSecret,
            signOptions: { expiresIn: '7d' },
          },
        });

        expect(emitWarningSpy).toHaveBeenCalledWith(
          expect.stringContaining('JWT access token secret is shorter than 32'),
          { code: 'AUTHENTICATION_JWT_WEAK_SECRET' },
        );
      }),
    );

    it('should warn when refresh secret is shorter than 32 characters', () => {
      new JwtPolicy({
        access: { secret: strongSecret, signOptions: { expiresIn: '15m' } },
        refresh: { secret: 'short', signOptions: { expiresIn: '7d' } },
      });

      expect(emitWarningSpy).toHaveBeenCalledWith(
        expect.stringContaining('JWT refresh token secret is shorter than 32'),
        { code: 'AUTHENTICATION_JWT_WEAK_SECRET' },
      );
    });

    // Equal bytes are one key, however each is given.
    it.for<{
      shared: string;
      access: TokenOptionsInterface;
      refresh: TokenOptionsInterface;
    }>([
      {
        shared: 'secret',
        access: { secret: strongSecret },
        refresh: { secret: strongSecret },
      },
      {
        shared: 'secret, as a string and a Buffer',
        access: { secret: strongSecret },
        refresh: { secret: Buffer.from(strongSecret) },
      },
      {
        shared: 'public key',
        access: { publicKey: 'pub', privateKey: 'priv-a' },
        refresh: { publicKey: 'pub', privateKey: 'priv-r' },
      },
      {
        shared: 'private key',
        access: { publicKey: 'pub-a', privateKey: 'priv' },
        refresh: { publicKey: 'pub-r', privateKey: 'priv' },
      },
      {
        shared: 'private key, as two KeyObjects of one key',
        access: { privateKey: createPrivateKey(PEM) },
        refresh: { privateKey: createPrivateKey(PEM) },
      },
      {
        shared: 'private key, as a string and a passphrase pair',
        access: { privateKey: PEM },
        refresh: { privateKey: { key: PEM, passphrase: 'unused' } },
      },
      {
        shared:
          'key pair, as one side’s private key and the other’s public key',
        access: { privateKey: PEM, publicKey: OTHER_PUBLIC_PEM },
        refresh: { privateKey: OTHER_PEM, publicKey: PUBLIC_PEM },
      },
      {
        shared: 'key pair, as one side’s private key and the other’s only',
        access: { privateKey: PEM },
        refresh: { publicKey: PUBLIC_PEM },
      },
    ])('refuses to start with a shared $shared', ({ access, refresh }, ctx) =>
      covers('AUTHN-SEC-064', (_ctx: unknown) => {
        expect(
          () =>
            new JwtPolicy({
              access: { ...access, signOptions: { expiresIn: '15m' } },
              refresh: { ...refresh, signOptions: { expiresIn: '7d' } },
            }),
        ).toThrow(JwtSharedKeyException);
      })(ctx),
    );

    it(
      'starts with separate keys of each kind',
      covers('AUTHN-SEC-064', () => {
        expect(
          () =>
            new JwtPolicy({
              access: {
                secret: strongSecret,
                publicKey: 'pub-a',
                privateKey: 'priv-a',
                signOptions: { expiresIn: '15m' },
              },
              refresh: {
                secret: otherStrongSecret,
                publicKey: 'pub-r',
                privateKey: 'priv-r',
                signOptions: { expiresIn: '7d' },
              },
            }),
        ).not.toThrow();
      }),
    );

    it(
      'starts with two real key pairs, one for each side',
      covers('AUTHN-SEC-064', () => {
        expect(
          () =>
            new JwtPolicy({
              access: {
                privateKey: PEM,
                publicKey: PUBLIC_PEM,
                signOptions: { expiresIn: '15m' },
              },
              refresh: {
                privateKey: OTHER_PEM,
                publicKey: OTHER_PUBLIC_PEM,
                signOptions: { expiresIn: '7d' },
              },
            }),
        ).not.toThrow();
      }),
    );

    it('should start when neither side sets a key', () => {
      expect(
        () =>
          new JwtPolicy({
            access: { signOptions: { expiresIn: '15m' } },
            refresh: { signOptions: { expiresIn: '7d' } },
          }),
      ).not.toThrow();
    });

    it(
      'should warn when access expiresIn is not set',
      covers('AUTHN-INV-001', () => {
        new JwtPolicy({
          access: { secret: strongSecret },
          refresh: {
            secret: otherStrongSecret,
            signOptions: { expiresIn: '7d' },
          },
        });

        expect(emitWarningSpy).toHaveBeenCalledWith(
          expect.stringContaining(
            'JWT access token expiresIn is not set. Defaulting to 1h',
          ),
          { code: 'AUTHENTICATION_JWT_NO_EXPIRY' },
        );
      }),
    );

    it('should warn when refresh expiresIn is not set', () => {
      new JwtPolicy({
        access: { secret: strongSecret, signOptions: { expiresIn: '15m' } },
        refresh: { secret: otherStrongSecret },
      });

      expect(emitWarningSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'JWT refresh token expiresIn is not set. Defaulting to 24h',
        ),
        { code: 'AUTHENTICATION_JWT_NO_EXPIRY' },
      );
    });

    it('should not warn when secrets are strong and expiresIn is set', () => {
      new JwtPolicy({
        access: { secret: strongSecret, signOptions: { expiresIn: '15m' } },
        refresh: {
          secret: otherStrongSecret,
          signOptions: { expiresIn: '7d' },
        },
      });

      expect(emitWarningSpy).not.toHaveBeenCalled();
    });
  });

  describe('getAccessExpiry', () => {
    const now = new Date('2026-01-01T00:00:00.000Z');

    it(
      'should default to 1 hour when expiresIn is not set',
      covers('AUTHN-SEC-015', () => {
        const policy = new JwtPolicy({
          access: { secret: strongSecret },
          refresh: {
            secret: otherStrongSecret,
            signOptions: { expiresIn: '7d' },
          },
        });

        const expiry = policy.getAccessExpiry(now);

        expect(expiry.getTime() - now.getTime()).toBe(60 * 60 * 1000);
      }),
    );

    it(
      'should multiply numeric expiresIn by 1000 (seconds)',
      covers('AUTHN-SEC-015', () => {
        const policy = new JwtPolicy({
          access: { secret: strongSecret, signOptions: { expiresIn: 900 } },
          refresh: {
            secret: otherStrongSecret,
            signOptions: { expiresIn: '7d' },
          },
        });

        const expiry = policy.getAccessExpiry(now);

        expect(expiry.getTime() - now.getTime()).toBe(900 * 1000);
      }),
    );

    it(
      'should parse string expiresIn via ms()',
      covers('AUTHN-SEC-015', () => {
        const policy = new JwtPolicy({
          access: { secret: strongSecret, signOptions: { expiresIn: '30m' } },
          refresh: {
            secret: otherStrongSecret,
            signOptions: { expiresIn: '7d' },
          },
        });

        const expiry = policy.getAccessExpiry(now);

        expect(expiry.getTime() - now.getTime()).toBe(30 * 60 * 1000);
      }),
    );
  });

  describe('getRefreshExpiry', () => {
    const now = new Date('2026-01-01T00:00:00.000Z');

    it(
      'should default to 24 hours when expiresIn is not set',
      covers('AUTHN-SEC-015', () => {
        const policy = new JwtPolicy({
          access: { secret: strongSecret, signOptions: { expiresIn: '15m' } },
          refresh: { secret: otherStrongSecret },
        });

        const expiry = policy.getRefreshExpiry(now);

        expect(expiry.getTime() - now.getTime()).toBe(24 * 60 * 60 * 1000);
      }),
    );

    it('should multiply numeric expiresIn by 1000 (seconds)', () => {
      const policy = new JwtPolicy({
        access: { secret: strongSecret, signOptions: { expiresIn: '15m' } },
        refresh: {
          secret: otherStrongSecret,
          signOptions: { expiresIn: 604800 },
        },
      });

      const expiry = policy.getRefreshExpiry(now);

      expect(expiry.getTime() - now.getTime()).toBe(604800 * 1000);
    });

    it('should parse string expiresIn via ms()', () => {
      const policy = new JwtPolicy({
        access: { secret: strongSecret, signOptions: { expiresIn: '15m' } },
        refresh: {
          secret: otherStrongSecret,
          signOptions: { expiresIn: '7d' },
        },
      });

      const expiry = policy.getRefreshExpiry(now);

      expect(expiry.getTime() - now.getTime()).toBe(7 * 24 * 60 * 60 * 1000);
    });
  });
});
