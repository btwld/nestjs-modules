import { HttpCode, HttpStatus } from '@nestjs/common';
import { HTTP_CODE_METADATA } from '@nestjs/common/constants.js';
import { MetadataScanner } from '@nestjs/core';

import { Operation } from '@concepta/nestjs-core';

import { CrudDecoratorException } from '../../exceptions/crud-decorator.exception.js';
import { CrudMetadata } from '../../services/crud-metadata.service.js';
import { CrudMetaview } from '../../services/crud-metaview.service.js';
import { CrudReturnDeleted } from '../routes/crud-return-deleted.decorator.js';
import { CrudReturnRestored } from '../routes/crud-return-restored.decorator.js';

/** The option that decides an operation's status, if it has one. */
function statusOption(operation: Operation | undefined) {
  switch (operation) {
    case Operation.Delete:
    case Operation.SoftDelete:
      return { decorator: CrudReturnDeleted, name: 'returnDeleted' };
    case Operation.Restore:
      return { decorator: CrudReturnRestored, name: 'returnRestored' };
    default:
      return undefined;
  }
}

/**
 * Crud initialize response status decorator.
 *
 * Sets the status of each Delete, SoftDelete and Restore method from its
 * `returnDeleted`/`returnRestored`, resolved method first, then class:
 * `200 OK` when it returns the row, else `204 No Content`. A method whose
 * setting is given on neither keeps the status it has, so a controller-level
 * `returnDeleted` reaches every delete route, and a route's own `@HttpCode`
 * stays when nothing sets the option.
 *
 * An inherited method whose status the controller's setting would change is
 * refused with a `CrudDecoratorException`: setting it would change the base
 * class's method for every class extending it.
 */
export const CrudInitResponseStatus = (): ClassDecorator => (classTarget) => {
  const reflectionService = new CrudMetaview();
  const scanner = new MetadataScanner();
  const prototype = classTarget.prototype;

  for (const methodName of scanner.getAllMethodNames(prototype)) {
    const handler = Reflect.get(prototype, methodName);
    const option = statusOption(reflectionService.getOperation(handler));

    if (!option) continue;

    const returnsRow =
      CrudMetadata.get(option.decorator, handler) ??
      CrudMetadata.get(option.decorator, classTarget);

    if (returnsRow === undefined) continue;

    const status = returnsRow ? HttpStatus.OK : HttpStatus.NO_CONTENT;
    const descriptor = Object.getOwnPropertyDescriptor(prototype, methodName);

    if (!descriptor) {
      const current: unknown = Reflect.getMetadata(HTTP_CODE_METADATA, handler);
      if (current === status) continue;

      throw new CrudDecoratorException({
        message: `Method "${methodName}" on ${classTarget.name} is inherited, and the controller's ${option.name} is not applied implicitly to an inherited method. Declare the method on ${classTarget.name}, or set ${option.name} on its decorator.`,
      });
    }

    HttpCode(status)(prototype, methodName, descriptor);
  }
};
