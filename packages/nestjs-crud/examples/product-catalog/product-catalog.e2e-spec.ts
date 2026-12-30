import request from 'supertest';

import { ForbiddenException, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { ActionEnum, AppContextHost, Operation } from '@bitwild/nestjs-core';
import { type CrudContextInterface } from '@bitwild/nestjs-crud';

import { AppModule } from './app.module.js';
import { CatalogPolicy } from './catalog.policy.js';

describe('a product catalog', () => {
  let app: INestApplication;
  let lamps: string;
  let desk: { id: string; version: number };

  const STAFF = { 'X-Roles': 'staff' };
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();

    const category = await http()
      .post('/categories')
      .set(STAFF)
      .send({ name: ' Lamps ' })
      .expect(201);
    lamps = category.body.id;

    const product = await http()
      .post('/products')
      .set(STAFF)
      .send({ name: 'Desk lamp', price: 4500, cost: 2100, categoryId: lamps })
      .expect(201);
    desk = product.body;
  });

  afterEach(() => app.close());

  const addFloorLamp = () =>
    http()
      .post('/products/bulk')
      .set(STAFF)
      .send({
        bulk: [
          { name: 'Floor lamp', price: 9900, cost: 5000, categoryId: lamps },
        ],
      });

  it('anyone lists products, by name, with their category', async () => {
    await addFloorLamp().expect(201);

    const { body } = await http().get('/products').expect(200);

    expect(body).toEqual({
      data: [
        {
          id: desk.id,
          name: 'Desk lamp',
          price: 4500,
          categoryId: lamps,
          category: { id: lamps, name: 'Lamps' },
          version: 1,
        },
        {
          id: expect.any(String),
          name: 'Floor lamp',
          price: 9900,
          categoryId: lamps,
          category: { id: lamps, name: 'Lamps' },
          version: 1,
        },
      ],
      count: 2,
      total: 2,
      page: 1,
      pageCount: 1,
      limit: 20,
    });
  });

  it('a customer filters, sorts and pages by public fields', async () => {
    await addFloorLamp().expect(201);
    const names = async (query: string) => {
      const { body } = await http().get(`/products?${query}`).expect(200);
      return body.data.map(({ name }: { name: string }) => name);
    };

    expect(await names('filter=price||$gt||5000')).toEqual(['Floor lamp']);
    expect(await names('sort=price,DESC')).toEqual(['Floor lamp', 'Desk lamp']);
    expect(await names('limit=1&page=2')).toEqual(['Floor lamp']);
    expect(await names('filter=category.name||$eq||Lamps')).toHaveLength(2);
    expect(await names('filter=category.name||$eq||Desks')).toEqual([]);
  });

  it('a customer sorts products by their category', async () => {
    const { body: chairs } = await http()
      .post('/categories')
      .set(STAFF)
      .send({ name: 'Chairs' })
      .expect(201);
    await http()
      .post('/products')
      .set(STAFF)
      .send({ name: 'Stool', price: 1, cost: 1, categoryId: chairs.id })
      .expect(201);

    const { body } = await http()
      .get('/products?sort=category.name,ASC')
      .expect(200);

    expect(body.data.map(({ name }: { name: string }) => name)).toEqual([
      'Stool',
      'Desk lamp',
    ]);
  });

  it('what is public of one entity is not public of another', async () => {
    await http().get('/categories?filter=name||$eq||Lamps').expect(200);
    await http().get('/categories?filter=price||$eq||1').expect(403);
  });

  it('an entity the policy does not list is closed to customers', () => {
    const host = () => new AppContextHost();
    const check = (entity: string) => () =>
      new CatalogPolicy().check({
        ctx: Object.assign<AppContextHost, CrudContextInterface>(host(), {
          entity,
          operation: Operation.List,
          action: ActionEnum.READ,
          params: {},
          options: {},
          query: {
            fields: [],
            search: undefined,
            filter: [],
            or: [],
            sort: [],
            limit: undefined,
            offset: undefined,
            page: undefined,
            includeDeleted: undefined,
          },
        }),
      });

    expect(check('supplier')).toThrow(ForbiddenException);
    expect(check('product')).not.toThrow();
  });

  it('a list sorts by a column it does not return', async () => {
    await addFloorLamp().expect(201);
    const prices = async (query: string, headers = {}) => {
      const { body } = await http()
        .get(`/products?${query}`)
        .set(headers)
        .expect(200);
      expect(body.data[0]).not.toHaveProperty('name');
      expect(body.data[0]).not.toHaveProperty('cost');
      return body.data.map(({ price }: { price: number }) => price);
    };

    // By name, the route's own order.
    expect(await prices('select=price')).toEqual([4500, 9900]);
    // By the cost, which the route excludes.
    expect(await prices('select=price&sort=cost,DESC', STAFF)).toEqual([
      9900, 4500,
    ]);
  });

  it('a customer may select some fields', async () => {
    const { body } = await http().get('/products?select=name').expect(200);

    expect(body.data).toEqual([
      {
        id: desk.id,
        name: 'Desk lamp',
        category: { id: lamps, name: 'Lamps' },
      },
    ]);
  });

  it.each([
    'filter=cost||$lt||3000',
    'or=cost||$lt||3000',
    'sort=cost,ASC',
    `s=${encodeURIComponent('{"cost":2100}')}`,
    'includeDeleted=1',
  ])('a customer may not ask for %s', async (query) => {
    await http().get(`/products?${query}`).expect(403);
    await http().get(`/products/${desk.id}?${query}`).expect(403);
  });

  it('a customer may not write', async () => {
    const product = { name: 'x', price: 1, cost: 1, categoryId: lamps };

    await http().post('/products').send(product).expect(403);
    await http()
      .post('/products/bulk')
      .send({ bulk: [product] })
      .expect(403);
    await http()
      .patch(`/products/${desk.id}`)
      .set('If-Match', '"1"')
      .send({ price: 1 })
      .expect(403);
    await http().delete(`/products/${desk.id}`).expect(403);
    await http().patch(`/products/restore/${desk.id}`).expect(403);
    await http().post('/categories').send({ name: 'x' }).expect(403);

    const { body } = await http().get('/products').expect(200);
    expect(body.data).toHaveLength(1);
    expect(body.data[0].price).toBe(4500);
  });

  it('nobody is sent the cost, not even who wrote it', async () => {
    const sent = ['categoryId', 'id', 'name', 'price', 'version'];
    expect(Object.keys(desk).sort()).toEqual(sent);

    const batch = await addFloorLamp().expect(201);
    expect(Object.keys(batch.body[0]).sort()).toEqual(sent);

    const saved = await http()
      .patch(`/products/${desk.id}`)
      .set({ ...STAFF, 'If-Match': '"1"' })
      .send({ cost: 2000 })
      .expect(200);
    expect(Object.keys(saved.body).sort()).toEqual(sent);

    await http()
      .get(`/products/${desk.id}?select=cost`)
      .set(STAFF)
      .expect(200, {
        id: desk.id,
        category: { id: lamps, name: 'Lamps' },
      });
  });

  it('an update must name the version it started from', async () => {
    const save = (price: number, ifMatch?: string) =>
      http()
        .patch(`/products/${desk.id}`)
        .set(ifMatch ? { ...STAFF, 'If-Match': ifMatch } : STAFF)
        .send({ price });

    const { headers } = await http().get(`/products/${desk.id}`).expect(200);
    expect(headers.etag).toBe('"1"');

    await save(4000).expect(428);
    const saved = await save(4000, headers.etag).expect(200);
    expect(saved.headers.etag).toBe('"2"');
    await save(3000, headers.etag).expect(409);

    const { body } = await http().get(`/products/${desk.id}`).expect(200);
    expect(body.price).toBe(4000);
  });

  it('a deleted product is gone until staff restore it', async () => {
    const one = `/products/${desk.id}`;
    await http().delete(one).set(STAFF).expect(204);

    await http().get(one).expect(404);
    await http().get(`${one}?includeDeleted=1`).set(STAFF).expect(200);

    await http().patch(`/products/restore/${desk.id}`).set(STAFF).expect(204);
    await http().get(one).expect(200);
  });

  it('refuses a request it cannot read', async () => {
    await http().get('/products/not-a-uuid').expect(400);
    await http().get('/products?limit=-1').expect(400);
    await http().get('/products?nmae=1&filter=price||$huh||1').expect(400);
    // The policy lets staff name any field. CRUD then refuses a wrong name.
    await http().get('/products?filter=nmae||$eq||x').set(STAFF).expect(400);
    await http().post('/products').set(STAFF).send({ name: '' }).expect(400);
    await http()
      .post('/products/bulk')
      .set(STAFF)
      .send({ bulk: [] })
      .expect(400);
  });
});
