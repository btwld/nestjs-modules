import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

import { CommonSqliteEntity } from '@bitwild/nestjs-repository-typeorm/sqlite';

import { CategoryEntity } from './category.entity.js';

// CommonSqliteEntity adds the id, the version and the dates, the date a row
// was soft deleted included.
@Entity('product')
export class ProductEntity extends CommonSqliteEntity {
  @Column({ type: 'varchar' })
  name!: string;

  /** In cents. */
  @Column({ type: 'integer' })
  price!: number;

  /** What the shop pays for it, in cents. Not for customers. */
  @Column({ type: 'integer' })
  cost!: number;

  @Column({ type: 'varchar' })
  categoryId!: string;

  @ManyToOne(() => CategoryEntity)
  @JoinColumn({ name: 'categoryId' })
  category?: CategoryEntity;
}
