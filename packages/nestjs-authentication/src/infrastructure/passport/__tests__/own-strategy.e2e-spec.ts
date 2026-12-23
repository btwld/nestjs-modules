import { covers } from '@tsyche/assurance-ledger/covers';
import { sign } from 'jsonwebtoken';
import { ExtractJwt } from 'passport-jwt';
import supertest from 'supertest';

import {
  Controller,
  Get,
  Inject,
  Injectable,
  type INestApplication,
  UseGuards,
} from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';

import { mockPasswordPortSettings } from '../../../__tests__/fixtures/ports/mock-password-port.provider.js';
import { mockUserPortSettings } from '../../../__tests__/fixtures/ports/mock-user-port.provider.js';
import {
  stubOtpPortSettings,
  stubRecoveryNotificationPortSettings,
  stubVerifyNotificationPortSettings,
} from '../../../__tests__/fixtures/ports/stub-unused-ports.fixture.js';
import { AUTHENTICATION_JWT_PORT_TOKEN } from '../../../authentication.constants.js';
import { AuthenticationModule } from '../../../authentication.module.js';
import { type AuthenticatedUserInterface } from '../../../domain/interfaces/authenticated-user.interface.js';
import { JwtPort } from '../../../domain/ports/jwt.port.js';
import { AuthGuard } from '../../auth.guard.js';
import { AuthUser } from '../../decorators/auth-user.decorator.js';
import { JwtPassportStrategy } from '../jwt-passport.strategy.js';
import { PassportStrategyFactory } from '../passport-strategy.factory.js';
import { createVerifyTokenCallback } from '../utils/create-verify-token-callback.util.js';

const ACCESS = 'a'.repeat(32);

/** A JWT strategy of the app's own, from the module's building blocks. */
@Injectable()
class AppJwtStrategy extends PassportStrategyFactory<JwtPassportStrategy>(
  JwtPassportStrategy,
  'app-jwt',
) {
  constructor(@Inject(AUTHENTICATION_JWT_PORT_TOKEN) jwtPort: JwtPort) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      verifyToken: createVerifyTokenCallback(jwtPort, 'access'),
    });
  }

  validate(payload: { sub: string }) {
    return { id: `app:${payload.sub}` };
  }
}

@Injectable()
class AppJwtGuard extends AuthGuard('app-jwt') {}

@Controller('app')
class AppRoutes {
  @UseGuards(AppJwtGuard)
  @Get('me')
  me(@AuthUser() user?: AuthenticatedUserInterface) {
    return { id: user?.id ?? null };
  }
}

describe('a JWT strategy built from the building blocks (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        CqrsModule,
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
      controllers: [AppRoutes],
      providers: [AppJwtStrategy, AppJwtGuard],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it(
    'signs a caller in through the module’s token verification',
    covers('AUTHN-FEAT-023', async () => {
      const token = sign({ sub: 'someone', token_use: 'access' }, ACCESS);

      await supertest(app.getHttpServer())
        .get('/app/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200, { id: 'app:someone' });
    }),
  );

  it(
    'refuses a caller with no token, or a token the module does not verify',
    covers('AUTHN-FEAT-023', async () => {
      await supertest(app.getHttpServer()).get('/app/me').expect(401);
      await supertest(app.getHttpServer())
        .get('/app/me')
        .set(
          'Authorization',
          `Bearer ${sign({ sub: 'someone', token_use: 'refresh' }, ACCESS)}`,
        )
        .expect(401);
    }),
  );
});
