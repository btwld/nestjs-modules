import { ForbiddenException } from '@nestjs/common';

import { ActorCtx, AppContextHost, Operation } from '@bitwild/nestjs-core';
import {
  type CrudRequestInterface,
  type CrudRequestPolicyInterface,
} from '@bitwild/nestjs-crud';

// The fields a customer may filter or sort by, for each entity. This policy
// decides every CRUD route, so an entity or a column added later is private
// until it is listed here.
const PUBLIC_FIELDS = new Map([
  ['product', ['name', 'price', 'categoryId', 'category.name']],
  ['category', ['name']],
]);

/**
 * Staff may do anything. Everyone else may only list and read, and may not
 * learn about a private column, or a deleted row, from how a query answers.
 */
export class CatalogPolicy implements CrudRequestPolicyInterface {
  check({ ctx }: CrudRequestInterface): void {
    const host = AppContextHost.from(ctx);
    const actor = host.supports(ActorCtx) ? host.with(ActorCtx) : undefined;
    if (actor?.kind === 'role' && actor.roles.includes('staff')) return;

    // The operation, not `ctx.action`, which counts a restore as an update.
    const isRead = [Operation.List, Operation.Read].includes(ctx.operation);
    const fields = PUBLIC_FIELDS.get(ctx.entity);
    if (!isRead || !fields) throw new ForbiddenException();

    const { filter, or, sort, search, includeDeleted } = ctx.query;
    const isPrivate = [...filter, ...or, ...sort].some(
      ({ field, relation }) =>
        !fields.includes(relation ? `${relation}.${field}` : field),
    );

    // `s` can nest conditions at any depth, so customers don't get it.
    if (isPrivate || search || includeDeleted) throw new ForbiddenException();
  }
}
