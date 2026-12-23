import { type PlainLiteralObject } from '@nestjs/common';
import { type Command } from '@nestjs/cqrs';

import { type ReferenceId } from '@concepta/nestjs-core';

import { type AuthenticationUserResult } from '../user.port.js';

/**
 * Sent when a user confirms their email with a verification passcode. The
 * app's handler decides what confirming does, and returns the user, or `null`
 * if it finds none. Authentication sets nothing on the user itself.
 */
export interface ConfirmUserEmailCommandInterface extends Command<AuthenticationUserResult> {
  ctx: PlainLiteralObject;
  id: ReferenceId;
}
