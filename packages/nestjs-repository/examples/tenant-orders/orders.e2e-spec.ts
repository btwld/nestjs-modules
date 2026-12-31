import request from 'supertest';

import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { AppModule } from './app.module.js';

describe('orders of two tenants', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    // Stands in for authentication: sign the user in as your app does.
    app.use(
      (
        req: { headers: Record<string, string>; user?: object },
        _res: unknown,
        next: () => void,
      ) => {
        if ('x-test-tenant' in req.headers) {
          req.user = { tenantId: req.headers['x-test-tenant'] };
        }
        next();
      },
    );
    await app.init();
  });

  afterEach(() => app.close());

  it('keeps each tenant to its own rows', async () => {
    const http = () => request(app.getHttpServer());
    const { body: order } = await http()
      .post('/orders')
      .set('x-test-tenant', 'acme')
      .send({ number: 'A-1' })
      .expect(201);
    expect(order.tenantId).toBe('acme');

    const theirs = await http().get('/orders').set('x-test-tenant', 'globex');
    expect(theirs.body).toEqual([]);

    await http()
      .patch(`/orders/${order.id}`)
      .set('x-test-tenant', 'globex')
      .send({ number: 'stolen' })
      .expect(404);

    const mine = await http().get('/orders').set('x-test-tenant', 'acme');
    expect(mine.body).toEqual([order]);
  });

  it('refuses a request with no tenant, or an empty one', async () => {
    const http = () => request(app.getHttpServer());
    await http().get('/orders').expect(403);
    await http().get('/orders').set('x-test-tenant', '').expect(403);
    // Refused for the missing tenant, before the body is checked.
    await http().post('/orders').send({}).expect(403);
  });

  it('takes only an order number from the body', async () => {
    const post = (body: object) =>
      request(app.getHttpServer())
        .post('/orders')
        .set('x-test-tenant', 'acme')
        .send(body);
    await post({}).expect(400);
    await post({ number: 5 }).expect(400);

    const { body: order } = await post({ number: 'A-1', tenantId: 'globex' });
    expect(order.tenantId).toBe('acme');
  });
});
