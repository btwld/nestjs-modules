import { Injectable, PlainLiteralObject, Type } from '@nestjs/common';
import { Command, CommandBus } from '@nestjs/cqrs';

import { ReferenceId, ReferenceIdInterface } from '@concepta/nestjs-core';

import { ValidateUnknownPasswordCommandInterface } from './interfaces/validate-unknown-password-command.interface.js';

export interface ValidatePasswordCommandInterface extends Command<boolean> {
  ctx: PlainLiteralObject;
  password: string;
  target: ReferenceIdInterface;
}

export interface SetPasswordCommandInterface extends Command<void> {
  ctx: PlainLiteralObject;
  password: string;
  assigneeId: ReferenceId;
}

export interface PasswordPortSettings {
  validateCommand: Type<ValidatePasswordCommandInterface>;
  /**
   * Sent for a username the user port did not find. Its handler hashes the
   * password against a fixed dummy hash, returns `false` and looks nothing
   * up, so an unknown username costs a hash like a known one.
   */
  validateUnknownCommand: Type<ValidateUnknownPasswordCommandInterface>;
  setPasswordCommand: Type<SetPasswordCommandInterface>;
}

@Injectable()
export class PasswordPort {
  constructor(
    private readonly portSettings: PasswordPortSettings,
    private readonly commandBus: CommandBus,
  ) {}

  async validate(
    ctx: PlainLiteralObject,
    password: string,
    target: ReferenceIdInterface,
  ): Promise<boolean> {
    return this.commandBus.execute(
      new this.portSettings.validateCommand(ctx, password, target),
    );
  }

  /**
   * Checks a password submitted for a username the user port did not find.
   * The handler hashes it against a fixed dummy hash and returns `false`;
   * a sign-in is refused whatever it returns.
   */
  async validateUnknown(
    ctx: PlainLiteralObject,
    password: string,
  ): Promise<boolean> {
    return this.commandBus.execute(
      new this.portSettings.validateUnknownCommand(ctx, password),
    );
  }

  async setPassword(
    ctx: PlainLiteralObject,
    password: string,
    assigneeId: ReferenceId,
  ): Promise<void> {
    return this.commandBus.execute(
      new this.portSettings.setPasswordCommand(ctx, password, assigneeId),
    );
  }
}
