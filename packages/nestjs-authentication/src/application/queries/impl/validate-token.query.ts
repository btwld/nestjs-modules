import { type PlainLiteralObject } from '@nestjs/common';
import { Query } from '@nestjs/cqrs';

export class ValidateTokenQuery extends Query<boolean> {
  constructor(
    public readonly ctx: PlainLiteralObject,
    public readonly payload: PlainLiteralObject,
  ) {
    super();
  }
}
