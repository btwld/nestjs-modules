import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CoreModule } from '@bitwild/nestjs-core';
import { RepositoryModule } from '@bitwild/nestjs-repository';
import { TypeOrmSqliteRepositoryModule } from '@bitwild/nestjs-repository-typeorm/sqlite';

import { OrderEntity } from './order.entity.js';
import { OrdersModule } from './orders.module.js';
import {
  TenantRowScope,
  TenantRowScopeModule,
  TenantScopeOverlay,
} from './tenant.row-scope.js';

@Module({
  imports: [
    CoreModule.forRoot({}),
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: ':memory:',
      synchronize: true, // development only
      entities: [OrderEntity],
    }),
    RepositoryModule.forRoot({
      imports: [TenantRowScopeModule],
      requireRowScopeDeclaration: true,
      adapters: [
        {
          adapter: TypeOrmSqliteRepositoryModule,
          entities: [
            {
              key: 'order',
              entity: OrderEntity,
              rowScope: { access: 'scoped', resolver: TenantRowScope },
            },
          ],
        },
      ],
    }),
    OrdersModule,
  ],
  providers: [{ provide: APP_INTERCEPTOR, useClass: TenantScopeOverlay }],
})
export class AppModule {}
