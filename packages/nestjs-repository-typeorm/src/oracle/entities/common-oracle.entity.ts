import { PrimaryGeneratedColumn } from 'typeorm';

import { AuditInterface, ReferenceIdInterface } from '@bitwild/nestjs-core';

import { AuditOracleEntity } from './audit-oracle.entity.js';

export abstract class CommonOracleEntity
  extends AuditOracleEntity
  implements ReferenceIdInterface, AuditInterface
{
  @PrimaryGeneratedColumn('uuid')
  id!: string;
}
