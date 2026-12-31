import { Column } from 'typeorm';

import { ReferenceId } from '@bitwild/nestjs-core';
import { CommonPostgresEntity } from '@bitwild/nestjs-repository-typeorm/postgres';

import { OtpInterface } from '../../../domain/interfaces/otp.interface.js';

/**
 * Otp Postgres Entity
 */
export abstract class OtpPostgresEntity
  extends CommonPostgresEntity
  implements OtpInterface
{
  @Column()
  category!: string;

  @Column({ nullable: true })
  type!: string;

  @Column()
  passcode!: string;

  @Column({ type: 'timestamptz' })
  expirationDate!: Date;

  @Column({ default: true })
  active!: boolean;

  @Column({ type: 'uuid' })
  assigneeId!: ReferenceId;
}
