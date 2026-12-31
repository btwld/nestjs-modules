import {
  type AuditInterface,
  type ReferenceIdInterface,
} from '@bitwild/nestjs-core';

export interface TestInterfaceFixture
  extends ReferenceIdInterface, AuditInterface {
  firstName: string;
  lastName?: string | null;
}
