import { covers } from '@tsyche/assurance-ledger/covers';
import { sign } from 'jsonwebtoken';
import supertest from 'supertest';

import { type INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import {
  CHANGING_USER_SUBJECT,
  FIXTURE_USER,
  setChangingUserState,
} from '../../../../__tests__/fixtures/user.module.fixture.js';

import { AppModuleFixture } from './fixtures/app.module.fixture.js';

describe('RefreshController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModuleFixture],
    }).compile();

    app = moduleFixture.createNestApplication();

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('POST /token/refresh', () => {
    it(
      'should return 201 with new tokens when refresh token is valid',
      covers('AUTHN-FEAT-006', async () => {
        const refreshToken = sign(
          { sub: FIXTURE_USER.id, token_use: 'refresh' },
          'test-refresh-secret',
        );

        await supertest(app.getHttpServer())
          .post('/token/refresh')
          .send({ refreshToken })
          .then((response) => {
            expect(response.status).toBe(201);
            expect(response.body.accessToken).toBeDefined();
            expect(response.body.refreshToken).toBeDefined();
          });
      }),
    );

    it(
      'should return 401 when refresh token is invalid',
      covers(['AUTHN-SEC-022', 'AUTHN-SEC-031'], async () => {
        await supertest(app.getHttpServer())
          .post('/token/refresh')
          .send({ refreshToken: 'invalid.jwt.token' })
          .expect(401);
      }),
    );

    it(
      'should return 401 when refresh token is signed with wrong secret',
      covers(['AUTHN-SEC-017', 'AUTHN-SEC-022'], async () => {
        const wrongToken = sign(
          { sub: FIXTURE_USER.id, token_use: 'refresh' },
          'wrong-secret',
        );

        await supertest(app.getHttpServer())
          .post('/token/refresh')
          .send({ refreshToken: wrongToken })
          .expect(401);
      }),
    );

    // Nothing revokes a refresh token; the user lookup on every refresh is
    // what stops one once its user is turned off or removed.
    it.for<{ name: string; state: 'inactive' | 'removed' }>([
      { name: 'turned off', state: 'inactive' },
      { name: 'removed', state: 'removed' },
    ])(
      'should refuse a refresh token issued before its user was $name',
      ({ state }, ctx) =>
        covers('AUTHN-SEC-023', async (_ctx: unknown) => {
          setChangingUserState('active');
          const signedIn = await supertest(app.getHttpServer())
            .post('/token/refresh')
            .send({
              refreshToken: sign(
                { sub: CHANGING_USER_SUBJECT, token_use: 'refresh' },
                'test-refresh-secret',
              ),
            });
          expect(signedIn.status).toBe(201);
          const issued: unknown = signedIn.body.refreshToken;
          expect(typeof issued).toBe('string');

          setChangingUserState(state);
          try {
            await supertest(app.getHttpServer())
              .post('/token/refresh')
              .send({ refreshToken: issued })
              .expect(401);
          } finally {
            setChangingUserState('active');
          }
        })(ctx),
    );

    // Every cause gets the one body.
    it(
      'should send the same refusal for every cause',
      covers(['AUTHN-SEC-022', 'AUTHN-SEC-018'], async () => {
        const past = Math.floor(Date.now() / 1000) - 60;
        const causes: string[] = [
          'invalid.jwt.token',
          sign({ sub: FIXTURE_USER.id, token_use: 'refresh' }, 'wrong-secret'),
          sign(
            {
              sub: FIXTURE_USER.id,
              token_use: 'refresh',
              iat: past - 60,
              exp: past,
            },
            'test-refresh-secret',
          ),
          sign(
            { sub: FIXTURE_USER.id, token_use: 'access' },
            'test-refresh-secret',
          ),
          sign(
            { sub: CHANGING_USER_SUBJECT, token_use: 'refresh' },
            'test-refresh-secret',
          ),
        ];
        setChangingUserState('inactive');

        try {
          const sent = await Promise.all(
            causes.map((refreshToken) =>
              supertest(app.getHttpServer())
                .post('/token/refresh')
                .send({ refreshToken })
                .then(({ status, body }) => ({ status, body })),
            ),
          );

          expect(sent[0]).toEqual({
            status: 401,
            body: {
              statusCode: 401,
              message: expect.any(String),
              errorCode: 'AUTH_REFRESH_NOT_AUTHORIZED_ERROR',
              error: 'Unauthorized',
            },
          });
          sent.forEach((each) => expect(each).toEqual(sent[0]));
        } finally {
          setChangingUserState('active');
        }
      }),
    );
  });
});
