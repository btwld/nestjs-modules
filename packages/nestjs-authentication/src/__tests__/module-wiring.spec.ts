import { covers } from '@tsyche/assurance-ledger/covers';
import { decode } from 'jsonwebtoken';

import { CommandBus, CommandHandler, CqrsModule } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';

import { IssueAccessTokenCommand } from '../application/commands/impl/issue-access-token.command.js';
import { IssueRefreshTokenCommand } from '../application/commands/impl/issue-refresh-token.command.js';
import { SignAccessTokenCommand } from '../application/commands/impl/sign-access-token.command.js';
import { LocalService } from '../application/services/local/local.service.js';
import { RecoveryService } from '../application/services/recovery/recovery.service.js';
import { VerifyService } from '../application/services/verify/verify.service.js';
import { AuthenticationModule } from '../authentication.module.js';
import { type JwtPortSettings } from '../domain/ports/jwt.port.js';
import { type AuthenticationSettingsInterface } from '../infrastructure/config/interfaces/authentication-settings.interface.js';
import { JwtStrategy } from '../infrastructure/strategies/jwt/jwt.strategy.js';
import { LocalStrategy } from '../infrastructure/strategies/local/local.strategy.js';
import { RefreshStrategy } from '../infrastructure/strategies/refresh/refresh.strategy.js';
import { DEFAULT_JWT_PORT_SETTINGS } from '../infrastructure/utils/create-jwt-port-provider.js';

import { mockPasswordPortSettings } from './fixtures/ports/mock-password-port.provider.js';
import { mockUserPortSettings } from './fixtures/ports/mock-user-port.provider.js';
import {
  stubOtpPortSettings,
  stubRecoveryNotificationPortSettings,
  stubVerifyNotificationPortSettings,
} from './fixtures/ports/stub-unused-ports.fixture.js';
import { FIXTURE_USER } from './fixtures/user.module.fixture.js';

const JWT: AuthenticationSettingsInterface['jwt'] = {
  access: { secret: 'a'.repeat(32), signOptions: { expiresIn: '1h' } },
  refresh: { secret: 'b'.repeat(32), signOptions: { expiresIn: '7d' } },
};

const PORTS = {
  user: mockUserPortSettings,
  password: mockPasswordPortSettings,
  otp: stubOtpPortSettings,
  recoveryNotification: stubRecoveryNotificationPortSettings,
  verifyNotification: stubVerifyNotificationPortSettings,
};

/** The app's own access-token signer. */
class AppSignAccessTokenCommand extends SignAccessTokenCommand {}

@CommandHandler(AppSignAccessTokenCommand)
class AppSignAccessTokenHandler {
  async execute(): Promise<string> {
    return 'signed-by-the-app';
  }
}

// The module's providers as the real module builds them.
describe('module wiring', () => {
  it(
    'builds no strategy or service whose settings key is absent',
    covers('AUTHN-INV-017', async () => {
      const bare = await Test.createTestingModule({
        imports: [
          CqrsModule,
          AuthenticationModule.forRoot({
            appGuard: false,
            settings: { jwt: JWT },
            ports: PORTS,
          }),
        ],
      }).compile();
      const built = await Test.createTestingModule({
        imports: [
          CqrsModule,
          AuthenticationModule.forRoot({
            appGuard: false,
            settings: {
              jwt: JWT,
              strategies: { jwt: {}, local: {}, refresh: {} },
              mfa: { recovery: {}, verify: {} },
            },
            ports: PORTS,
          }),
        ],
      }).compile();
      const kinds = [
        JwtStrategy,
        LocalStrategy,
        RefreshStrategy,
        LocalService,
        RecoveryService,
        VerifyService,
      ];

      expect(kinds.map((kind) => bare.get(kind))).toEqual(
        kinds.map(() => null),
      );
      expect(kinds.map((kind) => built.get(kind) instanceof kind)).toEqual(
        kinds.map(() => true),
      );
      await bare.close();
      await built.close();
    }),
  );

  it(
    'replaces the JWT messages key by key with ports.jwt',
    covers('AUTHN-FEAT-014', async () => {
      // Only one key given: the type asks for all four, the value has one.
      const jwt: JwtPortSettings = {
        ...DEFAULT_JWT_PORT_SETTINGS,
        signAccessTokenCommand: AppSignAccessTokenCommand,
      };
      Reflect.deleteProperty(jwt, 'signRefreshTokenCommand');
      Reflect.deleteProperty(jwt, 'verifyAccessTokenQuery');
      Reflect.deleteProperty(jwt, 'verifyRefreshTokenQuery');
      const moduleRef = await Test.createTestingModule({
        imports: [
          CqrsModule,
          AuthenticationModule.forRoot({
            appGuard: false,
            settings: { jwt: JWT },
            ports: { ...PORTS, jwt },
          }),
        ],
        providers: [AppSignAccessTokenHandler],
      }).compile();
      await moduleRef.init();
      const commands = moduleRef.get(CommandBus);

      const access: string = await commands.execute(
        new IssueAccessTokenCommand({}, { sub: FIXTURE_USER.id }),
      );
      const refresh: string = await commands.execute(
        new IssueRefreshTokenCommand({}, { sub: FIXTURE_USER.id }),
      );

      expect(access).toEqual('signed-by-the-app');
      const claims = decode(refresh);
      expect(typeof claims === 'object' ? claims?.sub : undefined).toEqual(
        FIXTURE_USER.id,
      );
      await moduleRef.close();
    }),
  );
});
