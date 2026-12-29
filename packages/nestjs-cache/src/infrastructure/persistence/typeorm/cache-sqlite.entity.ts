import { Column, Unique } from 'typeorm';

import { ReferenceId } from '@bitwild/nestjs-core';
import { CommonSqliteEntity } from '@bitwild/nestjs-repository-typeorm/sqlite';

import { CacheInterface } from '../../../domain/interfaces/cache.interface.js';

/**
 * Cache Sqlite Entity
 */

@Unique(['key', 'type', 'assigneeId'])
export abstract class CacheSqliteEntity
  extends CommonSqliteEntity
  implements CacheInterface
{
  @Column()
  key!: string;

  @Column()
  type!: string;

  @Column({ type: 'text', nullable: true })
  data!: string;

  @Column({ type: 'datetime', nullable: true })
  expirationDate!: Date | null;

  @Column({ type: 'uuid' })
  assigneeId!: ReferenceId;
}
