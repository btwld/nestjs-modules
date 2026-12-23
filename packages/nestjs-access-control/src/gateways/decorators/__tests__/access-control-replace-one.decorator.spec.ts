import { covers } from '@tsyche/assurance-ledger/covers';

import { Controller } from '@nestjs/common';

import { ActionEnum } from '@concepta/nestjs-core';

import { ACCESS_CONTROL_MODULE_GRANT_METADATA } from '../../../access-control.constants.js';
import { AccessControlReplaceOne } from '../access-control-replace-one.decorator.js';

describe('@AccessControlUpdateOne', () => {
  const resource = 'a_protected_resource';

  @Controller()
  class TestController {
    @AccessControlReplaceOne(resource)
    replaceOne() {
      return null;
    }
  }

  const controller = new TestController();

  describe('enhance controller method with access control', () => {
    it(
      'should have grants metadata',
      covers(['ACCESS-SEC-016', 'ACCESS-FEAT-012'], () => {
        const grants = Reflect.getMetadata(
          ACCESS_CONTROL_MODULE_GRANT_METADATA,
          controller.replaceOne,
        );

        expect(grants).toEqual([
          {
            resource: resource,
            action: ActionEnum.UPDATE,
          },
        ]);
      }),
    );
  });
});
