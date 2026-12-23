import { type RuntimeExceptionOptions } from '@concepta/nestjs-core';

import { AuthenticationException } from './authentication.exception.js';

/** Which key the access and refresh settings share. */
export type JwtSharedKey = 'secret' | 'publicKey' | 'privateKey' | 'keyPair';

const SHARED: Record<JwtSharedKey, string> = {
  secret: 'secret',
  publicKey: 'public key',
  privateKey: 'private key',
  keyPair: 'key pair',
};

/**
 * Refuses, at startup, access and refresh settings that share a key: a
 * token signed with one would verify as the other.
 */
export class JwtSharedKeyException extends AuthenticationException {
  constructor(
    key: JwtSharedKey,
    options?: Omit<RuntimeExceptionOptions, 'message' | 'messageParams'>,
  ) {
    super({
      message:
        'The access and refresh token settings share a %s. Give each its own.',
      messageParams: [SHARED[key]],
      fault: 'usage',
      ...options,
    });
    this.errorCode = 'AUTHENTICATION_JWT_SHARED_KEY_ERROR';
  }
}
