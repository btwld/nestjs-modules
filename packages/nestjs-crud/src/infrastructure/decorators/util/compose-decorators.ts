import { type UniversalDecorator } from './apply-assert-target.decorator.js';

/**
 * Applies each decorator in order, as Nest's `applyDecorators` does, with
 * every argument it was given. `applyDecorators` calls each one with the
 * target alone when the target is a function and there is no descriptor,
 * so a constructor parameter's index never reaches a target check.
 */
export function composeDecorators(
  ...decorators: Array<UniversalDecorator | MethodDecorator | ClassDecorator>
): MethodDecorator & ClassDecorator {
  return (
    target: object,
    propertyKey?: string | symbol,
    descriptorOrIndex?: PropertyDescriptor | number,
  ) => {
    for (const decorator of decorators) {
      Reflect.apply(decorator, undefined, [
        target,
        propertyKey,
        descriptorOrIndex,
      ]);
    }
  };
}
