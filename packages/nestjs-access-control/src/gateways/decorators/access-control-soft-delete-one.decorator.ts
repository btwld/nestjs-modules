import { type applyDecorators } from '@nestjs/common';

import { ActionEnum } from '@concepta/nestjs-core';

import { AccessControlGrant } from './access-control-grant.decorator.js';

/**
 * Soft delete one resource grant shortcut: the `softDelete` action, the one
 * the repository's `softDelete` asks for. Put it on CRUD's soft delete
 * route, whose repository call is a `softDelete`.
 *
 * @param resource - The grant resource.
 */
export const AccessControlSoftDeleteOne = (
  resource: string,
): ReturnType<typeof applyDecorators> =>
  AccessControlGrant({ resource, action: ActionEnum.SOFT_DELETE });
