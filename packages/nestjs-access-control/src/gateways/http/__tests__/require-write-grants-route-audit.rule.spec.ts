import { covers } from '@tsyche/assurance-ledger/covers';

import { All, Controller, Delete, Get, Post, type Type } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';

import {
  type AuditedRouteInterface,
  CoreModule,
  RouteAuditFailedException,
} from '@bitwild/nestjs-core';

import { AccessControlModule } from '../../../access-control.module.js';
import { AccessControlCreateOne } from '../../decorators/access-control-create-one.decorator.js';
import { AccessControlGrant } from '../../decorators/access-control-grant.decorator.js';
import { AccessControlReadMany } from '../../decorators/access-control-read-many.decorator.js';
import { RequireWriteGrantsRouteAuditRule } from '../require-write-grants-route-audit.rule.js';

import { headerActorResolverFixture } from './fixtures/header-actor.resolver.fixture.js';

@Controller('invoices')
class InvoiceController {
  @Get()
  @AccessControlReadMany('invoice')
  list(): void {}

  @Post()
  @AccessControlReadMany('invoice')
  readGranted(): void {}

  @Post('created')
  @AccessControlCreateOne('invoice')
  createGranted(): void {}

  @Post('approved')
  @AccessControlGrant({ resource: 'invoice', action: 'approve' })
  approveGranted(): void {}

  @Post('either')
  @AccessControlGrant(
    { resource: 'invoice', action: 'create' },
    { resource: 'invoice', action: 'read' },
  )
  eitherGranted(): void {}

  @All('any')
  @AccessControlReadMany('invoice')
  anyMethod(): void {}

  @Delete('ungranted')
  ungranted(): void {}
}

@Controller('reports')
@AccessControlReadMany('report')
class ReportController {
  @Post()
  create(): void {}

  @Post('own')
  @AccessControlCreateOne('report')
  createOwn(): void {}
}

/** Declares a route ReportController already has, so both share an id. */
@Controller('reports')
@AccessControlReadMany('report')
class SameRouteController {
  @Post()
  create(): void {}
}

function routesOf(
  controller: AuditedRouteInterface['controller'],
  ...entries: [id: string, handler: string][]
): AuditedRouteInterface[] {
  return entries.map(([id, handler]) => ({
    id,
    method: id.slice(0, id.indexOf(' ')),
    controller,
    handler: Reflect.get(controller.prototype, handler),
    guards: [],
    public: false,
  }));
}

const MESSAGE =
  "This route may write, but a read grant lets callers in, so every reader may call it. Grant the write's own action instead, such as @AccessControlCreateOne() or your own verb, or allow the route under requireWriteGrants if it only reads, such as a search.";

describe(RequireWriteGrantsRouteAuditRule.name, () => {
  const rule = new RequireWriteGrantsRouteAuditRule(new Reflector());

  const audit = (...routes: AuditedRouteInterface[]) =>
    rule.audit({ routes, globalGuards: [] });

  it(
    'flags a write route whose only grant is read',
    covers(['ACCESS-SEC-046', 'ACCESS-OPT-016'], () => {
      expect(
        audit(
          ...routesOf(InvoiceController, ['POST /invoices', 'readGranted']),
        ),
      ).toEqual([{ route: 'POST /invoices', message: MESSAGE }]);
    }),
  );

  it(
    'flags a write route with a read grant beside a write one, since any grant lets a caller in',
    covers(['ACCESS-SEC-046', 'ACCESS-OPT-016'], () => {
      expect(
        audit(
          ...routesOf(InvoiceController, [
            'POST /invoices/either',
            'eitherGranted',
          ]),
        ),
      ).toEqual([{ route: 'POST /invoices/either', message: MESSAGE }]);
    }),
  );

  it(
    'counts a route on every method as a write',
    covers('ACCESS-SEC-046', () => {
      expect(
        audit(
          ...routesOf(InvoiceController, ['ALL /invoices/any', 'anyMethod']),
        ),
      ).toEqual([{ route: 'ALL /invoices/any', message: MESSAGE }]);
    }),
  );

  it(
    'passes a read grant on the methods that only read, and flags it on any other',
    covers('ACCESS-SEC-046', () => {
      const flagged = [
        'GET',
        'HEAD',
        'OPTIONS',
        'SEARCH',
        'PROPFIND',
        'QUERY',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'PROPPATCH',
      ].filter(
        (method) =>
          audit(...routesOf(InvoiceController, [`${method} /invoices`, 'list']))
            .length > 0,
      );

      expect(flagged).toEqual(['POST', 'PUT', 'PATCH', 'DELETE', 'PROPPATCH']);
    }),
  );

  it(
    'flags a write route under a controller’s read grant',
    covers('ACCESS-SEC-046', () => {
      expect(
        audit(...routesOf(ReportController, ['POST /reports', 'create'])),
      ).toEqual([{ route: 'POST /reports', message: MESSAGE }]);
    }),
  );

  it(
    'reads a route’s own grants in place of its controller’s, as the guard does',
    covers('ACCESS-SEC-046', () => {
      expect(
        audit(
          ...routesOf(ReportController, ['POST /reports/own', 'createOwn']),
        ),
      ).toEqual([]);
    }),
  );

  it(
    'passes write routes granting create or a verb of your own, read routes granting read, and leaves ungranted routes to requireAcl',
    covers(['ACCESS-SEC-046', 'ACCESS-FEAT-031'], () => {
      expect(
        audit(
          ...routesOf(
            InvoiceController,
            ['GET /invoices', 'list'],
            ['POST /invoices/created', 'createGranted'],
            ['POST /invoices/approved', 'approveGranted'],
            ['DELETE /invoices/ungranted', 'ungranted'],
          ),
        ),
      ).toEqual([]);
    }),
  );

  it(
    'fails startup in an application',
    covers(['ACCESS-SEC-046', 'ACCESS-OPT-016'], async () => {
      const moduleRef = await Test.createTestingModule({
        imports: [
          CoreModule.forRoot({ routeAudit: {} }),
          AccessControlModule.forRoot({
            settings: { grants: {} },
            actorResolver: headerActorResolverFixture,
          }),
        ],
        controllers: [ReportController],
      }).compile();

      // `close` waits on the start, so it rejects with the same error.
      const failure = await moduleRef
        .init()
        .finally(() => moduleRef.close())
        .catch((error: unknown) => error);

      expect(failure).toBeInstanceOf(RouteAuditFailedException);
      expect(failure).toHaveProperty(
        'message',
        'The route audit found 1 violation(s):\n' +
          `  - [requireWriteGrants] POST /reports: ${MESSAGE}`,
      );
    }),
  );

  /** Starts an application auditing `controllers`, returning what failed. */
  const startWith = async (
    allow: string[],
    controllers: Type[] = [ReportController],
  ): Promise<unknown> => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        CoreModule.forRoot({
          routeAudit: { allow: { requireWriteGrants: allow } },
        }),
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
  };

  it(
    'starts with the flagged route listed in allow',
    covers('ACCESS-OVR-003', async () => {
      expect(await startWith(['POST /reports'])).toBeUndefined();
    }),
  );

  it(
    'fails startup on an allow entry that names no route',
    covers('ACCESS-OVR-003', async () => {
      expect(
        await startWith(['POST /reports', 'POST /reportz']),
      ).toHaveProperty(
        'message',
        'The route audit found 1 violation(s):\n' +
          "  - [allow] POST /reportz: exempts nothing under requireWriteGrants: no route has this id, or requireWriteGrants doesn't flag it. Remove the entry.",
      );
    }),
  );

  it(
    'fails startup on an allow entry that names several routes',
    covers('ACCESS-OVR-003', async () => {
      expect(
        await startWith(
          ['POST /reports'],
          [ReportController, SameRouteController],
        ),
      ).toHaveProperty(
        'message',
        'The route audit found 1 violation(s):\n' +
          '  - [allow] POST /reports: names 2 routes under requireWriteGrants; an exemption names one route. Give the routes different paths, versions or hosts.',
      );
    }),
  );

  it(
    'fails startup on an allow entry that exempts nothing the rule flags',
    covers('ACCESS-OVR-003', async () => {
      const failure = await startWith(['POST /reports', 'POST /reports/own']);

      expect(failure).toBeInstanceOf(RouteAuditFailedException);
      expect(failure).toHaveProperty(
        'message',
        'The route audit found 1 violation(s):\n' +
          "  - [allow] POST /reports/own: exempts nothing under requireWriteGrants: no route has this id, or requireWriteGrants doesn't flag it. Remove the entry.",
      );
    }),
  );
});
