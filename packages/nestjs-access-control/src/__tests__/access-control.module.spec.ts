import { covers } from '@tsyche/assurance-ledger/covers';

import { Injectable, Module, type Provider } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { Test, type TestingModule } from '@nestjs/testing';

import { ACCESS_CONTROL_MODULE_SETTINGS_TOKEN } from '../access-control.constants.js';
import {
  type AccessControlOptions,
  createAccessControlAppFilterProvider,
  createAccessControlProviders,
} from '../access-control.module-definition.js';
import { AccessControlModule } from '../access-control.module.js';
import { AccessRulesInvalidException } from '../domain/exceptions/access-rules-invalid.exception.js';
import { type AccessActorResolverInterface } from '../domain/interfaces/access-actor-resolver.interface.js';
import { type AccessGrants } from '../domain/interfaces/access-grants.type.js';
import { type CanAccess } from '../domain/interfaces/can-access.interface.js';
import { AccessControlService } from '../domain/services/access-control.service.js';
import { AccessControlFilter } from '../gateways/http/access-control.filter.js';
import { AccessControlGuard } from '../gateways/http/access-control.guard.js';
import { type AccessControlSettingsInterface } from '../infrastructure/config/interfaces/access-control-settings.interface.js';

describe('AccessControlModule', () => {
  const grants: AccessGrants = {
    'role:clerk': [{ action: 'read', subject: 'user' }],
  };

  let settings: AccessControlSettingsInterface;
  let service: AccessControlService;

  function setVars(testModule: TestingModule) {
    settings = testModule.get<AccessControlSettingsInterface>(
      ACCESS_CONTROL_MODULE_SETTINGS_TOKEN,
    );
    service = testModule.get(AccessControlService);
  }

  function commonTests() {
    it(
      'registers the service',
      covers('ACCESS-FEAT-001', async () => {
        expect(service).toBeInstanceOf(AccessControlService);
      }),
    );

    it(
      'settings should be correct',
      covers('ACCESS-FEAT-028', async () => {
        expect(settings).toEqual({ grants });
      }),
    );
  }

  const resolveProviders = async (testModule: TestingModule) => {
    expect(testModule.get(AccessControlGuard)).toBeInstanceOf(
      AccessControlGuard,
    );
    expect(testModule.get(AccessControlFilter)).toBeInstanceOf(
      AccessControlFilter,
    );
  };

  describe(AccessControlModule.register, () => {
    let testModule: TestingModule;

    beforeAll(async () => {
      testModule = await Test.createTestingModule({
        imports: [AccessControlModule.register({ settings: { grants } })],
      }).compile();

      setVars(testModule);
    });

    commonTests();

    it(
      'resolves its providers',
      covers('ACCESS-FEAT-001', () => resolveProviders(testModule)),
    );
  });

  describe(AccessControlModule.forRoot, () => {
    beforeAll(async () => {
      const testModule = await Test.createTestingModule({
        imports: [AccessControlModule.forRoot({ settings: { grants } })],
      }).compile();

      setVars(testModule);
    });

    commonTests();
  });

  describe(AccessControlModule.registerAsync, () => {
    beforeAll(async () => {
      const testModule = await Test.createTestingModule({
        imports: [
          AccessControlModule.registerAsync({
            useFactory: () => ({ settings: { grants } }),
          }),
        ],
      }).compile();

      setVars(testModule);
    });

    commonTests();
  });

  describe(AccessControlModule.forRootAsync, () => {
    beforeAll(async () => {
      const testModule = await Test.createTestingModule({
        imports: [
          AccessControlModule.forRootAsync({
            useFactory: () => ({ settings: { grants } }),
          }),
        ],
      }).compile();

      setVars(testModule);
    });

    commonTests();
  });

  describe(AccessControlModule.forFeature, () => {
    const featureGrants: AccessGrants = {
      'system:agile': [{ action: 'approve', subject: 'contract' }],
    };
    const actorResolver: AccessActorResolverInterface = {
      actorFor: async () => ({ kind: 'system', name: 'agile' }),
    };

    @Module({
      imports: [AccessControlModule.forRoot({ settings: { grants } })],
    })
    class AppGlobalTest {}

    @Module({
      imports: [
        AppGlobalTest,
        AccessControlModule.forFeature({
          settings: { grants: featureGrants },
          actorResolver,
        }),
      ],
    })
    class AppFeatureTest {}

    beforeAll(async () => {
      const testModule = await Test.createTestingModule({
        imports: [AppFeatureTest],
      }).compile();

      setVars(testModule);
    });

    it(
      'overrides the settings',
      covers(['ACCESS-INV-007', 'ACCESS-FEAT-002'], () => {
        expect(settings).toEqual({ grants: featureGrants });
      }),
    );

    it(
      'uses the feature actor resolver and grants',
      covers(['ACCESS-INV-007', 'ACCESS-FEAT-002'], async () => {
        expect(await service.can({}, 'approve', 'contract')).toEqual(true);
      }),
    );
  });

  describe('a feature under a root grantsProvider', () => {
    const clerk: AccessActorResolverInterface = {
      actorFor: async () => ({ kind: 'role', roles: ['clerk'] }),
    };
    const rootProvider = {
      rulesFor: async () => [{ action: 'read', subject: 'invoice' }],
    };

    const featureService = async (feature: AccessControlOptions) => {
      @Module({
        imports: [
          AccessControlModule.forRoot({ grantsProvider: rootProvider }),
        ],
      })
      class RootTest {}

      @Module({
        imports: [RootTest, AccessControlModule.forFeature(feature)],
      })
      class FeatureTest {}

      const testModule = await Test.createTestingModule({
        imports: [FeatureTest],
      }).compile();

      return testModule.get(AccessControlService);
    };

    it(
      'is decided by its own settings.grants',
      covers('ACCESS-INV-007', async () => {
        const featured = await featureService({
          actorResolver: clerk,
          settings: {
            grants: {
              'role:clerk': [{ action: 'approve', subject: 'contract' }],
            },
          },
        });

        expect(await featured.can({}, 'approve', 'contract')).toEqual(true);
        expect(await featured.can({}, 'read', 'invoice')).toEqual(false);
      }),
    );

    it(
      'refuses its own invalid settings.grants at startup',
      covers('ACCESS-INV-007', async () => {
        await expect(
          featureService({
            settings: {
              grants: {
                'not a key': [{ action: 'read', subject: 'invoice' }],
              },
            },
          }),
        ).rejects.toThrow(AccessRulesInvalidException);
      }),
    );

    it(
      'keeps the root’s grantsProvider without grants of its own',
      covers('ACCESS-INV-007', async () => {
        const featured = await featureService({
          actorResolver: clerk,
          settings: {},
        });

        expect(await featured.can({}, 'read', 'invoice')).toEqual(true);
      }),
    );

    it(
      'keeps its own grantsProvider over its own settings.grants',
      covers(['ACCESS-INV-007', 'ACCESS-OPT-009'], async () => {
        const featured = await featureService({
          actorResolver: clerk,
          grantsProvider: {
            rulesFor: async () => [{ action: 'void', subject: 'invoice' }],
          },
          settings: {
            grants: {
              'role:clerk': [{ action: 'approve', subject: 'contract' }],
            },
          },
        });

        expect(await featured.can({}, 'void', 'invoice')).toEqual(true);
        expect(await featured.can({}, 'approve', 'contract')).toEqual(false);
      }),
    );
  });

  it(
    'registers no application-wide filter or actor overlay for a feature',
    covers(['ACCESS-SEC-034', 'ACCESS-INV-007'], () => {
      const actorResolver = { actorFor: async () => undefined };
      const appWide = (providers: Provider[] = []) =>
        providers.filter(
          (provider) =>
            typeof provider === 'object' &&
            'provide' in provider &&
            provider.provide === APP_INTERCEPTOR,
        ).length;

      expect(
        appWide(createAccessControlProviders({ overrides: { actorResolver } })),
      ).toEqual(2);
      expect(
        appWide(AccessControlModule.forFeature({ actorResolver }).providers),
      ).toEqual(0);
    }),
  );

  it(
    'registers the access query services given to forFeature',
    covers(['ACCESS-INV-007', 'ACCESS-FEAT-009'], async () => {
      @Injectable()
      class FeatureQuery implements CanAccess {
        async canAccess(): Promise<boolean> {
          return true;
        }
      }

      const testModule = await Test.createTestingModule({
        imports: [
          AccessControlModule.forRoot({ settings: { grants } }),
          AccessControlModule.forFeature({
            settings: { grants },
            queryServices: [FeatureQuery],
          }),
        ],
      }).compile();

      expect(testModule.get(FeatureQuery, { strict: false })).toBeInstanceOf(
        FeatureQuery,
      );
    }),
  );

  it(
    'is global from forRoot and forRootAsync only',
    covers('ACCESS-INV-008', () => {
      const options = { settings: { grants } };
      const asyncOptions = { useFactory: () => options };

      expect(AccessControlModule.register(options).global).toBe(false);
      expect(AccessControlModule.registerAsync(asyncOptions).global).toBe(
        false,
      );
      expect(AccessControlModule.forRoot(options).global).toBe(true);
      expect(AccessControlModule.forRootAsync(asyncOptions).global).toBe(true);
    }),
  );

  it(
    'adds the imports it is given',
    covers('ACCESS-FEAT-010', () => {
      @Module({})
      class ExtraModule {}

      // toContain passes on undefined, so the whole list is matched.
      expect(
        AccessControlModule.register({ imports: [ExtraModule] }).imports,
      ).toEqual([expect.anything(), ExtraModule]);
      expect(
        AccessControlModule.forFeature({ imports: [ExtraModule] }).imports,
      ).toEqual([expect.anything(), ExtraModule]);
    }),
  );

  it(
    'imports only its own configuration without imports',
    covers('ACCESS-OPT-008', () => {
      const ownConfiguration = [
        expect.objectContaining({ module: ConfigModule }),
      ];

      expect(AccessControlModule.forRoot({}).imports).toEqual(ownConfiguration);
      expect(
        AccessControlModule.forRootAsync({ useFactory: () => ({}) }).imports,
      ).toEqual(ownConfiguration);
    }),
  );

  it(
    'injects into an async factory from the imports it is given',
    covers(['ACCESS-FEAT-010', 'ACCESS-FEAT-028'], async () => {
      @Injectable()
      class GrantsSource {
        readonly grants = grants;
      }

      @Module({ providers: [GrantsSource], exports: [GrantsSource] })
      class GrantsSourceModule {}

      const testModule = await Test.createTestingModule({
        imports: [
          AccessControlModule.forRootAsync({
            imports: [GrantsSourceModule],
            inject: [GrantsSource],
            useFactory: (source: GrantsSource) => ({
              settings: { grants: source.grants },
            }),
          }),
        ],
      }).compile();

      expect(
        testModule.get<AccessControlSettingsInterface>(
          ACCESS_CONTROL_MODULE_SETTINGS_TOKEN,
        ),
      ).toEqual({ grants });
    }),
  );

  describe('app filter', () => {
    @Injectable()
    class CustomFilter extends AccessControlFilter {}

    const defaultFilter = new AccessControlFilter();

    const appFilterFor = (
      options: AccessControlOptions,
      overrides?: AccessControlOptions,
    ): unknown => {
      const provider = createAccessControlAppFilterProvider(overrides);

      if (typeof provider !== 'object' || !('useFactory' in provider)) {
        throw new Error('expected a factory provider');
      }

      return provider.useFactory(options, defaultFilter);
    };

    it(
      'is the module filter by default',
      covers(['ACCESS-SEC-034', 'ACCESS-FEAT-008', 'ACCESS-OPT-006'], () => {
        expect(appFilterFor({})).toBe(defaultFilter);
      }),
    );

    it(
      'is left out when the options turn it off',
      covers(['ACCESS-SEC-034', 'ACCESS-FEAT-008'], () => {
        expect(appFilterFor({ appFilter: false })).toBeNull();
      }),
    );

    it(
      'is the filter the options give',
      covers(['ACCESS-SEC-034', 'ACCESS-FEAT-008'], () => {
        const custom = new CustomFilter();

        expect(appFilterFor({ appFilter: custom })).toBe(custom);
      }),
    );

    it(
      'follows overrides before the options',
      covers('ACCESS-SEC-034', () => {
        expect(appFilterFor({}, { appFilter: false })).toBeNull();
      }),
    );
  });

  it(
    'fails startup on grants keyed by no actor kind',
    covers('ACCESS-INV-001', async () => {
      await expect(
        Test.createTestingModule({
          imports: [
            AccessControlModule.register({
              settings: {
                grants: { clerk: [{ action: 'read', subject: 'user' }] },
              },
            }),
          ],
        }).compile(),
      ).rejects.toThrow(
        'grants key "clerk": must be role:<name> or system:<name>',
      );
    }),
  );
});
