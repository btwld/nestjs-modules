import { covers } from '@tsyche/assurance-ledger/covers';
import { Expose, Transform } from 'class-transformer';
import { Observable, map } from 'rxjs';
import supertest from 'supertest';

import {
  type CallHandler,
  ClassSerializerInterceptor,
  Controller,
  Get,
  type INestApplication,
  Injectable,
  Module,
  type NestInterceptor,
  type Provider,
  Scope,
  type Type,
} from '@nestjs/common';
import { APP_INTERCEPTOR, Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';

import { CoreModule } from '@bitwild/nestjs-core';

import { type AccessControlOptions } from '../../../access-control.module-definition.js';
import { AccessControlModule } from '../../../access-control.module.js';
import { AccessControlException } from '../../../domain/exceptions/access-control.exception.js';
import { AccessControlReadOne } from '../../decorators/access-control-read-one.decorator.js';

class PersonFixture {
  constructor(
    public name = 'Ada',
    public ssn = '123',
  ) {}
}

class ExposingPersonFixture {
  name = 'Ada';
  ssn = '123';

  @Expose()
  get profile() {
    return { city: 'Oslo', ssn: '123' };
  }

  @Expose()
  contact() {
    return { city: 'Oslo', ssn: '123' };
  }

  /** What a getter would compute, from the fields the caller may read. */
  @Expose()
  @Transform(({ obj }) => `${obj.name} ${obj.ssn ?? '(hidden)'}`)
  label?: string;
}

@Injectable()
class OwnSerializerFixture extends ClassSerializerInterceptor {
  constructor(reflector: Reflector) {
    super(reflector);
  }
}

/** Not a class serializer: renames `ssn`, as `@Expose({ name })` would. */
@Injectable()
class RenamingSerializerFixture implements NestInterceptor {
  intercept(_context: unknown, next: CallHandler): Observable<unknown> {
    return next
      .handle()
      .pipe(
        map((data: unknown) =>
          data instanceof PersonFixture
            ? { name: data.name, socialSecurity: data.ssn }
            : data,
        ),
      );
  }
}

const globally = (
  useClass: Type<NestInterceptor>,
  scope?: Scope,
): Provider => ({
  provide: APP_INTERCEPTOR,
  useClass,
  scope,
});

@Controller('person')
class PersonControllerFixture {
  @Get()
  @AccessControlReadOne('person')
  one() {
    return new PersonFixture();
  }

  @Get('exposed')
  @AccessControlReadOne('person')
  exposed() {
    return new ExposingPersonFixture();
  }
}

type Placement =
  | 'root'
  | 'before'
  | 'after'
  | 'main.ts'
  | 'subclass-after'
  | 'request-scoped'
  | 'custom-after';

/** Starts an app with a global serializer placed as given, then reads a person. */
async function startWith(
  placement: Placement,
  options: Pick<AccessControlOptions, 'appFilter'> = {},
  denied = 'ssn',
) {
  const accessControl = AccessControlModule.forRoot({
    ...options,
    settings: {
      grants: {
        'role:clerk': [
          { action: 'read', subject: 'person' },
          {
            action: 'read',
            subject: 'person',
            fields: [denied],
            inverted: true,
          },
        ],
      },
    },
    actorResolver: {
      actorFor: async () => ({ kind: 'role', roles: ['clerk'] }),
    },
  });

  @Module({ providers: [globally(ClassSerializerInterceptor)] })
  class SerializerModule {}

  @Module({ providers: [globally(OwnSerializerFixture)] })
  class OwnSerializerModule {}

  @Module({ providers: [globally(RenamingSerializerFixture)] })
  class RenamingModule {}

  const imports = {
    root: [accessControl],
    before: [SerializerModule, accessControl],
    after: [accessControl, SerializerModule],
    'main.ts': [accessControl],
    'subclass-after': [accessControl, OwnSerializerModule],
    'request-scoped': [accessControl],
    'custom-after': [accessControl, RenamingModule],
  }[placement];
  const providers = {
    root: [globally(ClassSerializerInterceptor)],
    'request-scoped': [globally(ClassSerializerInterceptor, Scope.REQUEST)],
  };

  const moduleRef = await Test.createTestingModule({
    imports: [CoreModule.forRoot({}), ...imports],
    controllers: [PersonControllerFixture],
    providers:
      placement === 'root' || placement === 'request-scoped'
        ? providers[placement]
        : [],
  }).compile();
  const app: INestApplication = moduleRef.createNestApplication();

  if (placement === 'main.ts') {
    app.useGlobalInterceptors(
      new ClassSerializerInterceptor(app.get(Reflector)),
    );
  }

  return app;
}

describe('a global serializer and the access control filter (e2e)', () => {
  let app: INestApplication | undefined;

  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  it.for<{ placement: Placement; where: string }>([
    { placement: 'root', where: 'in the root’s providers' },
    { placement: 'before', where: 'in a module imported before' },
  ])(
    'starts with a class serializer $where, the filter running first',
    ({ placement }, ctx) =>
      covers(['ACCESS-SEC-035', 'ACCESS-OPT-006'], async (_ctx: unknown) => {
        app = await startWith(placement);
        await app.init();

        await supertest(app.getHttpServer())
          .get('/person')
          .expect(200, { name: 'Ada' });
      })(ctx),
  );

  it(
    'gives the class serializer no exposed getter or method, only what a transform reads',
    covers('ACCESS-SEC-031', async () => {
      app = await startWith('root');
      await app.init();

      await supertest(app.getHttpServer())
        .get('/person/exposed')
        .expect(200, { name: 'Ada', label: 'Ada (hidden)' });
    }),
  );

  it.for<Placement>(['after', 'main.ts', 'subclass-after'])(
    'refuses to start with a class serializer that would run before the filter: %s',
    (placement, ctx) =>
      covers(['ACCESS-SEC-035', 'ACCESS-OPT-006'], async (_ctx: unknown) => {
        app = await startWith(placement);

        await expect(app.init()).rejects.toThrow(
          expect.objectContaining({
            constructor: AccessControlException,
            fault: 'usage',
            message:
              'ClassSerializerInterceptor would run before the access control filter: register it in your root module’s providers instead',
          }),
        );
      })(ctx),
  );

  it(
    'refuses to start with a request-scoped class serializer, saying it must be static',
    covers('ACCESS-SEC-035', async () => {
      app = await startWith('request-scoped');

      await expect(app.init()).rejects.toThrow(
        expect.objectContaining({
          constructor: AccessControlException,
          fault: 'usage',
          message:
            'ClassSerializerInterceptor must not be request-scoped: register it as a static APP_INTERCEPTOR in your root module’s providers',
        }),
      );
    }),
  );

  it(
    'starts without the check when the module registers no filter',
    covers('ACCESS-SEC-035', async () => {
      app = await startWith('after', { appFilter: false });

      await expect(app.init()).resolves.toBe(app);
    }),
  );

  // Not a class serializer, so not refused: it runs first, and rules must
  // name what it produces.
  it(
    'lets another serializer imported after the module run first',
    covers(['ACCESS-SEC-035', 'ACCESS-OPT-006'], async () => {
      app = await startWith('custom-after', {}, 'socialSecurity');
      await app.init();

      await supertest(app.getHttpServer())
        .get('/person')
        .expect(200, { name: 'Ada' });
    }),
  );
});
