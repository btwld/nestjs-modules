import { covers } from '@tsyche/assurance-ledger/covers';
import { decode } from 'jsonwebtoken';
import supertest from 'supertest';

import { type INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import { PasswordValidationService } from '@concepta/nestjs-password';

import { LocalService } from '../../../../application/services/local/local.service.js';
import { LocalInvalidCredentialsException } from '../exceptions/local-invalid-credentials.exception.js';

import { AppModuleFixture } from './fixtures/app.module.fixture.js';
import {
  LOGIN_SUCCESS,
  STORE_DOWN_USERNAME,
  USER_INACTIVE,
  USER_SUCCESS,
} from './fixtures/constants.js';
import { LocalControllerFixture } from './fixtures/local.controller.fixture.js';

describe('AuthLocalController (e2e)', () => {
  let app: INestApplication;
  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModuleFixture],
      controllers: [LocalControllerFixture],
    })
      .overrideProvider(PasswordValidationService)
      .useValue({
        validate: () => {
          return true;
        },
      })
      .compile();
    app = moduleFixture.createNestApplication();

    await app.init();
  });

  it(
    'POST auth/login success',
    covers(['AUTHN-SEC-006', 'AUTHN-FEAT-004'], async () => {
      await supertest(app.getHttpServer())
        .post('/auth/login')
        .send(LOGIN_SUCCESS)
        .then((response) => {
          expect(response.body.accessToken).toBeDefined();
          expect(response.body.refreshToken).toBeDefined();
          expect(response.status).toBe(201);
        });
    }),
  );

  it(
    'POST auth/login signs in the user the user port returned',
    covers('AUTHN-SEC-006', async () => {
      const { body } = await supertest(app.getHttpServer())
        .post('/auth/login')
        .send(LOGIN_SUCCESS)
        .expect(201);
      const claims = decode(body.accessToken);

      expect(typeof claims === 'object' ? claims?.sub : undefined).toEqual(
        USER_SUCCESS.id,
      );
    }),
  );

  // The failing-store username shows what runs first: a lookup would be a
  // 500.
  it.for<{
    name: string;
    password: unknown;
    id: 'AUTHN-SEC-001' | 'AUTHN-SEC-002';
    status: number;
  }>([
    {
      name: 'a body loginSchema refuses',
      password: 12345,
      id: 'AUTHN-SEC-001',
      status: 400,
    },
    {
      name: 'an empty password',
      password: '',
      id: 'AUTHN-SEC-002',
      status: 401,
    },
  ])(
    'POST auth/login refuses $name before any user is looked up',
    ({ password, id, status }, ctx) =>
      covers(id, async (_ctx: unknown) => {
        await supertest(app.getHttpServer())
          .post('/auth/login')
          .send({ username: STORE_DOWN_USERNAME, password })
          .expect(status);
      })(ctx),
  );

  it(
    'POST auth/login refuses a body loginSchema refuses with its own code',
    covers('AUTHN-SEC-001', async () => {
      const { body } = await supertest(app.getHttpServer())
        .post('/auth/login')
        .send({ username: STORE_DOWN_USERNAME, password: 12345 })
        .expect(400);

      expect(body.errorCode).toEqual('AUTH_LOCAL_INVALID_LOGIN_DATA_ERROR');
    }),
  );

  // A failing user store is a 500 whose body says nothing of the cause.
  it(
    'POST auth/login with a failing user lookup',
    covers('AUTHN-SEC-007', async () => {
      const { status, body } = await supertest(app.getHttpServer())
        .post('/auth/login')
        .send({ username: STORE_DOWN_USERNAME, password: 'any_password' });

      expect({ status, body }).toEqual({
        status: 500,
        body: {
          statusCode: 500,
          message: expect.any(String),
          errorCode: 'AUTH_LOCAL_ERROR',
          error: 'Internal Server Error',
        },
      });
      expect(JSON.stringify(body)).not.toMatch(
        /store|db\.internal|store_down_username/,
      );
    }),
  );

  it(
    'POST auth/login username not found',
    covers('AUTHN-SEC-003', async () => {
      await supertest(app.getHttpServer())
        .post('/auth/login')
        .send({
          ...LOGIN_SUCCESS,
          username: 'no_user',
        })
        .then((response) => {
          expect(response.body.message).toBe(
            'The provided username or password is incorrect. Please try again.',
          );
          expect(response.status).toBe(401);
        });
    }),
  );

  it(
    'POST auth/login sends the same response for every refused cause',
    covers(['AUTHN-SEC-003', 'AUTHN-SEC-004', 'AUTHN-SEC-005'], async () => {
      const signIn = (username: string, password: string) =>
        supertest(app.getHttpServer())
          .post('/auth/login')
          .send({ username, password })
          .then(({ status, body }) => ({ status, body }));

      const unknown = await signIn('no_user', LOGIN_SUCCESS.password);
      const inactive = await signIn(
        USER_INACTIVE.username,
        LOGIN_SUCCESS.password,
      );
      const wrong = await signIn(LOGIN_SUCCESS.username, 'wrong_password');

      expect(unknown).toEqual({
        status: 401,
        body: {
          statusCode: 401,
          message:
            'The provided username or password is incorrect. Please try again.',
          errorCode: 'AUTH_LOCAL_INVALID_CREDENTIALS_ERROR',
          error: 'Unauthorized',
        },
      });
      expect(inactive).toEqual(unknown);
      expect(wrong).toEqual(unknown);
    }),
  );

  it('POST auth/login username not found with custom message', async () => {
    const validateUserService = app.get(LocalService);

    vi.spyOn(validateUserService, 'validateUser').mockImplementationOnce(() => {
      throw new LocalInvalidCredentialsException({
        safeMessage: 'Custom invalid credentials message',
      });
    });

    await supertest(app.getHttpServer())
      .post('/auth/login')
      .send({
        ...LOGIN_SUCCESS,
        username: 'no_user',
      })
      .then((response) => {
        expect(response.body.message).toBe(
          'Custom invalid credentials message',
        );
        expect(response.status).toBe(401);
      });
  });

  // Refused before the strategy runs, with the module's own code, as every
  // other sign-in refusal is.
  it.for([
    { name: 'an empty password', body: { ...LOGIN_SUCCESS, password: '' } },
    { name: 'an empty username', body: { ...LOGIN_SUCCESS, username: '' } },
    { name: 'no password', body: { username: LOGIN_SUCCESS.username } },
    { name: 'no username', body: { password: LOGIN_SUCCESS.password } },
  ])('POST auth/login with $name', ({ body: sent }, ctx) =>
    covers('AUTHN-SEC-002', async (_ctx: unknown) => {
      const { status, body } = await supertest(app.getHttpServer())
        .post('/auth/login')
        .send(sent);

      expect({ status, body }).toEqual({
        status: 401,
        body: {
          statusCode: 401,
          message: 'Unauthorized',
          errorCode: 'AUTH_LOCAL_UNAUTHORIZED_ERROR',
          error: 'Unauthorized',
        },
      });
    })(ctx),
  );

  it(
    'POST auth/login numeric username',
    covers('AUTHN-SEC-001', async () => {
      await supertest(app.getHttpServer())
        .post('/auth/login')
        .send({
          ...LOGIN_SUCCESS,
          username: 999,
        })
        .then((response) => {
          expect(response.body.message).toBe(
            'The login data provided is invalid.',
          );
          expect(response.status).toBe(400);
        });
    }),
  );

  it(
    'POST auth/login numeric password',
    covers('AUTHN-SEC-001', async () => {
      await supertest(app.getHttpServer())
        .post('/auth/login')
        .send({
          ...LOGIN_SUCCESS,
          password: 999,
        })
        .then((response) => {
          expect(response.body.message).toBe(
            'The login data provided is invalid.',
          );
          expect(response.status).toBe(400);
        });
    }),
  );
});
