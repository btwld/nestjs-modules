import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CoreModule } from '@bitwild/nestjs-core';
import { CrudModule } from '@bitwild/nestjs-crud';
import { RepositoryModule } from '@bitwild/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@bitwild/nestjs-repository-typeorm/sqlite';

import { DemoActorGuard } from '../shared/demo-actor.guard.js';

import { CatalogPolicy } from './catalog.policy.js';
import { CategoryModule } from './category.controller.js';
import { CategoryEntity } from './category.entity.js';
import { ProductEntity } from './product.entity.js';
import { ProductModule } from './product.module.js';

@Module({
  imports: [
    CoreModule.forRoot({}),
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: ':memory:',
      synchronize: true, // development only
      entities: [ProductEntity, CategoryEntity],
    }),
    RepositoryModule.forRoot({
      adapters: [
        {
          adapter: TypeOrmSqliteRepositoryModule,
          entities: [
            { key: 'product', entity: ProductEntity },
            { key: 'category', entity: CategoryEntity },
          ],
        },
      ],
    }),
    // Without a requestPolicy, every request runs.
    CrudModule.forRoot({ requestPolicy: new CatalogPolicy() }),
    ProductModule,
    CategoryModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: DemoActorGuard }],
})
export class AppModule {}
