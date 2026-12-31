import { covers } from '@tsyche/assurance-ledger/covers';

import { type PlainLiteralObject } from '@nestjs/common';

import {
  ActionEnum,
  type Actor,
  AppContextHost,
  type AuthorityRuleInterface,
  Operation,
} from '@bitwild/nestjs-core';
import {
  type CrudContextInterface,
  CrudCtx,
  type CrudParsedQueryInterface,
} from '@bitwild/nestjs-crud';
import { WhereOperator } from '@bitwild/nestjs-repository';

import { AccessRefusedException } from '../../../domain/exceptions/access-refused.exception.js';
import { AccessControlService } from '../../../domain/services/access-control.service.js';
import { createAccessAbility } from '../../../domain/utils/create-access-ability.util.js';
import { StaticAccessGrantsProvider } from '../../../infrastructure/grants/static-access-grants.provider.js';
import { AccessCtxDecisionSource } from '../../access-ctx-decision.source.js';
import { AccessDecisionCtx } from '../../interfaces/access-decision-context.interface.js';
import { AccessControlCrudPolicy } from '../access-control-crud.policy.js';

const CLERK: Actor = { kind: 'role', roles: ['clerk'] };

/** What the clerk was let in on: invoices, without `secret`, never `amount`. */
const RULES: AuthorityRuleInterface<string>[] = [
  { action: ['read', 'create', 'update'], subject: 'invoice' },
  {
    action: 'read',
    subject: 'invoice',
    fields: ['secret'],
    inverted: true,
  },
  {
    action: ['create', 'update'],
    subject: 'invoice',
    fields: ['amount'],
    inverted: true,
  },
];

const NO_QUERY: CrudParsedQueryInterface<PlainLiteralObject> = {
  fields: [],
  search: undefined,
  filter: [],
  or: [],
  sort: [],
  limit: undefined,
  offset: undefined,
  page: undefined,
  includeDeleted: undefined,
};

/** Every field an invoice route's response schema sends. */
const INVOICE_PATHS = [
  'id',
  'customer',
  'amount',
  'secret',
  'secret.name',
  'profile',
  'profile.ssn',
  'items',
  'items.amount',
];

/** The CRUD context of a call the route guard let in on `action`. */
function crudCtx(
  operation: Operation,
  action: string,
  query: Partial<CrudParsedQueryInterface<PlainLiteralObject>> = {},
  decided = true,
  {
    rules = RULES,
    params = {},
    responsePaths = INVOICE_PATHS,
  }: {
    rules?: AuthorityRuleInterface<string>[];
    params?: Record<string, unknown>;
    /** `'unknown'`: a route whose response schema can't be described. */
    responsePaths?: readonly string[] | 'unknown';
  } = {},
): CrudContextInterface {
  const host = new AppContextHost();
  if (decided) {
    host.defineOverlay(
      AccessDecisionCtx,
      {
        query: {
          actor: CLERK,
          action,
          resource: 'invoice',
        },
        ability: createAccessAbility(rules),
      },
      { immutable: true },
    );
  }
  host.defineOverlay(CrudCtx, {
    entity: 'invoice',
    params,
    query: { ...NO_QUERY, ...query },
    options: {},
    operation,
    action: ActionEnum.READ,
    responsePaths: responsePaths === 'unknown' ? undefined : responsePaths,
  });
  return host.with(CrudCtx);
}

const policy = new AccessControlCrudPolicy(
  new AccessControlService(
    { actorFor: async () => CLERK },
    new StaticAccessGrantsProvider({}),
    new AccessCtxDecisionSource(),
  ),
);

async function refusalOf(promise: Promise<void>) {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(AccessRefusedException);
  return error;
}

describe(AccessControlCrudPolicy.name, () => {
  it(
    'lets a call no route check let in through',
    covers('ACCESS-SEC-039', async () => {
      await expect(
        policy.check({
          ctx: crudCtx(Operation.List, 'read', { sort: [] }, false),
        }),
      ).resolves.toBeUndefined();
    }),
  );

  describe('the query', () => {
    const eq = (field: string, relation?: string) => ({
      field,
      operator: WhereOperator.EQ,
      value: 'x',
      ...(relation ? { relation } : {}),
    });

    it(
      'lets a query naming readable fields through',
      covers('ACCESS-FEAT-030', async () => {
        await expect(
          policy.check({
            ctx: crudCtx(Operation.List, 'read', {
              filter: [eq('customer')],
              sort: [{ field: 'amount', order: 'ASC' }],
            }),
          }),
        ).resolves.toBeUndefined();
      }),
    );

    it.for([
      { name: 'filter', query: { filter: [eq('secret')] } },
      { name: 'or', query: { or: [eq('customer'), eq('secret')] } },
      {
        name: 'sort',
        query: { sort: [{ field: 'secret', order: 'DESC' as const }] },
      },
      { name: 'search', query: { search: { secret: 'x' } } },
      {
        name: 'search, inside $or',
        query: {
          search: { $or: [{ customer: 'x' }, { secret: { $eq: 'x' } }] },
        },
      },
      {
        name: 'search, inside $and',
        query: { search: { $and: [{ customer: 'x' }, { secret: 'x' }] } },
      },
      {
        name: 'search, three levels down',
        query: {
          search: {
            $or: [
              { customer: 'x' },
              { $and: [{ customer: 'y' }, { $or: [{ secret: 'x' }] }] },
            ],
          },
        },
      },
    ])(
      'refuses a $name naming a field the caller may not read',
      covers(['ACCESS-SEC-040', 'ACCESS-SEC-045'], async ({ query }) => {
        const error = await refusalOf(
          policy.check({ ctx: crudCtx(Operation.List, 'read', query) }),
        );

        expect(error).toMatchObject({
          context: {
            refusal: 'field',
            fields: ['secret'],
            resource: 'invoice',
          },
        });
      }),
    );

    it(
      'refuses a field above one the caller may not read, whose value matching it would test',
      covers('ACCESS-SEC-041', async () => {
        const error = await refusalOf(
          policy.check({
            ctx: crudCtx(
              Operation.List,
              'read',
              { filter: [eq('profile')] },
              true,
              {
                rules: [
                  { action: 'read', subject: 'invoice' },
                  {
                    action: 'read',
                    subject: 'invoice',
                    fields: ['profile.ssn'],
                    inverted: true,
                  },
                ],
              },
            ),
          }),
        );

        expect(error).toMatchObject({ context: { fields: ['profile'] } });
      }),
    );

    // Fields are checked without array positions, as write checks are.
    it(
      'checks a field named with an array position without it',
      covers('ACCESS-SEC-040', async () => {
        const error = await refusalOf(
          policy.check({
            ctx: crudCtx(
              Operation.List,
              'read',
              { filter: [eq('0.amount', 'items')] },
              true,
              {
                rules: [
                  { action: 'read', subject: 'invoice' },
                  {
                    action: 'read',
                    subject: 'invoice',
                    fields: ['items.amount'],
                    inverted: true,
                  },
                ],
              },
            ),
          }),
        );

        // Named as the caller sent it.
        expect(error).toMatchObject({
          context: { fields: ['items.0.amount'] },
        });
      }),
    );

    it(
      'checks a relation’s field by its path',
      covers('ACCESS-SEC-040', async () => {
        const error = await refusalOf(
          policy.check({
            ctx: crudCtx(Operation.List, 'read', {
              filter: [eq('name', 'secret')],
            }),
          }),
        );

        expect(error).toMatchObject({ context: { fields: ['secret.name'] } });
      }),
    );

    it('leaves what the caller selects to the response filter and the repository', async () => {
      await expect(
        policy.check({
          ctx: crudCtx(Operation.Read, 'read', { fields: ['secret'] }),
        }),
      ).resolves.toBeUndefined();
    });

    it.for([
      { name: 'filter', query: { filter: [eq('amount')] } },
      {
        name: 'sort, on a read too',
        operation: Operation.Read,
        query: {
          sort: [{ field: 'amount', order: 'ASC' as const }],
        },
      },
      { name: 'search', query: { search: { amount: 'x' } } },
    ])(
      'refuses a $name naming a field the named allows do not cover',
      covers(
        'ACCESS-SEC-042',
        async ({ operation = Operation.List, query }) => {
          const error = await refusalOf(
            policy.check({
              ctx: crudCtx(operation, 'read', query, true, {
                rules: [
                  { action: 'read', subject: 'invoice', fields: ['customer'] },
                ],
              }),
            }),
          );

          expect(error).toMatchObject({
            context: { refusal: 'field', fields: ['amount'] },
          });
        },
      ),
    );

    /** May read every invoice field: no allow or deny names a field. */
    const UNLIMITED: AuthorityRuleInterface<string>[] = [
      { action: 'read', subject: 'invoice' },
    ];

    it.for([
      { name: 'filter', query: { filter: [eq('noSuchField')] } },
      { name: 'relation field', query: { filter: [eq('city', 'profile')] } },
      {
        name: 'sort',
        query: { sort: [{ field: 'noSuchField', order: 'ASC' as const }] },
      },
      { name: 'search', query: { search: { noSuchField: 'x' } } },
    ])(
      'refuses a $name that is not one of the route’s response paths, whatever the caller may read',
      ({ query }, ctx) =>
        covers('ACCESS-SEC-040', async (_ctx: unknown) => {
          const error = await refusalOf(
            policy.check({
              ctx: crudCtx(Operation.List, 'read', query, true, {
                rules: UNLIMITED,
              }),
            }),
          );

          expect(error).toMatchObject({ context: { refusal: 'field' } });
        })(ctx),
    );

    it.for([
      {
        name: 'a read deny naming a field',
        rules: RULES,
      },
      {
        name: 'a read allow naming fields',
        rules: [{ action: 'read', subject: 'invoice', fields: ['customer'] }],
      },
    ])(
      'refuses every query field on a route whose response paths are unknown, for a caller limited by $name',
      ({ rules }, ctx) =>
        covers('ACCESS-SEC-040', async (_ctx: unknown) => {
          const error = await refusalOf(
            policy.check({
              ctx: crudCtx(
                Operation.List,
                'read',
                { filter: [eq('customer')] },
                true,
                { rules, responsePaths: 'unknown' },
              ),
            }),
          );

          expect(error).toMatchObject({
            context: { refusal: 'field', fields: ['customer'] },
          });
        })(ctx),
    );

    it(
      'finds a field named with an array position among the response paths without it',
      covers('ACCESS-SEC-040', async () => {
        await expect(
          policy.check({
            ctx: crudCtx(
              Operation.List,
              'read',
              { filter: [eq('0.amount', 'items')] },
              true,
              { rules: UNLIMITED },
            ),
          }),
        ).resolves.toBeUndefined();
      }),
    );

    it(
      'lets a caller no field rule limits query a route whose response paths are unknown',
      covers('ACCESS-SEC-040', async () => {
        await expect(
          policy.check({
            ctx: crudCtx(
              Operation.List,
              'read',
              { filter: [eq('anything')] },
              true,
              { rules: UNLIMITED, responsePaths: 'unknown' },
            ),
          }),
        ).resolves.toBeUndefined();
      }),
    );

    it(
      'checks the query of a write too, since it picks the rows it writes',
      covers('ACCESS-SEC-040', async () => {
        await refusalOf(
          policy.check({
            ctx: crudCtx(Operation.Delete, 'delete', {
              filter: [eq('secret')],
            }),
            body: undefined,
          }),
        );
      }),
    );
  });

  describe('the body', () => {
    it(
      'lets a write of writable fields through',
      covers('ACCESS-FEAT-030', async () => {
        await expect(
          policy.check({
            ctx: crudCtx(Operation.Update, 'update'),
            body: { customer: 'Initech' },
          }),
        ).resolves.toBeUndefined();
      }),
    );

    it.for([
      { operation: Operation.Create, action: 'create' },
      { operation: Operation.Update, action: 'update' },
    ])(
      '$operation: refuses a field the caller may not write',
      covers('ACCESS-SEC-043', async ({ operation, action }) => {
        const error = await refusalOf(
          policy.check({
            ctx: crudCtx(operation, action),
            body: { customer: 'Initech', amount: 1 },
          }),
        );

        expect(error).toMatchObject({
          context: { refusal: 'field', fields: ['amount'] },
        });
      }),
    );

    it(
      'refuses a body holding an empty key, at any depth',
      covers('ACCESS-SEC-048', async () => {
        for (const body of [{ '': 1 }, { customer: { '': 'Initech' } }]) {
          const error = await refusalOf(
            policy.check({ ctx: crudCtx(Operation.Update, 'update'), body }),
          );

          expect(error).toEqual(
            expect.objectContaining({
              context: expect.objectContaining({ refusal: 'field' }),
            }),
          );
        }
      }),
    );

    it(
      'refuses a batch when any item writes a field the caller may not write',
      covers('ACCESS-SEC-043', async () => {
        await refusalOf(
          policy.check({
            ctx: crudCtx(Operation.CreateBatch, 'create'),
            body: { bulk: [{ customer: 'A' }, { customer: 'B', amount: 1 }] },
          }),
        );
      }),
    );

    it(
      'refuses a replace whenever a field is denied, since it erases what it leaves out',
      covers('ACCESS-SEC-044', async () => {
        const error = await refusalOf(
          policy.check({
            ctx: crudCtx(Operation.Replace, 'update'),
            body: { customer: 'Initech' },
          }),
        );

        expect(error).toMatchObject({
          context: { refusal: 'field', fields: ['amount'] },
        });
      }),
    );

    it(
      'refuses a replace when the caller may write only some fields',
      covers('ACCESS-SEC-044', async () => {
        const error = await refusalOf(
          policy.check({
            ctx: crudCtx(Operation.Replace, 'update', {}, true, {
              rules: [
                { action: 'read', subject: 'invoice' },
                {
                  action: 'update',
                  subject: 'invoice',
                  fields: ['customer'],
                },
              ],
            }),
            body: { customer: 'Initech' },
          }),
        );

        expect(error).toMatchObject({ context: { refusal: 'field' } });
      }),
    );

    it(
      'lets a replace through when the caller may write every field',
      covers('ACCESS-SEC-044', async () => {
        await expect(
          policy.check({
            ctx: crudCtx(Operation.Replace, 'update', {}, true, {
              rules: [{ action: ['read', 'update'], subject: 'invoice' }],
            }),
            body: { customer: 'Initech' },
          }),
        ).resolves.toBeUndefined();
      }),
    );

    it(
      'checks the route parameters a create writes beside its body',
      covers('ACCESS-SEC-043', async () => {
        const error = await refusalOf(
          policy.check({
            ctx: crudCtx(Operation.Create, 'create', {}, true, {
              params: { amount: 5 },
            }),
            body: { customer: 'Initech' },
          }),
        );

        expect(error).toMatchObject({ context: { fields: ['amount'] } });
      }),
    );

    it(
      'checks the route parameters a batch create writes into every item',
      covers('ACCESS-SEC-043', async () => {
        const error = await refusalOf(
          policy.check({
            ctx: crudCtx(Operation.CreateBatch, 'create', {}, true, {
              params: { amount: 5 },
            }),
            body: { bulk: [{ customer: 'A' }] },
          }),
        );

        expect(error).toMatchObject({ context: { fields: ['amount'] } });
      }),
    );
  });
});
