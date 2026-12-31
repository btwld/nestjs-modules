import { Entity, PrimaryGeneratedColumn } from 'typeorm';

import { ReferenceIdInterface } from '@bitwild/nestjs-core';

/**
 * Api Key Entity Fixture
 */
@Entity()
export class ApiKeyEntityFixture implements ReferenceIdInterface {
  @PrimaryGeneratedColumn('uuid')
  id!: string;
}
