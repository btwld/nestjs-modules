import { covers } from '@tsyche/assurance-ledger/covers';
import { type Observable, of } from 'rxjs';
import supertest from 'supertest';

import {
  Body,
  Controller,
  Get,
  type INestApplication,
  Injectable,
  type NestInterceptor,
  Patch,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { ActorCtx, type AppContextHost, Ctx } from '@bitwild/nestjs-core';
import { CaslAuthority } from '@bitwild/nestjs-repository/optional/casl';

import { AccessControlModule } from '../access-control.module.js';
import { AccessRulesInvalidException } from '../domain/exceptions/access-rules-invalid.exception.js';
import { type AccessControlContextInterface } from '../domain/interfaces/access-control-context.interface.js';
import { type AccessGrants } from '../domain/interfaces/access-grants.type.js';
import { type CanAccess } from '../domain/interfaces/can-access.interface.js';
import { AccessControlService } from '../domain/services/access-control.service.js';
import { accessFieldPaths } from '../domain/utils/access-field-paths.util.js';
import { AccessControlQuery } from '../gateways/decorators/access-control-query.decorator.js';
import { AccessControlReadOne } from '../gateways/decorators/access-control-read-one.decorator.js';
import { AccessControlUpdateOne } from '../gateways/decorators/access-control-update-one.decorator.js';
import { headerActorResolverFixture } from '../gateways/http/__tests__/fixtures/header-actor.resolver.fixture.js';
import { type AccessControlOptionsInterface } from '../infrastructure/config/interfaces/access-control-options.interface.js';

const PROFILE = { name: 'Jo', secret: 'hidden' };

/** An access query service no module registers. */
@Injectable()
class UnregisteredQueryFixture implements CanAccess {
  async canAccess(_context: AccessControlContextInterface): Promise<boolean> {
    return true;
  }
}

/** The app's own response handling, given as appFilter. */
@Injectable()
class OwnFilterFixture implements NestInterceptor {
  intercept(): Observable<unknown> {
    return of({ handledBy: 'the app' });
  }
}

@Controller('profile')
class ProfileRoutes {
  constructor(private readonly accessControl: AccessControlService) {}

  @Get()
  @AccessControlReadOne('profile')
  read() {
    return PROFILE;
  }

  @Get('actor')
  actor(@Ctx() ctx: AppContextHost) {
    return { defined: ctx.supports(ActorCtx) };
  }

  @Get('queried')
  @AccessControlReadOne('profile')
  @AccessControlQuery({ service: UnregisteredQueryFixture })
  queried() {
    return PROFILE;
  }

  @Patch()
  @AccessControlUpdateOne('profile')
  async update(
    @Ctx() ctx: AppContextHost,
    @Body() changes: Partial<typeof PROFILE>,
  ) {
    await this.accessControl.assertFields(ctx, accessFieldPaths(changes));
    return { ...PROFILE, ...changes };
  }

  @Patch('unchecked')
  async unchecked(
    @Ctx() ctx: AppContextHost,
    @Body() changes: Partial<typeof PROFILE>,
  ) {
    await this.accessControl.assertFields(ctx, accessFieldPaths(changes));
    return { ...PROFILE, ...changes };
  }
}

const GRANTS: AccessGrants = {
  'role:clerk': [
    { action: ['read', 'update'], subject: 'profile' },
    { action: 'read', subject: 'profile', fields: ['secret'], inverted: true },
    {
      action: 'update',
      subject: 'profile',
      fields: ['secret'],
      inverted: true,
    },
  ],
};

const start = async (options: AccessControlOptionsInterface) => {
  const moduleRef = await Test.createTestingModule({
    imports: [AccessControlModule.forRoot(options)],
    controllers: [ProfileRoutes],
  }).compile();
  const app = moduleRef.createNestApplication();
  await app.init();
  return app;
};

// The module's options through real applications.
describe('access control module behaviour (e2e)', () => {
  let app: INestApplication | undefined;
  const http = () => {
    if (!app) throw new Error('no app');
    return supertest(app.getHttpServer());
  };

  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  describe('the app filter', () => {
    it(
      'is the module’s own by default, removing a field the caller may not read',
      covers(['ACCESS-SEC-034', 'ACCESS-OPT-006'], async () => {
        app = await start({
          settings: { grants: GRANTS },
          actorResolver: headerActorResolverFixture,
        });

        await http()
          .get('/profile')
          .set('x-roles', 'clerk')
          .expect(200, { name: 'Jo' });
      }),
    );

    it(
      'is none with appFilter false',
      covers('ACCESS-SEC-034', async () => {
        app = await start({
          settings: { grants: GRANTS },
          actorResolver: headerActorResolverFixture,
          appFilter: false,
        });

        await http()
          .get('/profile')
          .set('x-roles', 'clerk')
          .expect(200, PROFILE);
      }),
    );

    it(
      'is the app’s own interceptor when one is given',
      covers('ACCESS-SEC-034', async () => {
        app = await start({
          settings: { grants: GRANTS },
          actorResolver: headerActorResolverFixture,
          appFilter: new OwnFilterFixture(),
        });

        await http()
          .get('/profile')
          .set('x-roles', 'clerk')
          .expect(200, { handledBy: 'the app' });
      }),
    );
  });

  describe('the actor overlay', () => {
    // Booting runs the serializer-order check over every global
    // interceptor, the overlay included.
    it.for<{ name: string; boot: () => Promise<INestApplication> }>([
      { name: 'forRoot', boot: () => start({ settings: { grants: GRANTS } }) },
      {
        name: 'forRootAsync',
        boot: async () => {
          const moduleRef = await Test.createTestingModule({
            imports: [
              AccessControlModule.forRootAsync({
                useFactory: async () => ({ settings: { grants: GRANTS } }),
              }),
            ],
            controllers: [ProfileRoutes],
          }).compile();
          const started = moduleRef.createNestApplication();
          await started.init();
          return started;
        },
      },
    ])(
      'starts with no actorResolver ($name) and defines no actor',
      ({ boot }, ctx) =>
        covers(['ACCESS-SEC-037', 'ACCESS-OPT-003'], async (_ctx: unknown) => {
          app = await boot();

          await http()
            .get('/profile/actor')
            .set('x-roles', 'clerk')
            .expect(200, { defined: false });
        })(ctx),
    );

    it(
      'defines the actor the resolver gives',
      covers('ACCESS-SEC-037', async () => {
        app = await start({
          settings: { grants: GRANTS },
          actorResolver: headerActorResolverFixture,
        });

        await http()
          .get('/profile/actor')
          .set('x-roles', 'clerk')
          .expect(200, { defined: true });
      }),
    );
  });

  describe('rules with conditions', () => {
    // The rule type has no conditions, so a rule with them arrives as
    // config or provider data, parsed: built the same way here.
    const conditional: AccessGrants = JSON.parse(
      JSON.stringify({
        'role:clerk': [
          { action: 'read', subject: 'profile', conditions: { owner: 'me' } },
        ],
      }),
    );

    it(
      'fail startup from settings.grants',
      covers('ACCESS-SEC-017', async () => {
        const failure = await start({
          settings: { grants: conditional },
          actorResolver: headerActorResolverFixture,
        }).then(
          (started) => {
            app = started;
            return undefined;
          },
          (error: unknown) => error,
        );

        expect(failure).toBeInstanceOf(AccessRulesInvalidException);
      }),
    );

    it(
      'fail the call from a grants provider',
      covers('ACCESS-SEC-017', async () => {
        app = await start({
          grantsProvider: { rulesFor: async () => conditional['role:clerk'] },
          actorResolver: headerActorResolverFixture,
        });

        const { status, body } = await http()
          .get('/profile')
          .set('x-roles', 'clerk');

        expect({ status, errorCode: body.errorCode }).toEqual({
          status: 500,
          errorCode: new AccessRulesInvalidException([]).errorCode,
        });
      }),
    );
  });

  describe('registration', () => {
    it(
      'fails startup for forFeature without forRoot',
      covers('ACCESS-FEAT-002', async () => {
        const compiled = Test.createTestingModule({
          imports: [AccessControlModule.forFeature({})],
          controllers: [ProfileRoutes],
        })
          .compile()
          .then(async (moduleRef) => {
            app = moduleRef.createNestApplication();
            await app.init();
          });

        await expect(compiled).rejects.toThrow();
      }),
    );

    it(
      'fails a call whose route names a query service no module registers',
      covers(['ACCESS-FEAT-009', 'ACCESS-OPT-007'], async () => {
        app = await start({
          settings: { grants: GRANTS },
          actorResolver: headerActorResolverFixture,
        });

        const { status } = await http()
          .get('/profile/queried')
          .set('x-roles', 'clerk');

        expect(status).toBe(500);
      }),
    );
  });

  describe('assertFields under an authority', () => {
    // The authority lets the update through; the clerk's own rules deny the
    // secret field.
    const withAuthority = () =>
      start({
        settings: { grants: GRANTS },
        actorResolver: headerActorResolverFixture,
        authority: {
          authority: new CaslAuthority(
            {
              rulesFor: async () => [{ action: 'update', subject: 'profile' }],
            },
            { subjects: ['profile'] },
          ),
        },
      });

    it(
      'refuses a denied field with access control’s own refusal',
      covers('ACCESS-SEC-026', async () => {
        app = await withAuthority();

        await http()
          .patch('/profile')
          .set('x-roles', 'clerk')
          .send({ name: 'Al' })
          .expect(200);
        const { status, body } = await http()
          .patch('/profile')
          .set('x-roles', 'clerk')
          .send({ secret: 'x' });

        expect({ status, errorCode: body.errorCode }).toEqual({
          status: 403,
          errorCode: 'ACCESS_REFUSED_ERROR',
        });
      }),
    );

    it(
      'refuses a call no route checked',
      covers('ACCESS-SEC-026', async () => {
        app = await withAuthority();

        const { status, body } = await http()
          .patch('/profile/unchecked')
          .set('x-roles', 'clerk')
          .send({ name: 'Al' });

        // A handler asking with no route check is a misuse: a 500.
        expect({ status, errorCode: body.errorCode }).toEqual({
          status: 500,
          errorCode: 'ACCESS_CONTROL_ERROR',
        });
      }),
    );
  });
});
