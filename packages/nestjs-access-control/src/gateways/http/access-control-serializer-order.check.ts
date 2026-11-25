import {
  ClassSerializerInterceptor,
  type NestInterceptor,
  type OnApplicationBootstrap,
} from '@nestjs/common';
import { type ApplicationConfig } from '@nestjs/core';

import { AccessControlException } from '../../domain/exceptions/access-control.exception.js';

/** Nest's class serializer, or a class extending it. */
function isClassSerializer(type: unknown): boolean {
  return (
    typeof type === 'function' &&
    (type === ClassSerializerInterceptor ||
      Object.prototype.isPrototypeOf.call(ClassSerializerInterceptor, type))
  );
}

/**
 * Refuses startup when Nest's `ClassSerializerInterceptor`, or a class
 * extending it, is registered application-wide where it would run before
 * the access control filter on the way out: a module imported after
 * `AccessControlModule`, `useGlobalInterceptors` before `init()`, or a
 * request-scoped `APP_INTERCEPTOR`. Registered with the filter, and only
 * when the module registers one.
 *
 * Interceptors added after `init()`, and serializers of other classes,
 * are not seen.
 */
export class AccessControlSerializerOrderCheck implements OnApplicationBootstrap {
  constructor(
    private readonly config: ApplicationConfig,
    private readonly filter: NestInterceptor | null,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.filter) {
      return;
    }

    const globals = this.config.getGlobalInterceptors();
    const at = globals.indexOf(this.filter);

    if (at < 0) {
      return;
    }

    // Every request-scoped global runs inside every static one, wherever it
    // is registered.
    if (
      this.config
        .getGlobalRequestInterceptors()
        .some((wrapper) => isClassSerializer(wrapper.metatype))
    ) {
      throw new AccessControlException({
        message:
          'ClassSerializerInterceptor must not be request-scoped: register it as a static APP_INTERCEPTOR in your root module’s providers',
        fault: 'usage',
      });
    }

    // Later in the list runs inside, so earlier on the way out.
    if (
      globals
        .slice(at + 1)
        .some((interceptor) => isClassSerializer(interceptor.constructor))
    ) {
      throw new AccessControlException({
        message:
          'ClassSerializerInterceptor would run before the access control filter: register it in your root module’s providers instead',
        fault: 'usage',
      });
    }
  }
}
