import { type PlainLiteralObject } from '@nestjs/common';

/**
 * Column metadata for repository introspection.
 */
export interface RepositoryColumnMetadataInterface<
  Entity extends PlainLiteralObject = PlainLiteralObject,
> {
  /** Property name on the entity class */
  name: keyof Entity & string;
  /** Whether this is a primary key column */
  isPrimary: boolean;
  /**
   * Whether this column is the soft-remove date column. Reporting one declares
   * that the adapter supports soft delete for the entity: the column holds a
   * `Date` once set and `null` until then, `softDelete` and `restore` set and
   * clear it, and a read without `withDeleted` leaves out rows where it is
   * set, on the entity and on every relation the read joins. An adapter that
   * does not support soft delete refuses at startup an entity that declares
   * a remove date, rather than reporting it as an ordinary column.
   */
  isRemoveDate: boolean;
  /** Whether this column is the optimistic-locking version column */
  isVersion: boolean;
  /**
   * The kind of value the column holds, when the adapter can tell from the
   * column's declaration: `'number'` for a JavaScript number, `'uuid'` for a
   * UUID string, `'string'` for any other text. Undefined for every other
   * column, such as a date, a boolean, JSON, or a number the entity does not
   * hold as a JavaScript number, like a decimal held as a string.
   */
  kind?: 'number' | 'uuid' | 'string';
}
