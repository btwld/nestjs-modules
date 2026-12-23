import { type applyDecorators } from '@nestjs/common';

import { ActionEnum } from '@concepta/nestjs-core';

import { AccessControlGrant } from './access-control-grant.decorator.js';

/**
 * Restore one resource grant shortcut: the `restore` action, the one the
 * repository's `restore` asks for. Put it on CRUD's restore route, whose
 * repository call is a `restore`.
 *
 * @param resource - The grant resource.
 */
export const AccessControlRestoreOne = (
  resource: string,
): ReturnType<typeof applyDecorators> =>
  AccessControlGrant({ resource, action: ActionEnum.RESTORE });
