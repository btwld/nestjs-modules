import { covers } from '@tsyche/assurance-ledger/covers';

import { HTTP_CODE_METADATA } from '@nestjs/common/constants.js';

import { CrudDecoratorException } from '../../../exceptions/crud-decorator.exception.js';
import { CrudDelete } from '../../operations/crud-delete.decorator.js';
import { CrudRestore } from '../../operations/crud-restore.decorator.js';
import { CrudController } from '../crud-controller.decorator.js';

/** A base whose delete and restore set nothing of their own. */
class PlainBase {
  @CrudDelete()
  async delete() {}

  @CrudRestore()
  async restore() {}
}

/** A base whose delete returns the row itself. */
class ReturningBase {
  @CrudDelete({ response: { returnDeleted: true } })
  async delete() {}
}

describe('CrudInitResponseStatus on an inherited method', () => {
  it(
    'refuses a controller returnDeleted the inherited delete would need',
    covers('CRUD-FEAT-026', () => {
      const define = () => {
        @CrudController({
          path: 'photo',
          entity: 'photo',
          response: { returnDeleted: true },
        })
        class PhotoController extends PlainBase {}
        return PhotoController;
      };

      expect(define).toThrow(CrudDecoratorException);
      expect(define).toThrow(
        `Method "delete" on PhotoController is inherited, and the controller's returnDeleted is not applied implicitly to an inherited method. Declare the method on PhotoController, or set returnDeleted on its decorator.`,
      );
    }),
  );

  it(
    'refuses a controller returnRestored the inherited restore would need',
    covers('CRUD-FEAT-026', () => {
      const define = () => {
        @CrudController({
          path: 'photo',
          entity: 'photo',
          response: { returnRestored: true },
        })
        class PhotoController extends PlainBase {}
        return PhotoController;
      };

      expect(define).toThrow(
        `Method "restore" on PhotoController is inherited, and the controller's returnRestored is not applied implicitly to an inherited method. Declare the method on PhotoController, or set returnRestored on its decorator.`,
      );
    }),
  );

  it(
    'starts when the inherited method already has the status',
    covers('CRUD-FEAT-026', () => {
      @CrudController({
        path: 'photo',
        entity: 'photo',
        response: { returnDeleted: true },
      })
      class PhotoController extends ReturningBase {}

      @CrudController({
        path: 'photo',
        entity: 'photo',
        response: { returnDeleted: false, returnRestored: false },
      })
      class QuietController extends PlainBase {}

      expect(
        Reflect.getMetadata(
          HTTP_CODE_METADATA,
          PhotoController.prototype.delete,
        ),
      ).toEqual(200);
      expect(
        Reflect.getMetadata(
          HTTP_CODE_METADATA,
          QuietController.prototype.delete,
        ),
      ).toEqual(204);
    }),
  );

  it(
    'sets the status on a method the class declares',
    covers('CRUD-FEAT-026', () => {
      @CrudController({
        path: 'photo',
        entity: 'photo',
        response: { returnDeleted: true },
      })
      class PhotoController extends PlainBase {
        @CrudDelete()
        override async delete() {}
      }

      expect(
        Reflect.getMetadata(
          HTTP_CODE_METADATA,
          PhotoController.prototype.delete,
        ),
      ).toEqual(200);
    }),
  );
});
