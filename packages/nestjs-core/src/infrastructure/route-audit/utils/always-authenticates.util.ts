const ALWAYS_AUTHENTICATES = new WeakSet<object>();

/**
 * Records a guard class as one that signs the caller in on every route it
 * runs on, `@PublicRoute()` or not, such as a sign-in guard that checks a
 * username and password. `requirePrivateWrites` lets a public write through
 * when such a guard is applied to the route or its controller.
 *
 * Record only a guard that no mark opens: one that lets a caller through
 * unauthenticated on some routes doesn't count.
 *
 * @example
 * ```ts
 * @Injectable()
 * class PasswordGuard implements CanActivate {
 *   canActivate(context: ExecutionContext): boolean {
 *     // refuses every caller whose credentials don't check out
 *   }
 * }
 *
 * markAlwaysAuthenticates(PasswordGuard);
 * ```
 */
export function markAlwaysAuthenticates(guard: object): void {
  ALWAYS_AUTHENTICATES.add(guard);
}

/** Whether a guard class, or a class it extends, always authenticates. */
export function alwaysAuthenticates(guard: object): boolean {
  for (
    let current: object | null = guard;
    current !== null;
    current = Reflect.getPrototypeOf(current)
  ) {
    if (ALWAYS_AUTHENTICATES.has(current)) {
      return true;
    }
  }

  return false;
}
