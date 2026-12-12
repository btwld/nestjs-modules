import { covers } from '@tsyche/assurance-ledger/covers';
import { sign } from 'jsonwebtoken';
import { Strategy as LocalPassportStrategy } from 'passport-local';
import supertest from 'supertest';

import {
  Controller,
  Get,
  Injectable,
  type INestApplication,
  InternalServerErrorException,
  type PlainLiteralObject,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host.js';
import { CqrsModule } from '@nestjs/cqrs';
import { PassportStrategy } from '@nestjs/passport';
import { Test } from '@nestjs/testing';

import { Ctx } from '@concepta/nestjs-core';

import { mockPasswordPortSettings } from '../../__tests__/fixtures/ports/mock-password-port.provider.js';
import { mockUserPortSettings } from '../../__tests__/fixtures/ports/mock-user-port.provider.js';
import {
  stubOtpPortSettings,
  stubRecoveryNotificationPortSettings,
  stubVerifyNotificationPortSettings,
} from '../../__tests__/fixtures/ports/stub-unused-ports.fixture.js';
import {
  FIXTURE_USER,
  UserModuleFixture,
  getLastSubjectLookupCtx,
} from '../../__tests__/fixtures/user.module.fixture.js';
import { AuthenticationModule } from '../../authentication.module.js';
import { type AuthenticatedUserInterface } from '../../domain/interfaces/authenticated-user.interface.js';
import { type GuardsPolicySettingsInterface } from '../../domain/policies/guards.policy.js';
import { AuthGuard } from '../auth.guard.js';
import { AuthPublic } from '../decorators/auth-public.decorator.js';
import { AuthUser } from '../decorators/auth-user.decorator.js';
import {
  OWN_GUARD_USER,
  RequestUserOnlyGuardFixture,
} from '../strategies/jwt/__tests__/fixtures/request-user-only.guard.fixture.js';
import { JwtGuard } from '../strategies/jwt/jwt.guard.js';

const ACCESS = 'a'.repeat(32);
const bearer = () =>
  `Bearer ${sign({ sub: FIXTURE_USER.id, token_use: 'access' }, ACCESS)}`;
const CREDENTIALS = { username: 'any', password: 'any' };

/** A strategy of the app's own that signs in someone other than the token's user. */
@Injectable()
class SomeoneElseStrategy extends PassportStrategy(
  LocalPassportStrategy,
  'test-someone-else',
) {
  validate() {
    return { id: 'someone-else' };
  }
}

/** A strategy of the app's own that signs in a user with no id. */
@Injectable()
class NoIdStrategy extends PassportStrategy(
  LocalPassportStrategy,
  'test-no-id',
) {
  validate() {
    return { name: 'no id' };
  }
}

/** A strategy of the app's own that fails with something other than a 401. */
@Injectable()
class BrokenStrategy extends PassportStrategy(
  LocalPassportStrategy,
  'test-broken',
) {
  validate(): never {
    throw new InternalServerErrorException('broken');
  }
}

@Injectable()
class ShutJwtGuard extends AuthGuard('jwt', { canDisable: false }) {}
@Injectable()
class SomeoneElseGuard extends AuthGuard('test-someone-else') {}
@Injectable()
class NoIdGuard extends AuthGuard('test-no-id') {}
@Injectable()
class BrokenGuard extends AuthGuard('test-broken', { canDisable: true }) {}

/** A JWT guard that reads the request from a message's own payload. */
@Injectable()
class MessageJwtGuard extends JwtGuard {
  getRequest(context: ExecutionContextHost) {
    return context.switchToRpc().getData();
  }
}

const who = (user?: AuthenticatedUserInterface) => ({ id: user?.id ?? null });

@Controller('shut')
class ShutRoutes {
  @AuthPublic()
  @UseGuards(ShutJwtGuard)
  @Get('public')
  open(@AuthUser() user?: AuthenticatedUserInterface) {
    return who(user);
  }
}

@Controller('public-controller')
@AuthPublic()
@UseGuards(JwtGuard)
class PublicControllerRoutes {
  @Get('unmarked')
  unmarked(@AuthUser() user?: AuthenticatedUserInterface) {
    return who(user);
  }

  @AuthPublic({ optional: true })
  @Get('optional')
  optional(@AuthUser() user?: AuthenticatedUserInterface) {
    return who(user);
  }
}

@Controller('optional-controller')
@AuthPublic({ optional: true })
@UseGuards(JwtGuard)
class OptionalControllerRoutes {
  @Get('unmarked')
  unmarked(@AuthUser() user?: AuthenticatedUserInterface) {
    return who(user);
  }

  @AuthPublic()
  @Get('public')
  open(@AuthUser() user?: AuthenticatedUserInterface) {
    return who(user);
  }

  @UseGuards(BrokenGuard)
  @Post('broken')
  broken(@AuthUser() user?: AuthenticatedUserInterface) {
    return who(user);
  }

  @UseGuards(SomeoneElseGuard)
  @Post('someone-else')
  someoneElse(@AuthUser() user?: AuthenticatedUserInterface) {
    return who(user);
  }
}

@Controller('guarded')
@UseGuards(JwtGuard)
class GuardedRoutes {
  @UseGuards(SomeoneElseGuard)
  @Post('someone-else')
  someoneElse(@AuthUser() user?: AuthenticatedUserInterface) {
    return who(user);
  }

  @UseGuards(NoIdGuard)
  @Post('no-id')
  noId(@AuthUser() user?: AuthenticatedUserInterface) {
    return who(user);
  }

  // A later guard of the app's own sets request.user to someone else.
  @UseGuards(RequestUserOnlyGuardFixture)
  @Get('request-user')
  requestUser(@AuthUser() user?: AuthenticatedUserInterface) {
    return who(user);
  }

  @Get('ctx')
  ctx(@Ctx() ctx: PlainLiteralObject) {
    return { same: getLastSubjectLookupCtx() === ctx };
  }
}

const start = async (guards?: GuardsPolicySettingsInterface) => {
  const moduleRef = await Test.createTestingModule({
    imports: [
      CqrsModule,
      UserModuleFixture,
      AuthenticationModule.forRoot({
        appGuard: false,
        settings: {
          jwt: {
            access: { secret: ACCESS, signOptions: { expiresIn: '1h' } },
            refresh: {
              secret: 'b'.repeat(32),
              signOptions: { expiresIn: '7d' },
            },
          },
          strategies: { jwt: {} },
          guards,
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
    controllers: [
      ShutRoutes,
      PublicControllerRoutes,
      OptionalControllerRoutes,
      GuardedRoutes,
    ],
    providers: [
      SomeoneElseStrategy,
      NoIdStrategy,
      BrokenStrategy,
      ShutJwtGuard,
      SomeoneElseGuard,
      NoIdGuard,
      BrokenGuard,
      MessageJwtGuard,
    ],
  }).compile();
  const app = moduleRef.createNestApplication();
  await app.init();
  return app;
};

// The guards through the real module, the real JWT strategy and real
// Passport.
describe('guards (e2e)', () => {
  let app: INestApplication;
  const http = () => supertest(app.getHttpServer());

  afterEach(async () => {
    await app.close();
  });

  describe('a guard built without canDisable', () => {
    it.for<{ name: string; guards?: GuardsPolicySettingsInterface }>([
      { name: 'by default' },
      { name: 'with guards turned off', guards: { enable: false } },
      { name: 'with a disable callback', guards: { disable: () => true } },
    ])('authenticates a public route $name', ({ guards }, ctx) =>
      covers('AUTHN-SEC-031', async (_ctx: unknown) => {
        app = await start(guards);

        await http().get('/shut/public').expect(401);
        await http()
          .get('/shut/public')
          .set('Authorization', bearer())
          .expect(200, { id: FIXTURE_USER.id });
      })(ctx),
    );
  });

  describe('marks', () => {
    beforeEach(async () => {
      app = await start();
    });

    it(
      'opens each route of a public controller, signing nobody in',
      covers(['AUTHN-SEC-033', 'AUTHN-SEC-032'], async () => {
        await http()
          .get('/public-controller/unmarked')
          .expect(200, { id: null });
        await http()
          .get('/public-controller/unmarked')
          .set('Authorization', bearer())
          .expect(200, { id: null });
      }),
    );

    it(
      'lets a route’s own mark win over its controller’s',
      covers('AUTHN-SEC-033', async () => {
        await http()
          .get('/public-controller/optional')
          .set('Authorization', bearer())
          .expect(200, { id: FIXTURE_USER.id });
      }),
    );

    it(
      'lets a route’s plain @AuthPublic() turn off its controller’s optional',
      covers('AUTHN-SEC-037', async () => {
        await http()
          .get('/optional-controller/unmarked')
          .set('Authorization', bearer())
          .expect(200, { id: FIXTURE_USER.id });
        await http()
          .get('/optional-controller/public')
          .set('Authorization', bearer())
          .expect(200, { id: null });
      }),
    );

    it(
      'fails an optional route on an error that is not a 401',
      covers('AUTHN-SEC-036', async () => {
        const { status } = await http()
          .post('/optional-controller/broken')
          .send(CREDENTIALS);

        expect(status).toBe(500);
      }),
    );
  });

  describe('two guards on one call', () => {
    beforeEach(async () => {
      app = await start();
    });

    it.for<{ name: string; path: string }>([
      { name: 'authenticates someone else', path: '/guarded/someone-else' },
      { name: 'signs in a user with no id', path: '/guarded/no-id' },
      {
        name: 'authenticates someone else, on an optional route',
        path: '/optional-controller/someone-else',
      },
    ])('refuses the call when the second $name', ({ path }, ctx) =>
      covers('AUTHN-SEC-042', async (_ctx: unknown) => {
        const { status, body } = await http()
          .post(path)
          .set('Authorization', bearer())
          .send(CREDENTIALS);

        expect({ status, errorCode: body.errorCode }).toEqual({
          status: 401,
          errorCode: 'AUTH_USER_CONFLICT_ERROR',
        });
      })(ctx),
    );

    it(
      'hands the handler the user the guard signed in, not request.user',
      covers('AUTHN-SEC-043', async () => {
        await http()
          .get('/guarded/request-user')
          .set('Authorization', bearer())
          .expect(200, { id: FIXTURE_USER.id });
        expect(OWN_GUARD_USER.id).not.toEqual(FIXTURE_USER.id);
      }),
    );

    it(
      'looks the user up with the call’s own context',
      covers('AUTHN-SEC-019', async () => {
        await http()
          .get('/guarded/ctx')
          .set('Authorization', bearer())
          .expect(200, { same: true });
      }),
    );
  });

  describe('off HTTP', () => {
    beforeEach(async () => {
      app = await start();
    });

    it(
      'authenticates the request a guard’s getRequest returns',
      covers('AUTHN-SEC-039', async () => {
        const message: { headers: object; user?: object } = {
          headers: { authorization: bearer() },
        };
        const context = new ExecutionContextHost(
          [message, {}],
          GuardedRoutes,
          GuardedRoutes.prototype.requestUser,
        );
        context.setType('rpc');

        await expect(
          app.get(MessageJwtGuard).canActivate(context),
        ).resolves.toBe(true);
        expect(message.user).toEqual(
          expect.objectContaining({ id: FIXTURE_USER.id }),
        );
      }),
    );
  });
});
