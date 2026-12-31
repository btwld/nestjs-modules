import { type PlainLiteralObject } from '@nestjs/common';
import { type Command } from '@nestjs/cqrs';

/**
 * Checks a password submitted for a username the user port did not find.
 * Its handler hashes the password against a fixed dummy hash and returns
 * `false`. It looks nothing up: there is no user to name.
 */
export interface ValidateUnknownPasswordCommandInterface extends Command<boolean> {
  ctx: PlainLiteralObject;
  password: string;
}
