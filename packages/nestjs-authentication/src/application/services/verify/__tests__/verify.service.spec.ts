import { covers } from '@tsyche/assurance-ledger/covers';
import { mock } from 'vitest-mock-extended';

import { HttpException, HttpStatus } from '@nestjs/common';
import { CommandBus, CqrsModule, QueryBus } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';

import { mockUserPortSettings } from '../../../../__tests__/fixtures/ports/mock-user-port.provider.js';
import { VerifyPolicy } from '../../../../domain/policies/verify.policy.js';
import { type OtpPort } from '../../../../domain/ports/otp.port.js';
import { UserPort } from '../../../../domain/ports/user.port.js';
import { type VerifyNotificationPort } from '../../../../domain/ports/verify-notification.port.js';
import { VerifyException } from '../../../../infrastructure/mfa/verify/exceptions/verify.exception.js';
import { VerifyOtpInvalidException } from '../../../exceptions/verify-otp-invalid.exception.js';
import { VerifyService } from '../verify.service.js';

describe(VerifyService, () => {
  const UserFixture = {
    id: 'abc',
    email: 'me@dispostable.com',
    username: 'me@dispostable.com',
    active: true,
  };

  let verifyService: VerifyService;
  let otpPort: OtpPort;
  let userPort: UserPort;
  let verifyNotificationPort: VerifyNotificationPort;
  let policy: VerifyPolicy;

  beforeEach(async () => {
    policy = new VerifyPolicy({
      otp: {
        category: 'auth-verify',
        namespace: 'userOtp',
        type: 'uuid',
        expiresIn: '1h',
        duplicateStrategy: 'DEACTIVATE',
        rateSeconds: 60,
        rateThreshold: 5,
      },
    });

    otpPort = mock<OtpPort>();
    userPort = mock<UserPort>();
    verifyNotificationPort = mock<VerifyNotificationPort>();

    verifyService = new VerifyService(
      policy,
      otpPort,
      userPort,
      verifyNotificationPort,
    );
  });

  describe(VerifyService.prototype.send, () => {
    it(
      'should send passcode verify',
      covers('AUTHN-SEC-025', async () => {
        void userPort.getByEmail;
        vi.spyOn(userPort, 'getByEmail').mockResolvedValue(UserFixture);
        void otpPort.create;
        vi.spyOn(otpPort, 'create').mockResolvedValue({
          category: 'auth-verify',
          type: 'uuid',
          passcode: 'GOOD_PASSCODE',
          expirationDate: new Date(),
          active: true,
          assigneeId: UserFixture.id,
        });

        const result = await verifyService.send(
          {},
          { email: UserFixture.email },
        );

        expect(result).toBeUndefined();
        expect(userPort.getByEmail).toHaveBeenCalledTimes(1);
        expect(userPort.getByEmail).toHaveBeenCalledWith({}, UserFixture.email);

        expect(verifyNotificationPort.sendVerify).toHaveBeenCalledTimes(1);
        expect(verifyNotificationPort.sendVerify).toHaveBeenCalledWith(
          {},
          UserFixture.email,
          { passcode: 'GOOD_PASSCODE', tokenExp: expect.any(Date) },
        );
      }),
    );

    it(
      'sends nothing and refuses nothing for a known email past its limit',
      covers('AUTHN-SEC-024', async () => {
        void userPort.getByEmail;
        vi.spyOn(userPort, 'getByEmail').mockResolvedValue(UserFixture);
        void otpPort.create;
        vi.spyOn(otpPort, 'create').mockRejectedValue(
          new HttpException('limit', HttpStatus.TOO_MANY_REQUESTS),
        );

        await expect(
          verifyService.send({}, { email: UserFixture.email }),
        ).resolves.toBeUndefined();
        expect(verifyNotificationPort.sendVerify).not.toHaveBeenCalled();
      }),
    );

    it('passes on a passcode failure that is not the rate limit', async () => {
      void userPort.getByEmail;
      vi.spyOn(userPort, 'getByEmail').mockResolvedValue(UserFixture);
      void otpPort.create;
      const failure = new Error('the passcode store is down');
      vi.spyOn(otpPort, 'create').mockRejectedValue(failure);

      await expect(
        verifyService.send({}, { email: UserFixture.email }),
      ).rejects.toBe(failure);
    });
  });

  describe(VerifyService.prototype.validatePasscode, () => {
    it(
      'should call otp validator',
      covers('AUTHN-SEC-028', async () => {
        void otpPort.validate;
        vi.spyOn(otpPort, 'validate').mockResolvedValue({
          assigneeId: UserFixture.id,
        });

        await verifyService.validatePasscode({}, { passcode: 'GOOD_PASSCODE' });

        expect(otpPort.validate).toHaveBeenCalledWith({}, policy.otpNamespace, {
          category: policy.otpCategory,
          passcode: 'GOOD_PASSCODE',
        });
      }),
    );

    it('should validate good passcode', async () => {
      void otpPort.validate;
      vi.spyOn(otpPort, 'validate').mockResolvedValue({
        assigneeId: UserFixture.id,
      });

      const otp = await verifyService.validatePasscode(
        {},
        { passcode: 'GOOD_PASSCODE' },
      );
      expect(otp).toEqual({ assigneeId: UserFixture.id });
    });

    it('should not validate bad passcode', async () => {
      void otpPort.validate;
      vi.spyOn(otpPort, 'validate').mockResolvedValue(null);

      const otp = await verifyService.validatePasscode(
        {},
        { passcode: 'BAD_PASSCODE' },
      );
      expect(otp).toBeNull();
    });
  });

  describe(VerifyService.prototype.confirmUser, () => {
    it(
      'asks the user port to confirm the passcode’s user, and sets nothing',
      covers('AUTHN-SEC-030', async () => {
        void otpPort.consume;
        vi.spyOn(otpPort, 'consume').mockResolvedValue({
          assigneeId: UserFixture.id,
        });
        void userPort.confirmEmail;
        vi.spyOn(userPort, 'confirmEmail').mockResolvedValue(UserFixture);
        void userPort.getByEmail;
        vi.spyOn(userPort, 'getByEmail').mockResolvedValue(UserFixture);

        await verifyService.confirmUser({}, { passcode: 'GOOD_PASSCODE' });

        expect(userPort.confirmEmail).toHaveBeenCalledTimes(1);
        expect(userPort.confirmEmail).toHaveBeenCalledWith({}, UserFixture.id);
        // The port can set nothing else: it has no update.
        expect(Reflect.has(UserPort.prototype, 'update')).toBe(false);
      }),
    );

    // With no handler for the confirm command, the bus throws: nobody is
    // confirmed, and the user's other passcodes are not cleared.
    it(
      'confirms nobody when the app handles no confirm command',
      covers('AUTHN-SEC-030', async () => {
        const moduleRef = await Test.createTestingModule({
          imports: [CqrsModule],
        }).compile();
        await moduleRef.init();
        const realUserPort = new UserPort(
          mockUserPortSettings,
          moduleRef.get(QueryBus),
          moduleRef.get(CommandBus),
        );
        const service = new VerifyService(
          policy,
          otpPort,
          realUserPort,
          verifyNotificationPort,
        );
        void otpPort.consume;
        vi.spyOn(otpPort, 'consume').mockResolvedValue({
          assigneeId: UserFixture.id,
        });
        const refusal = await service
          .confirmUser({}, { passcode: 'GOOD_PASSCODE' })
          .catch((error: unknown) => error);

        expect(refusal).toBeInstanceOf(VerifyException);
        // Either message may be sent: neither names the command or the bus.
        const sent = {
          message: Reflect.get(Object(refusal), 'message'),
          safeMessage: Reflect.get(Object(refusal), 'safeMessage'),
          body: JSON.stringify(
            refusal instanceof VerifyException ? refusal.getResponse() : {},
          ),
        };
        expect(sent.message).toEqual('The email could not be confirmed.');
        expect(sent.safeMessage).toEqual('The email could not be confirmed.');
        expect(JSON.stringify(sent)).not.toMatch(
          /MockConfirmUserEmailCommand|handler|command|bus/i,
        );
        expect(otpPort.clear).not.toHaveBeenCalled();
        await moduleRef.close();
      }),
    );

    it(
      'should confirm user',
      covers('AUTHN-FEAT-008', async () => {
        void otpPort.consume;
        vi.spyOn(otpPort, 'consume').mockResolvedValue({
          assigneeId: UserFixture.id,
        });
        void userPort.confirmEmail;
        vi.spyOn(userPort, 'confirmEmail').mockResolvedValue(UserFixture);
        void userPort.getByEmail;
        vi.spyOn(userPort, 'getByEmail').mockResolvedValue(UserFixture);

        const user = await verifyService.confirmUser(
          {},
          { passcode: 'GOOD_PASSCODE' },
        );

        expect(user).toEqual(UserFixture);
      }),
    );

    it(
      'should fail to confirm user',
      covers('AUTHN-SEC-029', async () => {
        void otpPort.consume;
        vi.spyOn(otpPort, 'consume').mockResolvedValue(null);

        const t = async () => {
          await verifyService.confirmUser({}, { passcode: 'FAKE_PASSCODE' });
        };

        await expect(t).rejects.toThrow(VerifyOtpInvalidException);
      }),
    );

    it(
      'uses the passcode up in one call, and clears only its own user’s',
      covers(['AUTHN-SEC-065', 'AUTHN-SEC-028'], async () => {
        void otpPort.consume;
        vi.spyOn(otpPort, 'consume').mockResolvedValue({
          assigneeId: UserFixture.id,
        });
        void userPort.confirmEmail;
        vi.spyOn(userPort, 'confirmEmail').mockResolvedValue(UserFixture);
        // An email lookup would find someone else.
        void userPort.getByEmail;
        vi.spyOn(userPort, 'getByEmail').mockResolvedValue({
          ...UserFixture,
          id: 'someone-else',
        });

        await verifyService.confirmUser({}, { passcode: 'GOOD_PASSCODE' });

        expect(otpPort.consume).toHaveBeenCalledWith({}, policy.otpNamespace, {
          category: policy.otpCategory,
          passcode: 'GOOD_PASSCODE',
        });
        expect(otpPort.validate).not.toHaveBeenCalled();
        expect(otpPort.clear).toHaveBeenCalledTimes(1);
        expect(otpPort.clear).toHaveBeenCalledWith({}, policy.otpNamespace, {
          category: policy.otpCategory,
          assigneeId: UserFixture.id,
        });
      }),
    );
  });
});
