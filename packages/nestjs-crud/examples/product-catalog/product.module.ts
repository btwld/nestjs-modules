import { Module } from '@nestjs/common';

import { Operation } from '@bitwild/nestjs-core';
import {
  CrudExclude,
  CrudJoin,
  CrudLimit,
  CrudModule,
  CrudSort,
} from '@bitwild/nestjs-crud';

import { type ProductEntity } from './product.entity.js';
import {
  productBatchSchema,
  productCreateSchema,
  productListSchema,
  productPageSchema,
  productSchema,
  productUpdateSchema,
} from './product.schemas.js';

@Module({
  imports: [
    CrudModule.forFeature<ProductEntity>({
      crud: {
        controller: {
          path: 'products',
          // The key the entity is registered under in RepositoryModule.
          entity: 'product',
          response: { resource: productSchema, paginated: productPageSchema },
          // Covers every write. The list and read stay outside.
          transactional: true,
          extraDecorators: [
            // Lists and reads don't even fetch the cost.
            CrudExclude<ProductEntity>(['cost']),
            CrudJoin([{ relation: 'category' }]),
          ],
        },
        operations: [
          {
            operation: Operation.List,
            extraDecorators: [
              CrudSort<ProductEntity>([{ field: 'name', order: 'ASC' }]),
              CrudLimit(20),
            ],
          },
          { operation: Operation.Read },
          {
            operation: Operation.Create,
            request: { body: productCreateSchema },
          },
          {
            operation: Operation.CreateBatch,
            request: { bodyBatch: productBatchSchema },
            response: { serialization: { resource: productListSchema } },
          },
          {
            operation: Operation.Update,
            // Two people may edit one product: the later save must name the
            // version it started from.
            request: { body: productUpdateSchema, requireVersion: true },
          },
          { operation: Operation.SoftDelete },
          { operation: Operation.Restore },
        ],
      },
    }),
  ],
})
export class ProductModule {}
