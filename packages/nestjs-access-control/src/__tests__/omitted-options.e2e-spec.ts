import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';

import {
  type CanActivate,
  Controller,
  type ExecutionContext,
  Get,
  type INestApplication,
  Injectable,
  Module,
  type ModuleMetadata,
  type Provider,
} from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';

import {
  ActorCtx,
  type AuthorityRuleInterface,
  frozenActor,
  getAppContext,
} from '@bitwild/nestjs-core';
import { CaslAuthority } from '@bitwild/nestjs-repository/optional/casl';

import { type AccessControlOptions } from '../access-control.module-definition.js';
import { AccessControlModule } from '../access-control.module.js';
import { AccessRulesInvalidException } from '../domain/exceptions/access-rules-invalid.exception.js';
import { type AccessGrantsProviderInterface } from '../domain/interfaces/access-grants-provider.interface.js';
import { type AccessGrants } from '../domain/interfaces/access-grants.type.js';
import { type CanAccess } from '../domain/interfaces/can-access.interface.js';
import { AccessControlService } from '../domain/services/access-control.service.js';
import { AccessControlQuery } from '../gateways/decorators/access-control-query.decorator.js';
import { AccessControlReadOne } from '../gateways/decorators/access-control-read-one.decorator.js';
import { headerActorResolverFixture } from '../gateways/http/__tests__/fixtures/header-actor.resolver.fixture.js';

@Injectable()
class SharedQueryFixture implements CanAccess {
  async canAccess(): Promise<boolean> {
    return true;
  }
}

@Controller()
class RoutesFixture {
  @Get('item')
  @AccessControlReadOne('item')
  item() {
    return { name: 'item' };
  }

  @Get('report')
  @AccessControlReadOne('report')
  report() {
    return { name: 'report' };
  }
}

@Controller()
class QueriedRoutesFixture {
  @Get('queried')
  @AccessControlReadOne('item')
  @AccessControlQuery({ service: SharedQueryFixture })
  queried() {
    return { name: 'queried' };
  }
}

/** Authentication's part: a guard that names the actor before any check. */
@Injectable()
class ActorGuardFixture implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    getAppContext(context.switchToHttp().getRequest()).defineOverlay(
      ActorCtx,
      frozenActor({ kind: 'role', roles: ['clerk'] }),
      { immutable: true },
    );
    return true;
  }
}

const reads = (subject: string): AuthorityRuleInterface<string>[] => [
  { action: 'read', subject },
];

const grantsTo = (subject: string): AccessGrants => ({
  'role:clerk': reads(subject),
});

const providerOf = (subject: string): AccessGrantsProviderInterface => ({
  rulesFor: async () => reads(subject),
});

/** An authority that governs one resource and allows reading it. */
const authorityAllowing = (subject: string) =>
  new CaslAuthority(
    { rulesFor: async () => reads(subject) },
    { subjects: [subject] },
  );

const actorResolver = headerActorResolverFixture;

// What each of the module's options does when it is left out, through real
// applications. The options that a neighbouring spec already leaves out are
// covered there.
describe('options left out (e2e)', () => {
  let app: INestApplication | undefined;

  const boot = async (metadata: ModuleMetadata) => {
    const moduleRef = await Test.createTestingModule(metadata).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  };

  const start = (options: AccessControlOptions, providers: Provider[] = []) =>
    boot({
      imports: [AccessControlModule.forRoot(options)],
      controllers: [RoutesFixture],
      providers,
    });

  /** The routes live in a feature module with options of its own. */
  const startFeature = (
    root: AccessControlOptions,
    feature: AccessControlOptions,
  ) => {
    @Module({
      imports: [AccessControlModule.forFeature(feature)],
      controllers: [RoutesFixture],
    })
    class FeatureModule {}

    return boot({
      imports: [AccessControlModule.forRoot(root), FeatureModule],
    });
  };

  const running = () => {
    if (!app) throw new Error('no app');
    return app;
  };

  /** The status a clerk gets from each route. */
  const clerkGets = async (...paths: string[]) => {
    const statuses: Record<string, number> = {};
    for (const path of paths) {
      const { status } = await supertest(running().getHttpServer())
        .get(`/${path}`)
        .set('x-roles', 'clerk');
      statuses[path] = status;
    }
    return statuses;
  };

  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  describe('forRoot', () => {
    it(
      'refuses every checked route without settings.grants',
      covers('ACCESS-OPT-001', async () => {
        await start({ actorResolver });

        expect(await clerkGets('item', 'report')).toEqual({
          item: 403,
          report: 403,
        });
      }),
    );

    it(
      'lets an authority allow a route without settings.grants',
      covers(['ACCESS-OPT-001', 'ACCESS-SEC-047'], async () => {
        await start({
          actorResolver,
          authority: { authority: authorityAllowing('item') },
        });

        expect(await clerkGets('item', 'report')).toEqual({
          item: 200,
          report: 403,
        });
      }),
    );

    it(
      'uses settings.grants only without a grantsProvider',
      covers(['ACCESS-OPT-001', 'ACCESS-OPT-002'], async () => {
        await start({ actorResolver, settings: { grants: grantsTo('item') } });

        expect(await clerkGets('item', 'report')).toEqual({
          item: 200,
          report: 403,
        });
        await app?.close();

        await start({
          actorResolver,
          settings: { grants: grantsTo('item') },
          grantsProvider: providerOf('report'),
        });

        expect(await clerkGets('item', 'report')).toEqual({
          item: 403,
          report: 200,
        });
      }),
    );

    it(
      'refuses a checked call as no-actor without an actorResolver',
      covers('ACCESS-OPT-003', async () => {
        await start({ settings: { grants: grantsTo('item') } });

        expect(await clerkGets('item')).toEqual({ item: 403 });
        await expect(
          running().get(AccessControlService).assert({}, 'read', 'item'),
        ).rejects.toThrow(
          expect.objectContaining({
            context: expect.objectContaining({ refusal: 'no-actor' }),
          }),
        );
      }),
    );

    it(
      'takes the actor already on the call without an actorResolver',
      covers('ACCESS-OPT-003', async () => {
        await start({ settings: { grants: grantsTo('item') } }, [
          { provide: APP_GUARD, useClass: ActorGuardFixture },
        ]);

        expect(await clerkGets('item', 'report')).toEqual({
          item: 200,
          report: 403,
        });
      }),
    );

    it(
      'lets the actor’s rules decide alone without an authority',
      covers('ACCESS-OPT-004', async () => {
        const options = {
          actorResolver,
          settings: { grants: grantsTo('item') },
        };
        await start(options);

        expect(await clerkGets('item', 'report')).toEqual({
          item: 200,
          report: 403,
        });
        await app?.close();

        await start({
          ...options,
          authority: { authority: authorityAllowing('report') },
        });

        expect(await clerkGets('item', 'report')).toEqual({
          item: 403,
          report: 200,
        });
      }),
    );

    it(
      'has the authority decide every route without authority.except',
      covers('ACCESS-OPT-005', async () => {
        const options = {
          actorResolver,
          settings: { grants: grantsTo('report') },
        };
        const authority = authorityAllowing('item');
        await start({ ...options, authority: { authority } });

        expect(await clerkGets('item', 'report')).toEqual({
          item: 200,
          report: 403,
        });
        await app?.close();

        await start({
          ...options,
          authority: { authority, except: ['report'] },
        });

        expect(await clerkGets('item', 'report')).toEqual({
          item: 200,
          report: 200,
        });
      }),
    );

    it(
      'finds a query service in another module without queryServices',
      covers('ACCESS-OPT-007', async () => {
        @Module({ providers: [SharedQueryFixture] })
        class QueryModule {}

        await boot({
          imports: [
            AccessControlModule.forRoot({
              actorResolver,
              settings: { grants: grantsTo('item') },
            }),
            QueryModule,
          ],
          controllers: [QueriedRoutesFixture],
        });

        expect(await clerkGets('queried')).toEqual({ queried: 200 });
      }),
    );
  });

  describe('forFeature', () => {
    it(
      'uses the root’s settings and actorResolver',
      covers(['ACCESS-OPT-009', 'ACCESS-OPT-010'], async () => {
        await startFeature(
          { actorResolver, settings: { grants: grantsTo('item') } },
          {},
        );

        expect(await clerkGets('item', 'report')).toEqual({
          item: 200,
          report: 403,
        });
      }),
    );

    it(
      'uses the root’s grantsProvider without settings or a provider of its own',
      covers(['ACCESS-OPT-009', 'ACCESS-OPT-011'], async () => {
        await startFeature(
          {
            actorResolver,
            settings: { grants: grantsTo('report') },
            grantsProvider: providerOf('item'),
          },
          {},
        );

        expect(await clerkGets('item', 'report')).toEqual({
          item: 200,
          report: 403,
        });
      }),
    );

    it(
      'uses its own settings.grants over the root’s grantsProvider',
      covers(['ACCESS-OPT-009', 'ACCESS-OPT-011'], async () => {
        await startFeature(
          { actorResolver, grantsProvider: providerOf('item') },
          { settings: { grants: grantsTo('report') } },
        );

        expect(await clerkGets('item', 'report')).toEqual({
          item: 403,
          report: 200,
        });
      }),
    );

    it(
      'is decided by its own authority in place of the root’s',
      covers('ACCESS-INV-007', async () => {
        await startFeature(
          {
            actorResolver,
            authority: { authority: authorityAllowing('item') },
          },
          { authority: { authority: authorityAllowing('report') } },
        );

        expect(await clerkGets('item', 'report')).toEqual({
          item: 403,
          report: 200,
        });
      }),
    );

    it(
      'is decided by the root’s authority',
      covers('ACCESS-OPT-012', async () => {
        await startFeature(
          {
            actorResolver,
            authority: { authority: authorityAllowing('item') },
          },
          { settings: { grants: grantsTo('report') } },
        );

        expect(await clerkGets('item', 'report')).toEqual({
          item: 200,
          report: 403,
        });
      }),
    );
  });

  it(
    'validates settings.grants at startup without a grantsProvider',
    covers('ACCESS-OPT-002', async () => {
      const options = {
        actorResolver,
        settings: { grants: { clerk: reads('item') } },
      };

      await expect(start(options)).rejects.toThrow(AccessRulesInvalidException);
      await expect(
        start({ ...options, grantsProvider: providerOf('item') }),
      ).resolves.toBeUndefined();
    }),
  );
});
