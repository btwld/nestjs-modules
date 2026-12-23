import { randomUUID } from 'crypto';

import { covers } from '@tsyche/assurance-ledger/covers';

import {
  DynamicModule,
  Inject,
  Injectable,
  Module,
  ModuleMetadata,
} from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { Test, TestingModule } from '@nestjs/testing';

import { GlobalModuleFixture } from '../__tests__/fixtures/global.module.fixture.js';
import { mockPasswordPortSettings } from '../__tests__/fixtures/ports/mock-password-port.provider.js';
import { mockUserPortSettings } from '../__tests__/fixtures/ports/mock-user-port.provider.js';
import {
  stubOtpPortSettings,
  stubRecoveryNotificationPortSettings,
  stubVerifyNotificationPortSettings,
} from '../__tests__/fixtures/ports/stub-unused-ports.fixture.js';
import { IssueAccessTokenCommand } from '../application/commands/impl/issue-access-token.command.js';
import { IssueRefreshTokenCommand } from '../application/commands/impl/issue-refresh-token.command.js';
import { ValidateTokenQuery } from '../application/queries/impl/validate-token.query.js';
import { VerifyAccessTokenQuery } from '../application/queries/impl/verify-access-token.query.js';
import { VerifyRefreshTokenQuery } from '../application/queries/impl/verify-refresh-token.query.js';
import { LocalService } from '../application/services/local/local.service.js';
import {
  AUTHENTICATION_JWT_PORT_TOKEN,
  AUTHENTICATION_PASSWORD_PORT_TOKEN,
  AUTHENTICATION_USER_PORT_TOKEN,
} from '../authentication.constants.js';
import { type AuthenticationOptions } from '../authentication.module-definition.js';
import { AuthenticationModule } from '../authentication.module.js';
import { Token } from '../domain/aggregates/token.aggregate.js';
import {
  JwtPolicy,
  type JwtPolicySettingsInterface,
} from '../domain/policies/jwt.policy.js';
import { JwtPort } from '../domain/ports/jwt.port.js';
import { PasswordPort } from '../domain/ports/password.port.js';
import { UserPort } from '../domain/ports/user.port.js';
import { type AuthenticationPortsInterface } from '../infrastructure/config/interfaces/authentication-options.interface.js';
import { type AuthenticationStrategiesSettingsInterface } from '../infrastructure/config/interfaces/authentication-settings.interface.js';
import { AuthenticationFeatureConfigException } from '../infrastructure/exceptions/authentication-feature-config.exception.js';
import { AuthenticationStrategyRegistrationException } from '../infrastructure/exceptions/authentication-strategy-registration.exception.js';
import { JwtService } from '../infrastructure/jwt/jwt.service.js';

describe(AuthenticationModule, () => {
  let testModule: TestingModule;
  let authenticationModule: AuthenticationModule;

  describe(AuthenticationModule.forRoot, () => {
    beforeEach(async () => {
      testModule = await Test.createTestingModule(
        testModuleFactory([
          AuthenticationModule.forRoot({
            settings: {
              jwt: {
                access: {
                  secret: 'access-secret',
                  signOptions: { expiresIn: '1h' },
                },
                refresh: {
                  secret: 'refresh-secret',
                  signOptions: { expiresIn: '7d' },
                },
              },
            },
          }),
        ]),
      ).compile();
    });

    it(
      'module should be loaded',
      covers(['AUTHN-INV-023', 'AUTHN-FEAT-001'], async () => {
        commonVars();
        commonTests();
      }),
    );

    // The type check is the assertion: `tsc` fails on an unused
    // `@ts-expect-error` if `ports` takes a `token` key again.
    it(
      'takes no token port settings',
      covers('AUTHN-INV-023', () => {
        const ports: AuthenticationPortsInterface = {
          user: mockUserPortSettings,
          password: mockPasswordPortSettings,
          otp: stubOtpPortSettings,
          recoveryNotification: stubRecoveryNotificationPortSettings,
          verifyNotification: stubVerifyNotificationPortSettings,
          // @ts-expect-error -- there is no token port to configure
          token: {
            issueAccessTokenCommand: IssueAccessTokenCommand,
            issueRefreshTokenCommand: IssueRefreshTokenCommand,
            verifyAccessTokenQuery: VerifyAccessTokenQuery,
            verifyRefreshTokenQuery: VerifyRefreshTokenQuery,
            validateTokenQuery: ValidateTokenQuery,
          },
        };
        expect(Object.keys(ports)).toContain('user');
      }),
    );
  });

  describe('AuthenticationModule.forRoot with ports.user/ports.password (local strategy)', () => {
    beforeEach(async () => {
      testModule = await Test.createTestingModule({
        imports: [
          CqrsModule,
          AuthenticationModule.forRoot({
            settings: {
              strategies: {
                local: {},
              },
            },
            ports: {
              user: mockUserPortSettings,
              password: mockPasswordPortSettings,
              otp: stubOtpPortSettings,
              recoveryNotification: stubRecoveryNotificationPortSettings,
              verifyNotification: stubVerifyNotificationPortSettings,
            },
          }),
        ],
      }).compile();
    });

    it(
      'resolves UserPort and PasswordPort from ports config instead of null',
      covers('AUTHN-FEAT-013', () => {
        expect(testModule.get(AUTHENTICATION_USER_PORT_TOKEN)).toBeInstanceOf(
          UserPort,
        );
        expect(
          testModule.get(AUTHENTICATION_PASSWORD_PORT_TOKEN),
        ).toBeInstanceOf(PasswordPort);
      }),
    );

    it('does not throw AuthenticationFeatureConfigException for local strategy', () => {
      expect(testModule.get(LocalService)).toBeInstanceOf(LocalService);
    });
  });

  describe('AuthenticationModule.forRootAsync with ports.user/ports.password (local strategy)', () => {
    beforeEach(async () => {
      testModule = await Test.createTestingModule({
        imports: [
          CqrsModule,
          AuthenticationModule.forRootAsync({
            inject: [],
            useFactory: () => ({
              settings: {
                strategies: {
                  local: {},
                },
              },
              ports: {
                user: mockUserPortSettings,
                password: mockPasswordPortSettings,
                otp: stubOtpPortSettings,
                recoveryNotification: stubRecoveryNotificationPortSettings,
                verifyNotification: stubVerifyNotificationPortSettings,
              },
            }),
          }),
        ],
      }).compile();
    });

    it('resolves UserPort and PasswordPort from an async ports factory instead of null', () => {
      expect(testModule.get(AUTHENTICATION_USER_PORT_TOKEN)).toBeInstanceOf(
        UserPort,
      );
      expect(testModule.get(AUTHENTICATION_PASSWORD_PORT_TOKEN)).toBeInstanceOf(
        PasswordPort,
      );
    });

    it('does not throw AuthenticationFeatureConfigException for local strategy', () => {
      expect(testModule.get(LocalService)).toBeInstanceOf(LocalService);
    });
  });

  describe(AuthenticationModule.register, () => {
    beforeEach(async () => {
      testModule = await Test.createTestingModule(
        testModuleFactory([
          AuthenticationModule.register({
            settings: {
              jwt: {
                access: {
                  secret: 'access-secret',
                  signOptions: { expiresIn: '1h' },
                },
                refresh: {
                  secret: 'refresh-secret',
                  signOptions: { expiresIn: '7d' },
                },
              },
            },
          }),
        ]),
      ).compile();
    });

    it('module should be loaded', async () => {
      commonVars();
      commonTests();
    });
  });

  describe(AuthenticationModule.forRootAsync, () => {
    beforeEach(async () => {
      testModule = await Test.createTestingModule(
        testModuleFactory([
          AuthenticationModule.forRootAsync({
            inject: [],
            useFactory: () => ({
              settings: {
                jwt: {
                  access: {
                    secret: 'access-secret',
                    signOptions: { expiresIn: '1h' },
                  },
                  refresh: {
                    secret: 'refresh-secret',
                    signOptions: { expiresIn: '7d' },
                  },
                },
              },
            }),
          }),
        ]),
      ).compile();
    });

    it('module should be loaded', async () => {
      commonVars();
      commonTests();
    });
  });

  describe(AuthenticationModule.forRootAsync, () => {
    @Injectable()
    class TestService {
      constructor(
        @Inject(JwtService)
        private readonly jwtService: JwtService,
        @Inject(JwtPolicy)
        private readonly jwtPolicy: JwtPolicy,
      ) {}

      async issueAccessToken(payload: { sub: string }) {
        const now = new Date();
        const token = new Token(randomUUID(), {
          sub: payload.sub,
          type: 'access',
          scope: [],
          iat: now,
          exp: this.jwtPolicy.getAccessExpiry(now),
        });
        return this.jwtService.signAccessToken(token);
      }

      async issueRefreshToken(payload: { sub: string }) {
        const now = new Date();
        const token = new Token(randomUUID(), {
          sub: payload.sub,
          type: 'refresh',
          scope: [],
          iat: now,
          exp: this.jwtPolicy.getRefreshExpiry(now),
        });
        return this.jwtService.signRefreshToken(token);
      }

      async verifyAccessToken(token: string) {
        return this.jwtService.verifyAccessToken(token);
      }

      async verifyRefreshToken(token: string) {
        return this.jwtService.verifyRefreshToken(token);
      }
    }

    @Module({
      imports: [
        AuthenticationModule.registerAsync({
          inject: [],
          useFactory: () => ({
            settings: {
              jwt: {
                access: {
                  secret: 'TEMP',
                  signOptions: {
                    expiresIn: '1h',
                  },
                },
                refresh: {
                  secret: 'TEMP-refresh',
                  signOptions: {
                    expiresIn: '99y',
                  },
                },
              },
            },
          }),
        }),
      ],
      providers: [TestService],
    })
    class TestModule {}

    beforeEach(async () => {
      testModule = await Test.createTestingModule(
        testModuleFactory([
          TestModule,
          AuthenticationModule.forRootAsync({
            inject: [],
            useFactory: () => ({
              settings: {
                jwt: {
                  access: {
                    secret: 'global-access-secret',
                    signOptions: { expiresIn: '1h' },
                  },
                  refresh: {
                    secret: 'global-refresh-secret',
                    signOptions: { expiresIn: '7d' },
                  },
                },
              },
            }),
          }),
        ]),
      ).compile();
    });

    it(
      'should isolate TEMP secrets from global secrets - cross-verification should fail',
      covers(['AUTHN-FEAT-002', 'AUTHN-SEC-016', 'AUTHN-SEC-017'], async () => {
        commonVars();

        const globalJwtService = testModule.get(JwtService);
        const testService = testModule.get(TestService);

        const payload = { sub: 'test-user-id' };
        const globalJwtPolicy = testModule.get(JwtPolicy);

        const tempAccessToken = await testService.issueAccessToken(payload);
        const tempRefreshToken = await testService.issueRefreshToken(payload);

        const makeToken = (type: 'access' | 'refresh') => {
          const now = new Date();
          return new Token(randomUUID(), {
            sub: payload.sub,
            type,
            scope: [],
            iat: now,
            exp:
              type === 'access'
                ? globalJwtPolicy.getAccessExpiry(now)
                : globalJwtPolicy.getRefreshExpiry(now),
          });
        };

        const globalAccessToken = await globalJwtService.signAccessToken(
          makeToken('access'),
        );
        const globalRefreshToken = await globalJwtService.signRefreshToken(
          makeToken('refresh'),
        );

        // TEMP token should NOT be verifiable by global service
        await expect(
          globalJwtService.verifyAccessToken(tempAccessToken),
        ).rejects.toThrow();

        await expect(
          globalJwtService.verifyRefreshToken(tempRefreshToken),
        ).rejects.toThrow();

        // Global token should NOT be verifiable by TEMP service
        await expect(
          testService.verifyAccessToken(globalAccessToken),
        ).rejects.toThrow();

        await expect(
          testService.verifyRefreshToken(globalRefreshToken),
        ).rejects.toThrow();

        // Tokens should be verifiable by their own services
        const tempVerified =
          await testService.verifyAccessToken(tempAccessToken);
        const globalVerified =
          await globalJwtService.verifyAccessToken(globalAccessToken);

        expect(tempVerified).toBeDefined();
        expect(globalVerified).toBeDefined();
      }),
    );
  });

  describe(AuthenticationModule.registerAsync, () => {
    beforeEach(async () => {
      testModule = await Test.createTestingModule(
        testModuleFactory([
          AuthenticationModule.registerAsync({
            inject: [],
            useFactory: () => ({
              settings: {
                jwt: {
                  access: {
                    secret: 'access-secret',
                    signOptions: { expiresIn: '1h' },
                  },
                  refresh: {
                    secret: 'refresh-secret',
                    signOptions: { expiresIn: '7d' },
                  },
                },
              },
            }),
          }),
        ]),
      ).compile();
    });

    it('module should be loaded', async () => {
      commonVars();
      commonTests();
    });
  });

  describe('a sign-in strategy without a UserPort', () => {
    it.for<{
      name: string;
      strategies: { jwt?: object; refresh?: object };
      covered: 'AUTHN-SEC-048' | 'AUTHN-SEC-050';
    }>([
      { name: 'jwt', strategies: { jwt: {} }, covered: 'AUTHN-SEC-048' },
      {
        name: 'refresh',
        strategies: { refresh: {} },
        covered: 'AUTHN-SEC-050',
      },
    ])(
      'should fail startup with the $name strategy and no ports.user',
      ({ name, strategies, covered }, ctx) =>
        covers(covered, async (_ctx: unknown) => {
          const compiled = Test.createTestingModule(
            testModuleFactory([
              CqrsModule,
              AuthenticationModule.forRoot({
                appGuard: false,
                settings: {
                  jwt: {
                    access: {
                      secret: 'access-secret',
                      signOptions: { expiresIn: '1h' },
                    },
                    refresh: {
                      secret: 'refresh-secret',
                      signOptions: { expiresIn: '7d' },
                    },
                  },
                  strategies,
                },
              }),
            ]),
          ).compile();

          await expect(compiled).rejects.toThrow(
            AuthenticationFeatureConfigException,
          );
          await expect(compiled).rejects.toThrow(
            new AuthenticationFeatureConfigException(`${name} strategy`, [
              'UserPort',
            ]),
          );
        })(ctx),
    );

    it(
      'should fail startup with an appGuard and no jwt strategy',
      covers('AUTHN-SEC-066', async () => {
        const compiled = Test.createTestingModule(
          testModuleFactory([
            CqrsModule,
            AuthenticationModule.forRoot({
              appGuard: { canActivate: () => true },
              settings: {
                jwt: {
                  access: {
                    secret: 'access-secret',
                    signOptions: { expiresIn: '1h' },
                  },
                  refresh: {
                    secret: 'refresh-secret',
                    signOptions: { expiresIn: '7d' },
                  },
                },
              },
            }),
          ]),
        ).compile();

        await expect(compiled).rejects.toThrow(
          new AuthenticationFeatureConfigException('appGuard', [
            'settings.strategies.jwt',
          ]),
        );
      }),
    );
  });

  // Passport keeps one strategy per name for the process, so a second
  // registration's strategy would replace the first's.
  describe('strategies in more than one registration', () => {
    const JWT_SETTINGS: JwtPolicySettingsInterface = {
      access: { secret: 'access-secret', signOptions: { expiresIn: '1h' } },
      refresh: {
        secret: 'refresh-secret',
        signOptions: { expiresIn: '7d' },
      },
    };
    const withStrategies = (
      strategies: AuthenticationStrategiesSettingsInterface,
    ): AuthenticationOptions => ({
      appGuard: false,
      settings: { jwt: JWT_SETTINGS, strategies },
      ports: {
        user: mockUserPortSettings,
        password: mockPasswordPortSettings,
        otp: stubOtpPortSettings,
        recoveryNotification: stubRecoveryNotificationPortSettings,
        verifyNotification: stubVerifyNotificationPortSettings,
      },
    });
    const start = async (second: DynamicModule) => {
      const moduleRef = await Test.createTestingModule(
        testModuleFactory([
          CqrsModule,
          AuthenticationModule.forRoot(withStrategies({ jwt: {} })),
          second,
        ]),
      ).compile();
      try {
        await moduleRef.init();
      } finally {
        await moduleRef.close().catch(() => undefined);
      }
    };

    it.for<{ name: string; second: () => DynamicModule }>([
      {
        name: 'the same strategy',
        second: () =>
          AuthenticationModule.register(withStrategies({ jwt: {} })),
      },
      {
        name: 'the refresh strategy',
        second: () =>
          AuthenticationModule.register(withStrategies({ refresh: {} })),
      },
      {
        name: 'the local strategy',
        second: () =>
          AuthenticationModule.register(withStrategies({ local: {} })),
      },
    ])(
      'should fail startup with $name in a second registration',
      ({ second }, ctx) =>
        covers('AUTHN-SEC-067', async (_ctx: unknown) => {
          await expect(start(second())).rejects.toThrow(
            new AuthenticationStrategyRegistrationException(),
          );
        })(ctx),
    );

    it(
      'should start with a second registration that configures no strategy',
      covers('AUTHN-SEC-067', async () => {
        await expect(
          start(
            AuthenticationModule.register({
              appGuard: false,
              settings: { jwt: JWT_SETTINGS },
            }),
          ),
        ).resolves.toBeUndefined();
      }),
    );
  });

  function commonVars() {
    authenticationModule = testModule.get(AuthenticationModule);
  }

  function commonTests() {
    expect(authenticationModule).toBeInstanceOf(AuthenticationModule);

    const jwtPort = testModule.get(AUTHENTICATION_JWT_PORT_TOKEN);
    expect(jwtPort).toBeInstanceOf(JwtPort);

    const jwtService = testModule.get(JwtService);
    expect(jwtService).toBeInstanceOf(JwtService);
  }
});

function testModuleFactory(
  extraImports: DynamicModule['imports'] = [],
): ModuleMetadata {
  return {
    imports: [GlobalModuleFixture, ...extraImports],
  };
}
