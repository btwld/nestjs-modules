import { Column, Unique } from 'typeorm';

import { ReferenceId } from '@bitwild/nestjs-core';
import { CommonPostgresEntity } from '@bitwild/nestjs-repository-typeorm/postgres';

import { CacheInterface } from '../../../domain/interfaces/cache.interface.js';

/**
 * Cache Postgres Entity
 */
@Unique(['key', 'type', 'assigneeId'])
export abstract class CachePostgresEntity
  extends CommonPostgresEntity
  implements CacheInterface
{
  @Column()
  type!: string;

  @Column()
  key!: string;

  @Column({ type: 'jsonb', nullable: true })
  data!: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  expirationDate!: Date | null;

  @Column({ type: 'uuid' })
  assigneeId!: ReferenceId;
}
