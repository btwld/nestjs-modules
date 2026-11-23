import { type PlainLiteralObject } from '@nestjs/common';

import {
  type EntityColumn,
  type JoinClause,
  type OrderSortKey,
  type WhereClause,
} from '@concepta/nestjs-repository';

import { type QueryFilterOption } from '../query-filter-option.type.js';

export interface CrudQueryOptionsInterface<T extends PlainLiteralObject> {
  allow?: EntityColumn<T>[];
  exclude?: EntityColumn<T>[];
  persist?: EntityColumn<T>[];
  /**
   * The route's default filter, ANDed into every read's where. When both
   * the method and the class give one, the route's context holds the
   * clauses of both, ANDed.
   */
  filter?: QueryFilterOption<T> | WhereClause[];
  sort?: OrderSortKey<T>[];
  limit?: number;
  /**
   * The most rows a list returns; a larger limit is taken as this. With
   * none, the module's settings give it (100 by default). `false` leaves the
   * route uncapped.
   */
  maxLimit?: number | false;
  cache?: number | false;
  join?: JoinClause[];
}
