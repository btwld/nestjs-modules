/**
 * Minimal structural interfaces for TypeORM internal metadata types.
 *
 * TypeORM's ColumnMetadata and RelationMetadata are not part of the public API
 * and are only accessible via deep subpath imports that are not compatible with
 * all moduleResolution strategies. These structural interfaces describe only the
 * properties accessed by this package — TypeORM's runtime objects satisfy them.
 */

/**
 * Join column shape as used for FK/PK column metadata.
 */
export interface TypeOrmJoinColumnMetadata {
  readonly propertyName: string;
  readonly referencedColumn?: {
    readonly propertyName: string;
    readonly isPrimary?: boolean;
  };
}

/**
 * Minimal shape of TypeORM's ColumnMetadata used by this package.
 */
export interface TypeOrmColumnMetadata {
  readonly propertyName: string;
  readonly isPrimary: boolean;
  readonly isDeleteDate: boolean;
  readonly isVersion: boolean;
  /**
   * The type as declared on the entity: a constructor such as `Number`, or a
   * database type name such as `'varchar'`.
   */
  readonly type: unknown;
  /** Whether the column holds a list of values of its type. */
  readonly isArray?: boolean;
  /** What converts the stored value to the one the entity holds, if any. */
  readonly transformer?: unknown;
  readonly generationStrategy?: string;
  readonly relationMetadata?: { readonly propertyName: string };
}

/**
 * Minimal shape of the table naming on TypeORM's EntityMetadata: `tableName`
 * carries no schema, and `database` is set only where the entity names one.
 */
export interface TypeOrmTableMetadata {
  readonly tableName: string;
  readonly database?: string;
}

/**
 * Minimal shape of the inverse-relation properties accessed by this package.
 * Only the fields that mapNonOwning / mapManyToManyNonOwner actually read are
 * required here — this lets test mocks supply partial objects.
 */
export interface TypeOrmInverseRelation {
  readonly joinColumns: readonly TypeOrmJoinColumnMetadata[];
  readonly inverseJoinColumns?: readonly TypeOrmJoinColumnMetadata[];
  readonly junctionEntityMetadata?: TypeOrmTableMetadata;
}

/**
 * Minimal shape of TypeORM's RelationMetadata used by this package.
 */
export interface TypeOrmRelationMetadata {
  readonly propertyName: string;
  readonly inverseEntityMetadata: TypeOrmTableMetadata & {
    readonly name: string;
    readonly columns: readonly TypeOrmColumnMetadata[];
  };
  readonly isOneToMany: boolean;
  readonly isManyToMany: boolean;
  readonly isManyToManyOwner: boolean;
  readonly isOwning: boolean;
  readonly joinColumns: readonly TypeOrmJoinColumnMetadata[];
  readonly inverseJoinColumns: readonly TypeOrmJoinColumnMetadata[];
  readonly junctionEntityMetadata?: TypeOrmTableMetadata;
  readonly inverseRelation?: TypeOrmInverseRelation;
}
