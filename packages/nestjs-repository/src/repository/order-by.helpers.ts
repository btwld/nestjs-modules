import { type PlainLiteralObject } from '@nestjs/common';

import { RepositoryQueryException } from '../exceptions/repository-query.exception.js';

import {
  type OrderSortKeyAsc,
  type OrderSortKeyDesc,
} from './interfaces/order-sort-key.interface.js';
import {
  type EntityColumn,
  type OrderClause,
  type OrderSortKey,
  SortOrder,
} from './repository.types.js';

/**
 * Order clause builder with both static and instance APIs.
 *
 * @example Static usage (pass Entity as generic per call):
 * ```typescript
 * repository.find(OrderBy.order(OrderBy.asc<User>('name')));
 * repository.find(OrderBy.order(OrderBy.desc<User>('createdAt'), OrderBy.asc<User>('name')));
 * ```
 *
 * @example Typed builder (Entity bound via factory):
 * ```typescript
 * const o = OrderBy.for<User>();
 * repository.find(o.order(o.desc('createdAt'), o.asc('name')));
 * ```
 */
export class OrderBy<Entity extends PlainLiteralObject = PlainLiteralObject> {
  // ═══════════════════════════════════════════════════════════════════════════
  // Static API
  // ═══════════════════════════════════════════════════════════════════════════

  static asc<E extends PlainLiteralObject = PlainLiteralObject>(
    field: EntityColumn<E>,
  ): OrderSortKeyAsc<E> {
    return { field, order: SortOrder.ASC };
  }

  static desc<E extends PlainLiteralObject = PlainLiteralObject>(
    field: EntityColumn<E>,
  ): OrderSortKeyDesc<E> {
    return { field, order: SortOrder.DESC };
  }

  /**
   * Tag an OrderSortKey with a relation name.
   *
   * The relation must be joined and to-one: a sort on a to-many relation is
   * refused, since a row holds many rows of a to-many relation.
   *
   * @example
   * ```typescript
   * OrderBy.rel('company', OrderBy.asc('name'))
   * // => { field: 'name', order: 'ASC', relation: 'company' }
   * ```
   */
  static rel<
    E extends PlainLiteralObject = PlainLiteralObject,
    K extends OrderSortKey<E> = OrderSortKey<E>,
  >(relation: string, key: K): K {
    return { ...key, relation };
  }

  /**
   * Parse a dot-notation field and tag the key with the extracted relation.
   * As with `rel`, the relation must be joined and to-one.
   *
   * @example
   * ```typescript
   * OrderBy.relDot('blog.title', OrderBy.asc('title'))
   * // => { field: 'title', order: 'ASC', relation: 'blog' }
   * ```
   */
  static relDot<
    E extends PlainLiteralObject = PlainLiteralObject,
    K extends OrderSortKey<E> = OrderSortKey<E>,
  >(dotField: string, key: K): K {
    const parts = dotField.split('.');
    if (parts.length === 1) return key;
    if (parts.length !== 2 || !parts[0]) {
      // Built before any repository: no entity key to name.
      throw new RepositoryQueryException(undefined, {
        safeMessage: undefined,
        message: 'relDot expects "relation.field" dot notation, got "%s"',
        messageParams: [
          String(dotField)
            .replace(/[^\w.]/g, '')
            .substring(0, 100),
        ],
        fault: 'usage',
      });
    }
    return { ...key, relation: parts[0] };
  }

  static order(...keys: OrderSortKey[]): { order: OrderClause } {
    return { order: keys };
  }

  static for<E extends PlainLiteralObject>(): OrderBy<E> {
    return new OrderBy<E>();
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Instance API (field names checked against Entity)
  // ═══════════════════════════════════════════════════════════════════════════

  asc(field: EntityColumn<Entity>): OrderSortKeyAsc<Entity> {
    return OrderBy.asc(field);
  }

  desc(field: EntityColumn<Entity>): OrderSortKeyDesc<Entity> {
    return OrderBy.desc(field);
  }

  /**
   * Tag a sort key on a related entity's columns with the relation name —
   * see `OrderBy.rel`.
   */
  rel<
    E extends PlainLiteralObject = PlainLiteralObject,
    K extends OrderSortKey<E> = OrderSortKey<E>,
  >(relation: string, key: K): K {
    return OrderBy.rel(relation, key);
  }

  /**
   * Tag a sort key on a related entity's columns with the relation named in
   * `relation.field` dot notation — see `OrderBy.relDot`.
   */
  relDot<
    E extends PlainLiteralObject = PlainLiteralObject,
    K extends OrderSortKey<E> = OrderSortKey<E>,
  >(dotField: string, key: K): K {
    return OrderBy.relDot(dotField, key);
  }

  order(...keys: OrderSortKey<Entity>[]): { order: OrderClause<Entity> } {
    return { order: keys };
  }
}
