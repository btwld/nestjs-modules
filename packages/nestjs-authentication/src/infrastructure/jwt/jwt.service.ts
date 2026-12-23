import { Inject, Injectable, PlainLiteralObject } from '@nestjs/common';

import { Token } from '../../domain/aggregates/token.aggregate.js';
import { JwtPolicy } from '../../domain/policies/jwt.policy.js';

import { JwtVerifyException } from './exceptions/jwt-verify.exception.js';
import { NestJwtService } from './jwt.externals.js';

/** The claim naming a token's type, written and checked by this service. */
const TOKEN_USE_CLAIM = 'token_use';

@Injectable()
export class JwtService {
  constructor(
    @Inject(JwtPolicy)
    private readonly tokenPolicy: JwtPolicy,
    private readonly nestJwtService: NestJwtService,
  ) {}

  async signAccessToken(token: Token): Promise<string> {
    const { signOptions, secret, privateKey } = this.tokenPolicy.access;
    // strip expiresIn — exp is set explicitly in claims; both together is a
    // runtime error in jsonwebtoken ("expiresIn and exp are mutually exclusive")
    const { expiresIn: _expiresIn, ...opts } = signOptions ?? {};
    return this.nestJwtService.signAsync(this.toClaims(token, 'access'), {
      ...opts,
      secret,
      privateKey,
    });
  }

  async signRefreshToken(token: Token): Promise<string> {
    const { signOptions, secret, privateKey } = this.tokenPolicy.refresh;
    const { expiresIn: _expiresIn, ...opts } = signOptions ?? {};
    return this.nestJwtService.signAsync(this.toClaims(token, 'refresh'), {
      ...opts,
      secret,
      privateKey,
    });
  }

  async verifyAccessToken(token: string): Promise<PlainLiteralObject> {
    const { verifyOptions, secret, publicKey } = this.tokenPolicy.access;
    const payload = await this.nestJwtService.verifyAsync<PlainLiteralObject>(
      token,
      { ...verifyOptions, secret, publicKey },
    );
    return this.ofUse(payload, 'access');
  }

  async verifyRefreshToken(token: string): Promise<PlainLiteralObject> {
    const { verifyOptions, secret, publicKey } = this.tokenPolicy.refresh;
    const payload = await this.nestJwtService.verifyAsync<PlainLiteralObject>(
      token,
      { ...verifyOptions, secret, publicKey },
    );
    return this.ofUse(payload, 'refresh');
  }

  /**
   * The payload, if its `token_use` claim names the type it was verified
   * as: whatever the keys, a token of the other type, or of none, is refused.
   */
  private ofUse(
    payload: PlainLiteralObject,
    use: 'access' | 'refresh',
  ): PlainLiteralObject {
    if (payload[TOKEN_USE_CLAIM] !== use) {
      const refusal = new JwtVerifyException();
      refusal.context.expectedUse = use;
      throw refusal;
    }
    return payload;
  }

  private toClaims(
    token: Token,
    use: 'access' | 'refresh',
  ): PlainLiteralObject {
    return {
      jti: token.id,
      sub: token.sub,
      iat: Math.floor(token.iat.getTime() / 1000),
      exp: Math.floor(token.exp.getTime() / 1000),
      ...(token.scope.length > 0 ? { scope: token.scope.join(' ') } : {}),
      [TOKEN_USE_CLAIM]: use,
    };
  }
}
