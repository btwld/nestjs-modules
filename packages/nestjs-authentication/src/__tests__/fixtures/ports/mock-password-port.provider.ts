import { PlainLiteralObject, Provider } from '@nestjs/common';
import {
  Command,
  CommandBus,
  CommandHandler,
  ICommandHandler,
} from '@nestjs/cqrs';

import { ReferenceId, ReferenceIdInterface } from '@concepta/nestjs-core';

import { AUTHENTICATION_PASSWORD_PORT_TOKEN } from '../../../authentication.constants.js';
import { ValidateUnknownPasswordCommandInterface } from '../../../domain/ports/interfaces/validate-unknown-password-command.interface.js';
import {
  PasswordPort,
  PasswordPortSettings,
  SetPasswordCommandInterface,
  ValidatePasswordCommandInterface,
} from '../../../domain/ports/password.port.js';

// ── Mock commands ──

export class MockValidateUnknownPasswordCommand
  extends Command<boolean>
  implements ValidateUnknownPasswordCommandInterface
{
  constructor(
    public ctx: PlainLiteralObject,
    public password: string,
  ) {
    super();
  }
}

export class MockValidatePasswordCommand
  extends Command<boolean>
  implements ValidatePasswordCommandInterface
{
  constructor(
    public ctx: PlainLiteralObject,
    public password: string,
    public target: ReferenceIdInterface,
  ) {
    super();
  }
}

export class MockSetPasswordCommand
  extends Command<void>
  implements SetPasswordCommandInterface
{
  constructor(
    public ctx: PlainLiteralObject,
    public password: string,
    public assigneeId: ReferenceId,
  ) {
    super();
  }
}

// ── Mock handlers ──

@CommandHandler(MockValidatePasswordCommand)
export class MockValidatePasswordHandler implements ICommandHandler<MockValidatePasswordCommand> {
  async execute(_command: MockValidatePasswordCommand): Promise<boolean> {
    return true;
  }
}

@CommandHandler(MockValidateUnknownPasswordCommand)
export class MockValidateUnknownPasswordHandler implements ICommandHandler<MockValidateUnknownPasswordCommand> {
  async execute(
    _command: MockValidateUnknownPasswordCommand,
  ): Promise<boolean> {
    return false;
  }
}

@CommandHandler(MockSetPasswordCommand)
export class MockSetPasswordHandler implements ICommandHandler<MockSetPasswordCommand> {
  async execute(_command: MockSetPasswordCommand): Promise<void> {
    return;
  }
}

// ── Port settings ──

export const mockPasswordPortSettings: PasswordPortSettings = {
  validateCommand: MockValidatePasswordCommand,
  validateUnknownCommand: MockValidateUnknownPasswordCommand,
  setPasswordCommand: MockSetPasswordCommand,
};

// ── Reusable mock handlers array ──

export const mockPasswordPortHandlers = [
  MockValidatePasswordHandler,
  MockValidateUnknownPasswordHandler,
  MockSetPasswordHandler,
];

// ── Provider factory ──

export function createMockPasswordPortProvider(
  settings: PasswordPortSettings = mockPasswordPortSettings,
): Provider {
  return {
    provide: AUTHENTICATION_PASSWORD_PORT_TOKEN,
    inject: [CommandBus],
    useFactory: (commandBus: CommandBus) =>
      new PasswordPort(settings, commandBus),
  };
}
