import { z } from 'zod';

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  StandardSchemaValidationPipe,
} from '@nestjs/common';

import {
  AccessControlCreateOne,
  AccessControlDeleteOne,
  AccessControlReadMany,
  AccessControlReadOne,
  AccessControlService,
  AccessControlUpdateOne,
  accessFieldPaths,
} from '@bitwild/nestjs-access-control';
import { type AppContextHost, Ctx } from '@bitwild/nestjs-core';

import { type InvoiceInterface } from './invoice.interface.js';
import { InvoiceStore } from './invoice.store.js';

// The fields a caller may send at all: anything else in the body is dropped.
// The rules then say which of them each role may set.
const newInvoice = z.object({
  customer: z.string().min(1),
  amount: z.number().positive(),
  status: z.enum(['draft', 'sent', 'paid']),
  internalNotes: z.string(),
});
const invoiceChanges = newInvoice.partial();

// The pipe checks the schema. Without it, the schema does nothing.
const pipes = [new StandardSchemaValidationPipe()];

@Controller('invoices')
export class InvoiceController {
  constructor(
    private readonly invoices: InvoiceStore,
    private readonly accessControl: AccessControlService,
  ) {}

  @Get()
  @AccessControlReadMany('invoice')
  list(): InvoiceInterface[] {
    return this.invoices.all();
  }

  @Get(':id')
  @AccessControlReadOne('invoice')
  one(@Param('id') id: string): InvoiceInterface {
    return this.invoices.find(id);
  }

  @Post()
  @AccessControlCreateOne('invoice')
  async create(
    @Ctx() ctx: AppContextHost,
    @Body({ schema: newInvoice, pipes }) fields: z.infer<typeof newInvoice>,
  ): Promise<InvoiceInterface> {
    await this.accessControl.assertFields(ctx, accessFieldPaths(fields));

    return this.invoices.create(fields);
  }

  @Patch(':id')
  @AccessControlUpdateOne('invoice')
  async update(
    @Ctx() ctx: AppContextHost,
    @Param('id') id: string,
    @Body({ schema: invoiceChanges, pipes })
    changes: z.infer<typeof invoiceChanges>,
  ): Promise<InvoiceInterface> {
    // The route guard checked the resource; a write also checks each field
    // it touches, against the caller's rules for the route's action.
    await this.accessControl.assertFields(ctx, accessFieldPaths(changes));

    return this.invoices.update(id, changes);
  }

  @Delete(':id')
  @AccessControlDeleteOne('invoice')
  remove(@Param('id') id: string): void {
    this.invoices.remove(id);
  }
}
