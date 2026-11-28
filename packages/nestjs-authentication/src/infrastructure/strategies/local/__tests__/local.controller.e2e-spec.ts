import supertest from 'supertest';

import { type INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import { PasswordValidationService } from '@concepta/nestjs-password';

import { LocalService } from '../../../../application/services/local/local.service.js';
import { covers } from '../../../../manifest.covers.js';
import { LocalInvalidCredentialsException } from '../exceptions/local-invalid-credentials.exception.js';

import { AppModuleFixture } from './fixtures/app.module.fixture.js';
import { LOGIN_SUCCESS, USER_INACTIVE } from './fixtures/constants.js';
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

  it(
    'POST auth/login empty password',
    covers('AUTHN-SEC-002', async () => {
      await supertest(app.getHttpServer())
        .post('/auth/login')
        .send({
          ...LOGIN_SUCCESS,
          password: '',
        })
        .then((response) => {
          expect(response.body.message).toBe('Unauthorized');
          expect(response.status).toBe(401);
        });
    }),
  );

  it(
    'POST auth/login empty username',
    covers('AUTHN-SEC-002', async () => {
      await supertest(app.getHttpServer())
        .post('/auth/login')
        .send({
          ...LOGIN_SUCCESS,
          username: '',
        })
        .then((response) => {
          expect(response.body.message).toBe('Unauthorized');
          expect(response.status).toBe(401);
        });
    }),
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
