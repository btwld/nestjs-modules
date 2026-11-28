import { Injectable, PlainLiteralObject, Type } from '@nestjs/common';
import { CommandBus, Query, QueryBus } from '@nestjs/cqrs';

import {
  ReferenceEmail,
  ReferenceId,
  ReferenceIdInterface,
  ReferenceSubject,
} from '@concepta/nestjs-core';

import { ConfirmUserEmailCommandInterface } from './interfaces/confirm-user-email-command.interface.js';

export interface AuthenticationUserInterface {
  email: ReferenceEmail;
  username: string;
  active: boolean;
}

export type AuthenticationUserResult =
  (ReferenceIdInterface & AuthenticationUserInterface) | null;

export interface GetUserByIdQueryInterface extends Query<AuthenticationUserResult> {
  ctx: PlainLiteralObject;
  id: ReferenceId;
}

export interface GetUserBySubjectQueryInterface extends Query<AuthenticationUserResult> {
  ctx: PlainLiteralObject;
  subject: ReferenceSubject;
}

export interface GetUserByUsernameQueryInterface extends Query<AuthenticationUserResult> {
  ctx: PlainLiteralObject;
  username: string;
}

export interface GetUserByEmailQueryInterface extends Query<AuthenticationUserResult> {
  ctx: PlainLiteralObject;
  email: ReferenceEmail;
}

export interface UserPortSettings {
  getByIdQuery: Type<GetUserByIdQueryInterface>;
  getBySubjectQuery: Type<GetUserBySubjectQueryInterface>;
  getByUsernameQuery: Type<GetUserByUsernameQueryInterface>;
  getByEmailQuery: Type<GetUserByEmailQueryInterface>;
  /**
   * Sent when a user confirms their email. The app's handler decides what
   * that does; authentication sets nothing, `active` included.
   */
  confirmEmailCommand: Type<ConfirmUserEmailCommandInterface>;
}

@Injectable()
export class UserPort {
  constructor(
    private readonly portSettings: UserPortSettings,
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
  ) {}

  async getById(
    ctx: PlainLiteralObject,
    id: ReferenceId,
  ): Promise<AuthenticationUserResult> {
    return this.queryBus.execute(new this.portSettings.getByIdQuery(ctx, id));
  }

  async getBySubject(
    ctx: PlainLiteralObject,
    subject: ReferenceSubject,
  ): Promise<AuthenticationUserResult> {
    return this.queryBus.execute(
      new this.portSettings.getBySubjectQuery(ctx, subject),
    );
  }

  async getByUsername(
    ctx: PlainLiteralObject,
    username: string,
  ): Promise<AuthenticationUserResult> {
    return this.queryBus.execute(
      new this.portSettings.getByUsernameQuery(ctx, username),
    );
  }

  async getByEmail(
    ctx: PlainLiteralObject,
    email: ReferenceEmail,
  ): Promise<AuthenticationUserResult> {
    return this.queryBus.execute(
      new this.portSettings.getByEmailQuery(ctx, email),
    );
  }

  /**
   * Confirms the email of the user a verification passcode was made for.
   * Returns the user, or `null` if the app finds none.
   */
  async confirmEmail(
    ctx: PlainLiteralObject,
    id: ReferenceId,
  ): Promise<AuthenticationUserResult> {
    return this.commandBus.execute(
      new this.portSettings.confirmEmailCommand(ctx, id),
    );
  }
}
