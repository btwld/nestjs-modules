import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  Module,
} from '@nestjs/common';

import { ContextOverlayInterceptor } from '@bitwild/nestjs-core';
import { RowScopeBase, RowScopeCtx } from '@bitwild/nestjs-repository';

/** Rows belong to the tenant in their own `tenantId` column. */
@Injectable()
export class TenantRowScope extends RowScopeBase<{ tenantId?: string }> {
  constructor() {
    super({ scope: ['tenantId'] });
  }
}

/** The signed-in user's tenant. An empty string counts as none. */
function tenantOf(context: ExecutionContext): string | undefined {
  const request = context
    .switchToHttp()
    .getRequest<{ user?: { tenantId?: string } }>();

  return request.user?.tenantId || undefined;
}

/** Puts the signed-in user's tenant on the ctx of every request. */
@Injectable()
export class TenantScopeOverlay extends ContextOverlayInterceptor {
  readonly ref = RowScopeCtx;

  attach(context: ExecutionContext): void {
    // Always defined, even with no tenant: the repository then refuses.
    this.appContext(context).defineOverlay(
      RowScopeCtx,
      { tenantId: tenantOf(context) },
      { immutable: true },
    );
  }
}

/** Refuses a caller with no tenant before their request body is checked. */
@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    return tenantOf(context) !== undefined;
  }
}

@Module({ providers: [TenantRowScope], exports: [TenantRowScope] })
export class TenantRowScopeModule {}
