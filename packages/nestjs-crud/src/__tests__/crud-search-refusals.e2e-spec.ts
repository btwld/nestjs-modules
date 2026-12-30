import { covers } from '@tsyche/assurance-ledger/covers';
import supertest from 'supertest';

import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Operation } from '@bitwild/nestjs-core';
import { RepositoryModule } from '@bitwild/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@bitwild/nestjs-repository-typeorm/sqlite';

import { CrudModule } from '../crud.module.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';

import { CRUD_TEST_PHOTO_ENTITY_NAME } from '../__fixtures__/crud-test.constants.js';
import { default as ormConfig } from '../__fixtures__/ormconfig.fixture.js';
import { PhotoFixture } from '../__fixtures__/photo/photo.entity.fixture.js';
import { photoPaginatedSchema } from '../__fixtures__/photo/schemas/photo-paginated.schema.fixture.js';
import { photoSchema } from '../__fixtures__/photo/schemas/photo.schema.fixture.js';

describe('a malformed s search (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot(ormConfig),
        RepositoryModule.forRoot({
          adapters: [
            {
              adapter: TypeOrmSqliteRepositoryModule,
              entities: [
                { key: CRUD_TEST_PHOTO_ENTITY_NAME, entity: PhotoFixture },
              ],
            },
          ],
        }),
        CrudModule.forRoot({ requestPolicy: new CrudAllowAllPolicy() }),
        CrudModule.forFeature<PhotoFixture>({
          crud: {
            controller: {
              path: 'photo',
              entity: CRUD_TEST_PHOTO_ENTITY_NAME,
              response: {
                resource: photoSchema,
                paginated: photoPaginatedSchema,
              },
            },
            operations: [{ operation: Operation.List }],
          },
        }),
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(() => app.close());

  /** The status and errorCode a list answers a search with. */
  const searched = async (s: string) => {
    const { status, body } = await supertest(app.getHttpServer())
      .get('/photo')
      .query({ s });
    return { status, errorCode: body.errorCode };
  };

  const REFUSED = { status: 400, errorCode: 'CRUD_QUERY_PARSER_ERROR' };

  it.for<{ name: string; s: string }>([
    { name: 'that is not JSON', s: '{"name":' },
    { name: 'that is not an object', s: '1' },
    { name: 'with a non-array $and', s: '{"$and":{"name":"a"}}' },
    { name: 'with a non-array $or', s: '{"$or":1}' },
    {
      name: 'with $and beside other keys',
      s: '{"$and":[{"name":"a"}],"description":"b"}',
    },
    { name: 'with an array as a field’s value', s: '{"name":["a","b"]}' },
    { name: 'with a branch that is not an object', s: '{"$or":["a"]}' },
    { name: 'with an $or with no branches', s: '{"$or":[]}' },
    {
      name: 'with an $or branch that states no condition',
      s: '{"$or":[{"name":"a"},{}]}',
    },
    {
      name: 'with an array given to an operator taking one value',
      s: '{"views":{"$gt":[1,2]}}',
    },
    {
      name: 'with an object given to an operator taking one value',
      s: '{"name":{"$eq":{"a":1}}}',
    },
    { name: 'with an object in an $in', s: '{"name":{"$in":[{"a":1}]}}' },
    { name: 'with an array in an $nin', s: '{"name":{"$nin":[["a"]]}}' },
    {
      name: 'with an object in a $between',
      s: '{"views":{"$between":[1,{"a":1}]}}',
    },
    { name: 'with an empty operator object', s: '{"name":{}}' },
    {
      name: 'with an empty nested $or beside an operator',
      s: '{"name":{"$eq":"a","$or":{}}}',
    },
    {
      name: 'with a null nested $or beside an operator',
      s: '{"name":{"$eq":"a","$or":null}}',
    },
    { name: 'with an unknown operator', s: '{"name":{"$nope":"a"}}' },
    {
      name: 'with an unknown operator beside a known one',
      s: '{"name":{"$eq":"a","$nope":"b"}}',
    },
    {
      name: 'with an unknown operator in a nested $or',
      s: '{"name":{"$or":{"$eq":"a","$nope":"b"}}}',
    },
    { name: 'with an $in not given an array', s: '{"name":{"$in":"a"}}' },
    { name: 'with an $nin not given an array', s: '{"name":{"$nin":"a"}}' },
  ])('$name is refused with 400 CRUD_QUERY_PARSER_ERROR', ({ s }, ctx) =>
    covers('CRUD-INV-032', async (_ctx: unknown) => {
      expect(await searched(s)).toEqual(REFUSED);
    })(ctx),
  );

  it.for<{ name: string; s: string }>([
    { name: 'one value', s: '{"views":{"$between":[1]}}' },
    { name: 'three values', s: '{"views":{"$between":[1,2,3]}}' },
  ])(
    'with a between condition given $name is refused with 400 CRUD_QUERY_PARSER_ERROR',
    ({ s }, ctx) =>
      covers(['CRUD-INV-032', 'CRUD-SEC-033'], async (_ctx: unknown) => {
        expect(await searched(s)).toEqual(REFUSED);
      })(ctx),
  );

  // Every operator the README documents, still read.
  it.for<{ operator: string; condition: string }>([
    { operator: '$eq', condition: '{"name":{"$eq":"a"}}' },
    { operator: '$ne', condition: '{"name":{"$ne":"a"}}' },
    { operator: '$gt', condition: '{"views":{"$gt":1}}' },
    { operator: '$gte', condition: '{"views":{"$gte":1}}' },
    { operator: '$lt', condition: '{"views":{"$lt":1}}' },
    { operator: '$lte', condition: '{"views":{"$lte":1}}' },
    { operator: '$starts', condition: '{"name":{"$starts":"a"}}' },
    { operator: '$nstarts', condition: '{"name":{"$nstarts":"a"}}' },
    { operator: '$ends', condition: '{"name":{"$ends":"a"}}' },
    { operator: '$nends', condition: '{"name":{"$nends":"a"}}' },
    { operator: '$contains', condition: '{"name":{"$contains":"a"}}' },
    { operator: '$ncontains', condition: '{"name":{"$ncontains":"a"}}' },
    { operator: '$in', condition: '{"name":{"$in":["a","b"]}}' },
    { operator: '$nin', condition: '{"name":{"$nin":["a","b"]}}' },
    { operator: '$null', condition: '{"description":{"$null":true}}' },
    { operator: '$nnull', condition: '{"description":{"$nnull":true}}' },
    { operator: '$between', condition: '{"views":{"$between":[1,2]}}' },
    {
      operator: 'a nested $or',
      condition: '{"name":{"$or":{"$eq":"a","$ne":"b"}}}',
    },
  ])('with $operator is read', async ({ condition }) => {
    expect((await searched(condition)).status).toEqual(200);
  });
});
