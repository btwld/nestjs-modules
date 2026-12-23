import { covers } from '@tsyche/assurance-ledger/covers';

import { Controller } from '@nestjs/common';

import { ActionEnum } from '@concepta/nestjs-core';

import { ACCESS_CONTROL_MODULE_GRANT_METADATA } from '../../../access-control.constants.js';
import { AccessControlRestoreOne } from '../access-control-restore-one.decorator.js';

describe('@AccessControlRestoreOne', () => {
  const resource = 'a_protected_resource';

  @Controller()
  class TestController {
    @AccessControlRestoreOne(resource)
    restoreOne() {
      return null;
    }
  }

  const controller = new TestController();

  describe('enhance controller method with access control', () => {
    it(
      'should have restore grants metadata',
      covers(['ACCESS-SEC-016', 'ACCESS-FEAT-012'], () => {
        const grants = Reflect.getMetadata(
          ACCESS_CONTROL_MODULE_GRANT_METADATA,
          controller.restoreOne,
        );

        expect(grants).toEqual([
          {
            resource: resource,
            action: ActionEnum.RESTORE,
          },
        ]);
      }),
    );
  });
});
