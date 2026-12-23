import { z } from 'zod';

import { conformsTo, withNamedComponent } from '@concepta/nestjs-core';
import { mutableAggregateSchema } from '@concepta/nestjs-core/aggregate';

import { type UserInterface } from '../../domain/interfaces/user.interface.js';

/**
 * `email` is intentionally a plain `z.string()` here (no `.email()` format
 * check): format is validated on writes, by `userCreateSchema`/
 * `userUpdateSchema`. A format check here would turn reading an
 * already-stored malformed email into a 500.
 */
export const userSchema = withNamedComponent(
  conformsTo<UserInterface>()(
    mutableAggregateSchema.extend({
      email: z.string().meta({ description: 'Email' }),
      username: z.string().meta({ description: 'Username' }),
      active: z.boolean().meta({ description: 'Active' }),
    }),
  ),
  'User',
);
