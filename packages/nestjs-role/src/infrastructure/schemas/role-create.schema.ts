import { z } from 'zod';

import { conformsTo, withOpenApi } from '@concepta/nestjs-core';

import { type RoleCreatableInterface } from '../../domain/interfaces/role-creatable.interface.js';

/**
 * Used only as a request body — not a named OpenAPI component (no
 * `withNamedComponent`). `name` is required and rejects a blank or
 * whitespace-only value (`.trim().min(1)`). `description` is optional and
 * defaults to `''`.
 */
export const roleCreateSchema = withOpenApi(
  conformsTo<RoleCreatableInterface>()(
    z.object({
      name: z.string().trim().min(1).meta({ description: 'Name of the role' }),
      description: z
        .string()
        .default('')
        .meta({ description: 'Description of the role' }),
    }),
  ),
);
