import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';

import { AccessControlModule } from '@bitwild/nestjs-access-control';
import { CoreModule } from '@bitwild/nestjs-core';

import { DemoAuthGuard } from '../shared/demo-auth.guard.js';

import { InvoiceController } from './invoice.controller.js';
import { invoiceGrants, userRoles } from './invoice.grants.js';
import { InvoiceStore } from './invoice.store.js';

@Module({
  imports: [
    // Startup fails on a route with no grant.
    CoreModule.forRoot({ routeAudit: {} }),
    AccessControlModule.forRoot({
      settings: { grants: invoiceGrants },
      actorResolver: {
        // request.user is the user your authentication guard verified.
        actorFor: async (_ctx, context) => {
          const user = context
            ?.switchToHttp()
            .getRequest<{ user?: { id: string } }>().user;

          return user
            ? { kind: 'role', roles: userRoles[user.id] ?? [], userId: user.id }
            : undefined;
        },
      },
    }),
  ],
  controllers: [InvoiceController],
  // A global guard runs before the check a route's grant adds.
  providers: [InvoiceStore, { provide: APP_GUARD, useClass: DemoAuthGuard }],
})
export class RoleBasedApiModule {}
