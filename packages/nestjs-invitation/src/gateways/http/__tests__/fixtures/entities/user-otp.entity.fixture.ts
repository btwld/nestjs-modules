import { Entity } from 'typeorm';

import { OtpSqliteEntity } from '@bitwild/nestjs-otp/optional/typeorm';

@Entity()
export class UserOtpEntityFixture extends OtpSqliteEntity {}
