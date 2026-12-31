import { Entity } from 'typeorm';

import { UserCredentialSqliteEntity } from '@bitwild/nestjs-user/optional/typeorm';

@Entity()
export class UserCredentialEntityFixture extends UserCredentialSqliteEntity {}
