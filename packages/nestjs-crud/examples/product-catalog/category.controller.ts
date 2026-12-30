import { z } from 'zod';

import { Inject, Module } from '@nestjs/common';

import { Ctx, withNamedComponent, withOpenApi } from '@bitwild/nestjs-core';
import {
  CrudAdapterResolver,
  CrudBody,
  type CrudContextInterface,
  CrudController,
  CrudCreate,
  CrudCtx,
  CrudList,
  CrudModule,
  type CrudResolverInterface,
  paginatedSchema,
} from '@bitwild/nestjs-crud';

import { type CategoryEntity } from './category.entity.js';

const categorySchema = withNamedComponent(
  z.object({ id: z.string(), name: z.string().optional() }),
  'Category',
);
const categoryPageSchema = withNamedComponent(
  paginatedSchema(categorySchema),
  'CategoryPage',
);
const categoryCreateSchema = withOpenApi(z.object({ name: z.string().min(1) }));

@CrudController({
  path: 'categories',
  entity: 'category',
  response: { resource: categorySchema, paginated: categoryPageSchema },
})
export class CategoryController {
  constructor(
    @Inject(CrudAdapterResolver)
    private readonly resolver: CrudResolverInterface,
  ) {}

  @CrudList()
  list(@Ctx(CrudCtx) ctx: CrudContextInterface<CategoryEntity>) {
    return this.resolver.list(ctx);
  }

  @CrudCreate()
  create(
    @Ctx(CrudCtx) ctx: CrudContextInterface<CategoryEntity>,
    @CrudBody({ schema: categoryCreateSchema })
    body: z.infer<typeof categoryCreateSchema>,
  ) {
    // Your own code goes here. The resolver asks the request policy, then
    // runs the operation.
    return this.resolver.create(ctx, { ...body, name: body.name.trim() });
  }
}

@Module({
  imports: [
    CrudModule.forFeature<CategoryEntity>({
      crud: { controller: { class: CategoryController } },
    }),
  ],
})
export class CategoryModule {}
