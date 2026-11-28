import { Inject, Injectable, PlainLiteralObject } from '@nestjs/common';

import {
  AssigneeRelationInterface,
  ReferenceId,
  ReferenceIdInterface,
} from '@concepta/nestjs-core';

import {
  AUTHENTICATION_OTP_PORT_TOKEN,
  AUTHENTICATION_USER_PORT_TOKEN,
  AUTHENTICATION_VERIFY_NOTIFICATION_PORT_TOKEN,
} from '../../../authentication.constants.js';
import { VerifyPolicy } from '../../../domain/policies/verify.policy.js';
import { OtpPort } from '../../../domain/ports/otp.port.js';
import {
  AuthenticationUserResult,
  UserPort,
} from '../../../domain/ports/user.port.js';
import { VerifyNotificationPort } from '../../../domain/ports/verify-notification.port.js';
import { VerifyException } from '../../../infrastructure/mfa/verify/exceptions/verify.exception.js';
import { VerifyOtpInvalidException } from '../../exceptions/verify-otp-invalid.exception.js';
import { withinRateLimit } from '../../utils/within-rate-limit.util.js';

const CONFIRM_FAILED = 'The email could not be confirmed.';

import { VerifyConfirmParamsInterface } from './interfaces/verify-confirm-params.interface.js';
import { VerifySendParamsInterface } from './interfaces/verify-send-params.interface.js';

@Injectable()
export class VerifyService {
  constructor(
    @Inject(VerifyPolicy)
    private readonly policy: VerifyPolicy,
    @Inject(AUTHENTICATION_OTP_PORT_TOKEN)
    private readonly otpPort: OtpPort,
    @Inject(AUTHENTICATION_USER_PORT_TOKEN)
    private readonly userPort: UserPort,
    @Inject(AUTHENTICATION_VERIFY_NOTIFICATION_PORT_TOKEN)
    private readonly verifyNotificationPort: VerifyNotificationPort,
  ) {}

  /**
   * Send an email to verify a user's email address.
   *
   * @param ctx - context
   * @param params - Parameters for sending verification email
   */
  async send(
    ctx: PlainLiteralObject,
    params: VerifySendParamsInterface,
  ): Promise<void> {
    const { email } = params;

    const user = await this.userPort.getByEmail(ctx, email);

    if (user) {
      const {
        otpCategory: category,
        otpNamespace: namespace,
        otpType: type,
        otpExpiresIn: expiresIn,
        otpDuplicateStrategy: duplicateStrategy,
        otpRateSeconds: rateSeconds,
        otpRateThreshold: rateThreshold,
      } = this.policy;

      // past its rate limit, send nothing and answer as for an email no user
      // has
      const otp = await withinRateLimit(
        this.otpPort.create(
          ctx,
          namespace,
          {
            category,
            type,
            expiresIn,
            assigneeId: user.id,
            rateSeconds,
            rateThreshold,
          },
          { duplicateStrategy, rateSeconds, rateThreshold },
        ),
      );

      if (otp) {
        this.verifyNotificationPort.sendVerify(ctx, email, {
          passcode: otp.passcode,
          tokenExp: otp.expirationDate,
        });
      }
    }

    // !!! Falling through to void is intentional              !!!!
    // !!! Do NOT give any indication if e-mail does not exist !!!!
  }

  /**
   * Validate a passcode OTP.
   *
   * @param ctx - context
   * @param params - Parameters for validating passcode
   */
  async validatePasscode(
    ctx: PlainLiteralObject,
    params: VerifyConfirmParamsInterface,
  ): Promise<AssigneeRelationInterface | null> {
    const { passcode } = params;
    const { otpCategory: category, otpNamespace: namespace } = this.policy;

    return this.otpPort.validate(ctx, namespace, { category, passcode });
  }

  /**
   * Confirms the email of the user a passcode was made for, through the user
   * port's `confirmEmail`. What confirming does is the app's; this sets
   * nothing on the user, `active` included. The passcode is used up through
   * the OTP port's consume first; once the user is confirmed, the
   * verification passcodes of only that user are cleared.
   *
   * @param ctx - context
   * @param params - Parameters for confirming user
   */
  async confirmUser(
    ctx: PlainLiteralObject,
    params: VerifyConfirmParamsInterface,
  ): Promise<ReferenceIdInterface | null> {
    const { passcode } = params;
    const { otpCategory: category, otpNamespace: namespace } = this.policy;

    const otp = await this.otpPort.consume(ctx, namespace, {
      category,
      passcode,
    });

    if (otp) {
      const user = await this.confirmEmail(ctx, otp.assigneeId);

      if (user) {
        await this.otpPort.clear(ctx, namespace, {
          category,
          assigneeId: otp.assigneeId,
        });

        return user;
      }
    }

    throw new VerifyOtpInvalidException();
  }

  /**
   * Asks the user port to confirm the user's email. Whatever it throws, a
   * missing handler included, is kept in the context: its message may name
   * the command, and either message may be sent.
   */
  private async confirmEmail(
    ctx: PlainLiteralObject,
    id: ReferenceId,
  ): Promise<AuthenticationUserResult> {
    try {
      return await this.userPort.confirmEmail(ctx, id);
    } catch (e) {
      throw new VerifyException({
        message: CONFIRM_FAILED,
        safeMessage: CONFIRM_FAILED,
        originalError: e,
      });
    }
  }

  /**
   * Revokes all verification tokens for a given user.
   *
   * @param ctx - context
   * @param params - Parameters for revoking tokens
   */
  async revokeAllUserVerifyToken(
    ctx: PlainLiteralObject,
    params: VerifySendParamsInterface,
  ): Promise<void> {
    const { email } = params;
    const user = await this.userPort.getByEmail(ctx, email);

    if (user) {
      const { otpCategory: category, otpNamespace: namespace } = this.policy;
      await this.otpPort.clear(ctx, namespace, {
        category,
        assigneeId: user.id,
      });
    }
  }
}
