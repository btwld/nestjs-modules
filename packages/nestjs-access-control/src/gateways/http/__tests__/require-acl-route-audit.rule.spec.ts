import { covers } from '@tsyche/assurance-ledger/covers';

import { Controller, Get, Post, type Type } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants.js';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';

import {
  type AuditedRouteInterface,
  CoreModule,
  PublicRoute,
  RouteAuditFailedException,
} from '@bitwild/nestjs-core';

import { ACCESS_CONTROL_MODULE_GRANT_METADATA } from '../../../access-control.constants.js';
import { AccessControlModule } from '../../../access-control.module.js';
import { AccessControlCreateOne } from '../../decorators/access-control-create-one.decorator.js';
import { AccessControlNoGrant } from '../../decorators/access-control-no-grant.decorator.js';
import { AccessControlReadMany } from '../../decorators/access-control-read-many.decorator.js';
import { RequireAclRouteAuditRule } from '../require-acl-route-audit.rule.js';

import { headerActorResolverFixture } from './fixtures/header-actor.resolver.fixture.js';

@Controller('invoices')
class InvoiceController {
  @Get()
  @AccessControlReadMany('invoice')
  list(): void {}

  @Post()
  create(): void {}

  @Get('health')
  @PublicRoute()
  @AccessControlNoGrant()
  health(): void {}

  @Get('summary')
  @PublicRoute()
  summary(): void {}
}

@Controller('reports')
@AccessControlCreateOne('report')
class ReportController {
  @Post()
  create(): void {}
}

@Controller('me')
@AccessControlNoGrant()
class ProfileController {
  @Get()
  show(): void {}
}

/** Declares a route InvoiceController already has, so both share an id. */
@Controller('invoices')
class SameRouteController {
  @Post()
  create(): void {}
}

function routesOf(
  controller: AuditedRouteInterface['controller'],
  ...entries: [id: string, handler: string, open?: boolean][]
): AuditedRouteInterface[] {
  return entries.map(([id, handler, open = false]) => ({
    id,
    method: id.slice(0, id.indexOf(' ')),
    controller,
    handler: Reflect.get(controller.prototype, handler),
    guards: [],
    public: open,
  }));
}

const MESSAGE =
  'No access-control grant on this route, so every caller who gets past authentication may call it. Add a grant decorator, such as @AccessControlReadMany(), or mark the route @AccessControlNoGrant() if every caller may.';

/** Starts an application auditing `controllers`, returning what failed. */
async function startWith(
  allow: string[],
  controllers: Type[] = [InvoiceController],
): Promise<unknown> {
  const moduleRef = await Test.createTestingModule({
    imports: [
      CoreModule.forRoot({ routeAudit: { allow: { requireAcl: allow } } }),
      AccessControlModule.forRoot({
        settings: { grants: {} },
        actorResolver: headerActorResolverFixture,
      }),
    ],
    controllers,
  }).compile();

  // `close` waits on the start, so it rejects with the same error.
  return moduleRef
    .init()
    .then(() => undefined)
    .finally(() => moduleRef.close())
    .catch((error: unknown) => error);
}

describe(RequireAclRouteAuditRule.name, () => {
  const rule = new RequireAclRouteAuditRule(new Reflector());

  it(
    'flags every route with no grant and no mark, public or not',
    covers(['ACCESS-SEC-046', 'ACCESS-FEAT-031', 'ACCESS-OPT-015'], () => {
      expect(
        rule.audit({
          routes: [
            ...routesOf(
              InvoiceController,
              ['GET /invoices', 'list'],
              ['POST /invoices', 'create'],
              ['GET /invoices/health', 'health', true],
              ['GET /invoices/summary', 'summary', true],
            ),
            ...routesOf(ReportController, ['POST /reports', 'create']),
          ],
          globalGuards: [],
        }),
      ).toEqual([
        { route: 'POST /invoices', message: MESSAGE },
        { route: 'GET /invoices/summary', message: MESSAGE },
      ]);
    }),
  );

  it(
    'passes a route whose controller is marked @AccessControlNoGrant()',
    covers('ACCESS-FEAT-032', () => {
      expect(
        rule.audit({
          routes: routesOf(ProfileController, ['GET /me', 'show']),
          globalGuards: [],
        }),
      ).toEqual([]);
    }),
  );

  it(
    'adds no guard and no grant to the route it marks',
    covers('ACCESS-FEAT-032', () => {
      const reflector = new Reflector();

      expect(
        reflector.get(GUARDS_METADATA, InvoiceController.prototype.health),
      ).toBeUndefined();
      expect(
        reflector.get(
          ACCESS_CONTROL_MODULE_GRANT_METADATA,
          InvoiceController.prototype.health,
        ),
      ).toBeUndefined();
    }),
  );

  it(
    'fails startup in an application',
    covers(['ACCESS-SEC-046', 'ACCESS-OPT-015'], async () => {
      const moduleRef = await Test.createTestingModule({
        imports: [
          CoreModule.forRoot({ routeAudit: {} }),
          AccessControlModule.forRoot({
            settings: { grants: {} },
            actorResolver: headerActorResolverFixture,
          }),
        ],
        controllers: [InvoiceController, ReportController, ProfileController],
      }).compile();

      // `close` waits on the start, so it rejects with the same error.
      const failure = await moduleRef
        .init()
        .finally(() => moduleRef.close())
        .catch((error: unknown) => error);

      expect(failure).toBeInstanceOf(RouteAuditFailedException);
      expect(failure).toHaveProperty(
        'message',
        'The route audit found 2 violation(s):\n' +
          `  - [requireAcl] POST /invoices: ${MESSAGE}\n` +
          `  - [requireAcl] GET /invoices/summary: ${MESSAGE}`,
      );
    }),
  );

  it(
    'starts with the flagged routes listed in allow, public ones included',
    covers('ACCESS-OVR-002', async () => {
      expect(
        await startWith(['POST /invoices', 'GET /invoices/summary']),
      ).toBeUndefined();
    }),
  );

  it(
    'fails startup on an allow entry that names no route',
    covers('ACCESS-OVR-002', async () => {
      expect(
        await startWith([
          'POST /invoices',
          'GET /invoices/summary',
          'POST /invoicez',
        ]),
      ).toHaveProperty(
        'message',
        'The route audit found 1 violation(s):\n' +
          "  - [allow] POST /invoicez: exempts nothing under requireAcl: no route has this id, or requireAcl doesn't flag it. Remove the entry.",
      );
    }),
  );

  it(
    'fails startup on an allow entry that names several routes',
    covers('ACCESS-OVR-002', async () => {
      expect(
        await startWith(
          ['POST /invoices', 'GET /invoices/summary'],
          [InvoiceController, SameRouteController],
        ),
      ).toHaveProperty(
        'message',
        'The route audit found 1 violation(s):\n' +
          '  - [allow] POST /invoices: names 2 routes under requireAcl; an exemption names one route. Give the routes different paths, versions or hosts.',
      );
    }),
  );

  it(
    'fails startup on an allow entry that exempts nothing the rule flags',
    covers('ACCESS-OVR-002', async () => {
      const failure = await startWith([
        'POST /invoices',
        'GET /invoices/summary',
        'GET /invoices',
      ]);

      expect(failure).toBeInstanceOf(RouteAuditFailedException);
      expect(failure).toHaveProperty(
        'message',
        'The route audit found 1 violation(s):\n' +
          "  - [allow] GET /invoices: exempts nothing under requireAcl: no route has this id, or requireAcl doesn't flag it. Remove the entry.",
      );
    }),
  );
});
