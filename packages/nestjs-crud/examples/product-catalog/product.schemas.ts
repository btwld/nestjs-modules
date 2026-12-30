import { z } from 'zod';

import { withNamedComponent, withOpenApi } from '@bitwild/nestjs-core';
import { createBatchSchema, paginatedSchema } from '@bitwild/nestjs-crud';

// What a response may hold: a column left out here is never sent, so `cost`
// isn't. A field some response can lack is optional: `?select=name` leaves
// out the others, and only a list or read joins the category.
export const productSchema = withNamedComponent(
  z.object({
    id: z.string(),
    name: z.string().optional(),
    price: z.number().optional(),
    categoryId: z.string().optional(),
    category: z.object({ id: z.string(), name: z.string() }).optional(),
    version: z.number().optional(),
  }),
  'Product',
);

export const productPageSchema = withNamedComponent(
  paginatedSchema(productSchema),
  'ProductPage',
);

// What a request may set. Any other key in the body is dropped.
const productFields = z.object({
  name: z.string().min(1),
  price: z.int().nonnegative(),
  cost: z.int().nonnegative(),
  categoryId: z.uuid(),
});

export const productCreateSchema = withOpenApi(productFields);
export const productUpdateSchema = withOpenApi(productFields.partial());
export const productBatchSchema = withOpenApi(
  createBatchSchema(productFields, { max: 100 }),
);

// A batch create answers with an array, not a page.
export const productListSchema = withOpenApi(z.array(productSchema));
