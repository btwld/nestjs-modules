import { z } from 'zod';

import { conformsTo, withOpenApi } from '@concepta/nestjs-core';
import { type PasswordStorageInterface } from '@concepta/nestjs-password';

/**
 * Exported from `index.ts`; not used by any wired CRUD operation — the
 * create path takes a plaintext `password` (see `userCreateSchema`). Not a
 * named OpenAPI component.
 */
export const userPasswordHashSchema = withOpenApi(
  conformsTo<PasswordStorageInterface>()(
    z.object({
      passwordHash: z.string().meta({ description: 'Password hash' }),
    }),
  ),
);
