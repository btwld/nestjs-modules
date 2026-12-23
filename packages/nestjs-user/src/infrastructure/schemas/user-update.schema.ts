import { z } from 'zod';

import { conformsTo, withOpenApi } from '@concepta/nestjs-core';

import { type UserUpdatableInterface } from '../../domain/interfaces/user-updatable.interface.js';

/**
 * Used only as a request body — not a named OpenAPI component (no
 * `withNamedComponent`). No `id` field: `update-user-request.handler.ts`
 * reads `id` from the route param (`context.params.id`), never from the
 * body, and `UserUpdatableInterface` doesn't declare it.
 *
 * `email` carries `.email()` — see `user.schema.ts` for why the response
 * schema doesn't share this check.
 */
export const userUpdateSchema = withOpenApi(
  conformsTo<UserUpdatableInterface>()(
    z.object({
      email: z.string().email().optional().meta({ description: 'Email' }),
      active: z.boolean().optional().meta({ description: 'Active' }),
    }),
  ),
);
