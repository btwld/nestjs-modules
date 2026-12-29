import { type ReferenceIdInterface } from '@bitwild/nestjs-core';

export interface VersionedEntityInterfaceFixture extends ReferenceIdInterface {
  name: string;
  version: number;
  dateDeleted: Date | null;
}
