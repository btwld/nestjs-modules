import { covers } from '@tsyche/assurance-ledger/covers';
import { mock } from 'vitest-mock-extended';

import {
  type ArgumentsHost,
  type ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import { type ModuleRef, Reflector } from '@nestjs/core';

import {
  type Actor,
  ActorCtx,
  type AuthorityInterface,
  OverlayImmutableException,
  requireAppContext,
} from '@bitwild/nestjs-core';

import {
  ACCESS_CONTROL_MODULE_GRANT_METADATA,
  ACCESS_CONTROL_MODULE_QUERY_METADATA,
} from '../../../access-control.constants.js';
import { AccessControlException } from '../../../domain/exceptions/access-control.exception.js';
import { type AccessControlContextInterface } from '../../../domain/interfaces/access-control-context.interface.js';
import { type AccessGrantsProviderInterface } from '../../../domain/interfaces/access-grants-provider.interface.js';
import { type AccessGrants } from '../../../domain/interfaces/access-grants.type.js';
import { type CanAccess } from '../../../domain/interfaces/can-access.interface.js';
import { AccessControlService } from '../../../domain/services/access-control.service.js';
import { createAccessAbility } from '../../../domain/utils/create-access-ability.util.js';
import { StaticAccessGrantsProvider } from '../../../infrastructure/grants/static-access-grants.provider.js';
import { AccessDecisionCtx } from '../../interfaces/access-decision-context.interface.js';
import { AccessControlGuard } from '../access-control.guard.js';

type RpcArgumentsHost = ReturnType<ArgumentsHost['switchToRpc']>;
type HttpArgumentsHost = ReturnType<ArgumentsHost['switchToHttp']>;

describe(AccessControlGuard.name, () => {
  class AllowingQuery implements CanAccess {
    canAccess = vi.fn(async (_context: AccessControlContextInterface) => true);
  }

  class RefusingQuery implements CanAccess {
    async canAccess(): Promise<boolean> {
      return false;
    }
  }

  /** Changes everything it is handed, then refuses. */
  class TamperingQuery implements CanAccess {
    async canAccess(context: AccessControlContextInterface): Promise<boolean> {
      const query = context.getQuery();
      Reflect.set(query, 'action', 'update');
      Reflect.set(query.actor, 'roles', ['admin']);
      const ability = context.getAbility();
      for (const rule of ability.rules) {
        if (Array.isArray(rule.fields)) {
          rule.fields.push('total');
        }
      }
      ability.update([{ action: 'update', subject: 'invoice' }]);
      return false;
    }
  }

  class Handlers {
    open() {
      return null;
    }

    @SetMetadata(ACCESS_CONTROL_MODULE_GRANT_METADATA, [
      { resource: 'invoice', action: 'read' },
    ])
    read() {
      return null;
    }

    @SetMetadata(ACCESS_CONTROL_MODULE_GRANT_METADATA, [
      { resource: 'invoice', action: 'read' },
    ])
    @SetMetadata(ACCESS_CONTROL_MODULE_QUERY_METADATA, [
      { service: AllowingQuery },
    ])
    queried() {
      return null;
    }

    @SetMetadata(ACCESS_CONTROL_MODULE_QUERY_METADATA, [
      { service: AllowingQuery },
    ])
    queryOnly() {
      return null;
    }

    @SetMetadata(ACCESS_CONTROL_MODULE_GRANT_METADATA, [
      { resource: 'invoice', action: 'read' },
    ])
    @SetMetadata(ACCESS_CONTROL_MODULE_QUERY_METADATA, [
      { service: TamperingQuery },
      { service: AllowingQuery },
    ])
    tampered() {
      return null;
    }
  }

  @SetMetadata(ACCESS_CONTROL_MODULE_QUERY_METADATA, [
    { service: AllowingQuery },
  ])
  class QueriedHandlers {
    @SetMetadata(ACCESS_CONTROL_MODULE_GRANT_METADATA, [
      { resource: 'invoice', action: 'read' },
    ])
    @SetMetadata(ACCESS_CONTROL_MODULE_QUERY_METADATA, [
      { service: RefusingQuery },
    ])
    overridden() {
      return null;
    }
  }

  const handlers = new Handlers();
  const allowingQuery = new AllowingQuery();

  const rpcContext = (
    handler: () => null,
    controller: new () => object = Handlers,
  ) => {
    const rpcHost = mock<RpcArgumentsHost>();
    rpcHost.getContext.mockReturnValue({});
    const context = mock<ExecutionContext>();
    context.getType.mockReturnValue('rpc');
    context.switchToRpc.mockReturnValue(rpcHost);
    context.getHandler.mockReturnValue(handler);
    context.getClass.mockReturnValue(controller);
    return context;
  };

  const guardFor = (
    actor?: Actor,
    grants: AccessGrants = {
      'role:clerk': [{ action: 'read', subject: 'invoice' }],
    },
  ) => {
    const actorFor = vi.fn().mockResolvedValue(actor);
    const moduleRef = mock<ModuleRef>();
    moduleRef.resolve.mockImplementation(async (service) =>
      service === RefusingQuery
        ? new RefusingQuery()
        : service === TamperingQuery
          ? new TamperingQuery()
          : allowingQuery,
    );

    return {
      actorFor,
      guard: new AccessControlGuard(
        new AccessControlService(
          { actorFor },
          new StaticAccessGrantsProvider(grants),
        ),
        new Reflector(),
        moduleRef,
      ),
    };
  };

  it(
    'lets a route without grants through, resolving nobody',
    covers('ACCESS-SEC-001', async () => {
      const { guard, actorFor } = guardFor();

      expect(await guard.canActivate(rpcContext(handlers.open))).toEqual(true);
      expect(actorFor).not.toHaveBeenCalled();
    }),
  );

  it(
    'fails a route with access query services but no grant, rather than skip them',
    covers(['ACCESS-SEC-011', 'ACCESS-INV-005'], async () => {
      const { guard } = guardFor({ kind: 'role', roles: ['clerk'] });

      await expect(
        guard.canActivate(rpcContext(handlers.queryOnly)),
      ).rejects.toThrow(
        expect.objectContaining({
          constructor: AccessControlException,
          fault: 'usage',
        }),
      );
    }),
  );

  it(
    'refuses a call no grant lets in before asking its access query services',
    covers(['ACCESS-SEC-011', 'ACCESS-SEC-004'], async () => {
      allowingQuery.canAccess.mockClear();
      const { guard } = guardFor({ kind: 'role', roles: ['stranger'] });

      await expect(
        guard.canActivate(rpcContext(handlers.queried)),
      ).rejects.toThrow(
        expect.objectContaining({
          context: expect.objectContaining({
            action: 'read',
            resource: 'invoice',
            refusal: 'no-grant',
          }),
        }),
      );
      expect(allowingQuery.canAccess).not.toHaveBeenCalled();
    }),
  );

  it(
    'hands access query services the request on HTTP',
    covers('ACCESS-SEC-011', async () => {
      const { guard } = guardFor({ kind: 'role', roles: ['clerk'] });
      const request = { params: { id: '1' } };
      const argsHost = mock<HttpArgumentsHost>();
      argsHost.getRequest.mockReturnValue(request);
      const context = mock<ExecutionContext>();
      context.getType.mockReturnValue('http');
      context.switchToHttp.mockReturnValue(argsHost);
      context.getHandler.mockReturnValue(handlers.queried);
      context.getClass.mockReturnValue(Handlers);

      expect(await guard.canActivate(context)).toEqual(true);
      expect(allowingQuery.canAccess.mock.lastCall?.[0].getRequest()).toBe(
        request,
      );
    }),
  );

  it(
    'lets a route’s access query services replace its controller’s, refusing a call none allows',
    covers(['ACCESS-SEC-012', 'ACCESS-SEC-011'], async () => {
      const { guard } = guardFor({ kind: 'role', roles: ['clerk'] });

      await expect(
        guard.canActivate(
          rpcContext(new QueriedHandlers().overridden, QueriedHandlers),
        ),
      ).rejects.toThrow(
        expect.objectContaining({
          context: expect.objectContaining({ refusal: 'access-query' }),
        }),
      );
    }),
  );

  it(
    'names the requested action when nobody is acting',
    covers('ACCESS-SEC-002', async () => {
      const { guard } = guardFor();

      await expect(
        guard.canActivate(rpcContext(handlers.read)),
      ).rejects.toThrow(
        expect.objectContaining({
          context: expect.objectContaining({
            action: 'read',
            resource: 'invoice',
            refusal: 'no-actor',
          }),
        }),
      );
    }),
  );

  it(
    'passes an HTTP execution context to the actor resolver',
    covers('ACCESS-SEC-003', async () => {
      const { guard, actorFor } = guardFor({ kind: 'role', roles: ['clerk'] });
      const argsHost = mock<HttpArgumentsHost>();
      argsHost.getRequest.mockReturnValue({});
      const context = mock<ExecutionContext>();
      context.getType.mockReturnValue('http');
      context.switchToHttp.mockReturnValue(argsHost);
      context.getHandler.mockReturnValue(handlers.read);
      context.getClass.mockReturnValue(Handlers);

      expect(await guard.canActivate(context)).toEqual(true);
      expect(actorFor).toHaveBeenCalledWith(expect.anything(), context);
    }),
  );

  it(
    'never lets an actor resolver read a message payload as the request',
    covers('ACCESS-SEC-003', async () => {
      const { guard, actorFor } = guardFor({ kind: 'role', roles: ['clerk'] });

      await guard.canActivate(rpcContext(handlers.read));

      expect(actorFor).toHaveBeenCalledWith(expect.anything(), undefined);
    }),
  );

  it(
    'defines the actor on the context, so it is not resolved again',
    covers('ACCESS-SEC-013', async () => {
      const { guard } = guardFor({ kind: 'role', roles: ['clerk'] });
      const context = rpcContext(handlers.read);

      await guard.canActivate(context);

      expect(requireAppContext(context).with(ActorCtx)).toEqual({
        kind: 'role',
        roles: ['clerk'],
      });
    }),
  );

  it(
    'defines the actor immutably, so nothing after it can act as someone else',
    covers('ACCESS-SEC-013', async () => {
      const { guard } = guardFor({ kind: 'role', roles: ['clerk'] });
      const context = rpcContext(handlers.read);

      await guard.canActivate(context);

      expect(() =>
        requireAppContext(context).defineOverlay(ActorCtx, {
          kind: 'role',
          roles: ['admin'],
        }),
      ).toThrow(OverlayImmutableException);
    }),
  );

  it(
    'keeps an actor something else defined first',
    covers('ACCESS-SEC-013', async () => {
      const { guard } = guardFor({ kind: 'role', roles: ['clerk'] });
      const context = rpcContext(handlers.read);
      const actor: Actor = { kind: 'role', roles: ['clerk'], userId: 'u1' };
      requireAppContext(context).defineOverlay(ActorCtx, actor);

      expect(await guard.canActivate(context)).toEqual(true);
      expect(requireAppContext(context).with(ActorCtx)).toEqual(actor);
    }),
  );

  it(
    'records the grant the call got in on immutably',
    covers('ACCESS-SEC-014', async () => {
      const { guard } = guardFor({ kind: 'role', roles: ['clerk'] });
      const context = rpcContext(handlers.read);

      await guard.canActivate(context);

      expect(() =>
        requireAppContext(context).defineOverlay(AccessDecisionCtx, {
          query: {
            actor: { kind: 'role', roles: ['admin'] },
            action: 'read',
            resource: 'invoice',
          },
          ability: createAccessAbility([
            { action: 'read', subject: 'invoice' },
          ]),
        }),
      ).toThrow(OverlayImmutableException);
    }),
  );

  // Code that runs before the guard could define the decision overlay; the
  // guard only trusts a check it ran itself.
  it(
    'checks a call whose decision something else defined first',
    covers('ACCESS-SEC-014', async () => {
      const { guard } = guardFor();
      const context = rpcContext(handlers.read);
      requireAppContext(context).defineOverlay(AccessDecisionCtx, {
        query: {
          actor: { kind: 'role', roles: ['admin'] },
          action: 'read',
          resource: 'invoice',
        },
        ability: createAccessAbility([{ action: 'read', subject: 'invoice' }]),
      });

      await expect(guard.canActivate(context)).rejects.toThrow(
        expect.objectContaining({
          context: expect.objectContaining({ refusal: 'no-actor' }),
        }),
      );
    }),
  );

  it(
    'checks a call once when a controller and its route both apply it',
    covers('ACCESS-SEC-014', async () => {
      const rulesFor = vi
        .fn<AccessGrantsProviderInterface['rulesFor']>()
        .mockResolvedValue([{ action: 'read', subject: 'invoice' }]);
      const guard = new AccessControlGuard(
        new AccessControlService(
          { actorFor: async () => ({ kind: 'role', roles: ['clerk'] }) },
          { rulesFor },
        ),
        new Reflector(),
        mock<ModuleRef>(),
      );
      const context = rpcContext(handlers.read);

      expect(await guard.canActivate(context)).toEqual(true);
      expect(await guard.canActivate(context)).toEqual(true);
      expect(rulesFor).toHaveBeenCalledTimes(1);
    }),
  );

  it(
    'names a deny as the reason a route is refused',
    covers('ACCESS-SEC-004', async () => {
      const actorFor = vi
        .fn()
        .mockResolvedValue({ kind: 'role', roles: ['clerk'] });
      const guard = new AccessControlGuard(
        new AccessControlService(
          { actorFor },
          new StaticAccessGrantsProvider({
            'role:clerk': [
              { action: 'read', subject: 'invoice', inverted: true },
            ],
          }),
        ),
        new Reflector(),
        mock<ModuleRef>(),
      );

      await expect(
        guard.canActivate(rpcContext(handlers.read)),
      ).rejects.toThrow(
        expect.objectContaining({
          context: expect.objectContaining({
            action: 'read',
            resource: 'invoice',
            refusal: 'denied',
          }),
        }),
      );
    }),
  );

  it(
    'hands access query services no request outside HTTP',
    covers('ACCESS-SEC-011', async () => {
      const { guard } = guardFor({ kind: 'role', roles: ['clerk'] });

      expect(await guard.canActivate(rpcContext(handlers.queried))).toEqual(
        true,
      );
      expect(
        allowingQuery.canAccess.mock.calls[0]?.[0].getRequest(),
      ).toBeUndefined();
    }),
  );

  it(
    'hands each access query service copies, so changing them changes no later check',
    covers(['ACCESS-SEC-011', 'ACCESS-SEC-014'], async () => {
      const { guard } = guardFor(
        { kind: 'role', roles: ['clerk'] },
        {
          'role:clerk': [
            { action: 'read', subject: 'invoice', fields: ['number'] },
          ],
        },
      );
      const context = rpcContext(handlers.tampered);

      expect(await guard.canActivate(context)).toEqual(true);

      const handed = allowingQuery.canAccess.mock.lastCall?.[0];
      const decision = requireAppContext(context).with(AccessDecisionCtx);
      const read = {
        actor: { kind: 'role', roles: ['clerk'] },
        action: 'read',
        resource: 'invoice',
      };
      expect(handed?.getQuery()).toEqual(read);
      expect(Reflect.set(handed?.getQuery() ?? {}, 'action', 'update')).toEqual(
        false,
      );
      for (const ability of [handed?.getAbility(), decision.ability]) {
        expect(ability?.can('update', 'invoice')).toEqual(false);
        expect(ability?.can('read', 'invoice', 'total')).toEqual(false);
      }
      expect(decision.query).toEqual(read);
    }),
  );

  describe('with an authority', () => {
    const auditor: Actor = { kind: 'role', roles: ['auditor'] };

    /** An authority allowing `<verb> <subject>` keys, refusing the rest. */
    const allowing = (...allowed: string[]): AuthorityInterface => ({
      decide: async (_ctx, { action, subject }) =>
        allowed.includes(`${action} ${subject}`)
          ? { effect: 'allow' }
          : { effect: 'refuse', gate: 'DEC-4' },
    });

    const governedGuard = (
      authority: AuthorityInterface,
      grants: AccessGrants = {},
      actor: Actor = auditor,
    ) =>
      new AccessControlGuard(
        new AccessControlService(
          { actorFor: async () => actor },
          new StaticAccessGrantsProvider(grants),
          undefined,
          { authority },
        ),
        new Reflector(),
        mock<ModuleRef>(),
      );

    it('lets a route through on the authority alone', async () => {
      const context = rpcContext(handlers.read);

      expect(
        await governedGuard(allowing('read invoice')).canActivate(context),
      ).toEqual(true);
      expect(requireAppContext(context).with(AccessDecisionCtx).query).toEqual({
        actor: auditor,
        action: 'read',
        resource: 'invoice',
      });
    });

    it(
      'refuses a route the authority refuses, naming the pending decision',
      covers('ACCESS-SEC-006', async () => {
        await expect(
          governedGuard(allowing()).canActivate(rpcContext(handlers.read)),
        ).rejects.toThrow(
          expect.objectContaining({
            context: expect.objectContaining({
              resource: 'invoice',
              refusal: 'authority',
              gate: 'DEC-4',
            }),
          }),
        );
      }),
    );

    it(
      'defines a copy of the actor whose roles nothing can change',
      covers('ACCESS-SEC-013', async () => {
        const roles = ['auditor'];
        const context = rpcContext(handlers.read);

        await governedGuard(
          allowing('read invoice'),
          {},
          {
            kind: 'role',
            roles,
          },
        ).canActivate(context);

        const defined = requireAppContext(context).with(ActorCtx);
        expect(defined).toEqual({ kind: 'role', roles: ['auditor'] });
        if (defined.kind === 'role') {
          expect(defined.roles).not.toBe(roles);
          expect(Object.isFrozen(defined.roles)).toEqual(true);
        }
      }),
    );

    it('records what the actor may read, for the response filter', async () => {
      const context = rpcContext(handlers.read);

      await governedGuard(allowing('read invoice')).canActivate(context);

      expect(
        requireAppContext(context)
          .with(AccessDecisionCtx)
          .ability.can('read', 'invoice', 'total'),
      ).toEqual(true);
    });
  });
});
