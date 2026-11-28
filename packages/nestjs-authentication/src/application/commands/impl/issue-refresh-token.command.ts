import { type PlainLiteralObject } from '@nestjs/common';
import { Command } from '@nestjs/cqrs';

import { type AuthorizationPayloadInterface } from '../../../domain/interfaces/authorization-payload.interface.js';
export class IssueRefreshTokenCommand extends Command<string> {
  constructor(
    public readonly ctx: PlainLiteralObject,
    public readonly payload: AuthorizationPayloadInterface,
  ) {
    super();
  }
}
