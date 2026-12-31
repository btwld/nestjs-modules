import { Entity } from 'typeorm';

import { UserSqliteEntity } from '@bitwild/nestjs-user/optional/typeorm';

@Entity()
export class UserEntityFixture extends UserSqliteEntity {}
