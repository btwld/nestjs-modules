import { KeyObject, createPrivateKey, createPublicKey } from 'node:crypto';

import ms from 'ms';

import { JwtSharedKeyException } from '../exceptions/jwt-shared-key.exception.js';
import { type TokenOptionsInterface } from '../interfaces/token-options.interface.js';

type JwtKey = TokenOptionsInterface['privateKey'];

/** A key's bytes, however it is given. */
function keyBytes(key: NonNullable<JwtKey>): Buffer {
  if (typeof key === 'string' || Buffer.isBuffer(key)) {
    return Buffer.from(key);
  }
  if (key instanceof KeyObject) {
    return Buffer.from(JSON.stringify(key.export({ format: 'jwk' })));
  }
  return keyBytes(key.key);
}

/** Whether both sides set a key, and it is the same key. */
function sameKey(a: JwtKey, b: JwtKey): boolean {
  return a !== undefined && b !== undefined && keyBytes(a).equals(keyBytes(b));
}

/** A key's public half, as a JWK, or undefined for a key that can't be read. */
function publicHalf(read: () => KeyObject): string | undefined {
  try {
    return JSON.stringify(read().export({ format: 'jwk' }));
  } catch {
    return undefined;
  }
}

/**
 * The public halves a side's keys name: its public key, and the public half
 * of its private key. Key material that can't be read as a key names none.
 */
function publicHalves(options: TokenOptionsInterface): string[] {
  const { publicKey, privateKey } = options;
  const halves: Array<string | undefined> = [];
  if (publicKey !== undefined) {
    halves.push(publicHalf(() => createPublicKey(publicKey)));
  }
  if (privateKey instanceof KeyObject) {
    if (privateKey.type !== 'secret') {
      halves.push(publicHalf(() => createPublicKey(privateKey)));
    }
  } else if (privateKey !== undefined) {
    halves.push(
      publicHalf(() => createPublicKey(createPrivateKey(privateKey))),
    );
  }
  return halves.filter((half): half is string => half !== undefined);
}

/** Whether both sides' keys come from one key pair, whichever fields hold them. */
function sharePair(
  a: TokenOptionsInterface,
  b: TokenOptionsInterface,
): boolean {
  const ofA = publicHalves(a);
  return publicHalves(b).some((half) => ofA.includes(half));
}

export interface JwtPolicySettingsInterface {
  access?: TokenOptionsInterface;
  refresh?: TokenOptionsInterface;
}

export class JwtPolicy {
  readonly access: TokenOptionsInterface;
  readonly refresh: TokenOptionsInterface;

  constructor(settings: JwtPolicySettingsInterface) {
    const { access = {}, refresh = {} } = settings;

    this.access = access;
    this.refresh = refresh;

    const minLength = 32;
    const { secret: accessSecret } = access;
    const { secret: refreshSecret } = refresh;

    if (typeof accessSecret === 'string' && accessSecret.length < minLength) {
      process.emitWarning(
        `JWT access token secret is shorter than ${minLength} characters. Use at least ${minLength} characters for HS256.`,
        { code: 'AUTHENTICATION_JWT_WEAK_SECRET' },
      );
    }

    if (typeof refreshSecret === 'string' && refreshSecret.length < minLength) {
      process.emitWarning(
        `JWT refresh token secret is shorter than ${minLength} characters. Use at least ${minLength} characters for HS256.`,
        { code: 'AUTHENTICATION_JWT_WEAK_SECRET' },
      );
    }

    // A shared key would let a token of one type verify as the other.
    if (sameKey(access.secret, refresh.secret)) {
      throw new JwtSharedKeyException('secret');
    }
    if (sameKey(access.publicKey, refresh.publicKey)) {
      throw new JwtSharedKeyException('publicKey');
    }
    if (sameKey(access.privateKey, refresh.privateKey)) {
      throw new JwtSharedKeyException('privateKey');
    }
    if (sharePair(access, refresh)) {
      throw new JwtSharedKeyException('keyPair');
    }

    if (!access.signOptions?.expiresIn) {
      process.emitWarning(
        'JWT access token expiresIn is not set. Defaulting to 1h. Set signOptions.expiresIn explicitly (e.g. "15m").',
        { code: 'AUTHENTICATION_JWT_NO_EXPIRY' },
      );
    }

    if (!refresh.signOptions?.expiresIn) {
      process.emitWarning(
        'JWT refresh token expiresIn is not set. Defaulting to 24h. Set signOptions.expiresIn explicitly (e.g. "7d").',
        { code: 'AUTHENTICATION_JWT_NO_EXPIRY' },
      );
    }
  }

  getAccessExpiry(from: Date = new Date()): Date {
    return this.computeExpiry(this.access, 60 * 60 * 1000, from);
  }

  getRefreshExpiry(from: Date = new Date()): Date {
    return this.computeExpiry(this.refresh, 24 * 60 * 60 * 1000, from);
  }

  private computeExpiry(
    options: TokenOptionsInterface,
    defaultTtlMs: number,
    from: Date,
  ): Date {
    const expiresIn = options.signOptions?.expiresIn;
    let ttlMs: number;
    if (typeof expiresIn === 'number') {
      ttlMs = expiresIn * 1000;
    } else if (expiresIn !== undefined) {
      ttlMs = ms(expiresIn);
    } else {
      ttlMs = defaultTtlMs;
    }
    return new Date(from.getTime() + ttlMs);
  }
}
