import { type PlainLiteralObject } from '@nestjs/common';
import { type Command } from '@nestjs/cqrs';

import { type AssigneeRelationInterface } from '@concepta/nestjs-core';

import { type AuthenticationOtpInterface } from '../otp.port.js';

/**
 * Uses a passcode up. Its handler finds the active passcode of the category,
 * checks it, removes it, and returns its assignee, or `null` when it is not
 * found, expired or does not match. Whether two concurrent uses of one
 * passcode can both succeed is the handler's and its transaction's.
 */
export interface ConsumeOtpCommandInterface extends Command<AssigneeRelationInterface | null> {
  ctx: PlainLiteralObject;
  namespace: string;
  otp: Pick<AuthenticationOtpInterface, 'category' | 'passcode'>;
}
