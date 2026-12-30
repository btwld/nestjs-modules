import { Column, Entity } from 'typeorm';

import { CommonSqliteEntity } from '@bitwild/nestjs-repository-typeorm/sqlite';

@Entity('category')
export class CategoryEntity extends CommonSqliteEntity {
  @Column({ type: 'varchar' })
  name!: string;
}
