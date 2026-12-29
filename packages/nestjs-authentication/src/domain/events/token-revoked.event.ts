import { type IEvent } from '@nestjs/cqrs';

import { type EventContextHost } from '@bitwild/nestjs-core';

import { type TokenInterface } from '../interfaces/token.interface.js';

export class TokenRevokedEvent implements IEvent {
  constructor(
    public readonly eventContext: EventContextHost,
    public readonly token: TokenInterface & { id: string },
  ) {}
}
