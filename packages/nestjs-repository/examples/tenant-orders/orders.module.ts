import { z } from 'zod';

import {
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Patch,
  type PlainLiteralObject,
  Post,
  StandardSchemaValidationPipe,
  UseGuards,
} from '@nestjs/common';

import { AppContextHost, Ctx } from '@bitwild/nestjs-core';
import {
  InjectDynamicRepository,
  type RepositoryInterface,
  RepositoryModule,
  TransactionScope,
  Where,
} from '@bitwild/nestjs-repository';

import { type OrderEntity } from './order.entity.js';
import { TenantGuard } from './tenant.row-scope.js';

// Only what a caller may set: anything else in the body is dropped.
const orderBody = z.object({ number: z.string().min(1) });
type OrderBody = z.infer<typeof orderBody>;

// The pipe checks the schema. Without it, the schema does nothing.
const checked = {
  schema: orderBody,
  pipes: [new StandardSchemaValidationPipe()],
};

@Injectable()
export class OrdersService {
  constructor(
    @InjectDynamicRepository('order')
    private readonly orders: RepositoryInterface<OrderEntity>,
    private readonly transactions: TransactionScope,
  ) {}

  list(ctx: PlainLiteralObject) {
    return this.orders.find({ ctx });
  }

  create(ctx: PlainLiteralObject, number: string) {
    return this.orders.create({ number }, { ctx });
  }

  rename(ctx: PlainLiteralObject, id: string, number: string) {
    // Inside the run, pass txCtx, not ctx.
    return this.transactions.run(ctx, async (txCtx) => {
      const order = await this.orders.findOne({
        where: Where.eq('id', id),
        ctx: txCtx,
      });
      if (!order) throw new NotFoundException();
      return this.orders.update(order, { number }, { ctx: txCtx });
    });
  }
}

@Controller('orders')
@UseGuards(TenantGuard)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  list(@Ctx() ctx: AppContextHost) {
    return this.orders.list(ctx);
  }

  @Post()
  create(@Ctx() ctx: AppContextHost, @Body(checked) body: OrderBody) {
    return this.orders.create(ctx, body.number);
  }

  @Patch(':id')
  rename(
    @Ctx() ctx: AppContextHost,
    @Param('id') id: string,
    @Body(checked) body: OrderBody,
  ) {
    return this.orders.rename(ctx, id, body.number);
  }
}

@Module({
  imports: [RepositoryModule.forFeature(['order'])],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
