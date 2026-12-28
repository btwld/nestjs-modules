import { type ConformanceTestApiInterface } from './interfaces/conformance-test-api.interface.js';

/**
 * Wraps the test runner functions given to `runRepositoryConformance`, so
 * each case is passed through `tag` with the name of the suite section it
 * belongs to, such as `metadata`, `counts` or `writes`. Use it to record
 * which of your own requirements an adapter's conformance run checks; the
 * suite itself records nothing.
 *
 * @param test - The runner's functions, e.g. vitest's globals.
 * @param tag - Returns the body to register for a case of `section`; return
 *   `fn` itself to leave the case as it is.
 *
 * @example
 * ```typescript
 * runRepositoryConformance(
 *   harness,
 *   tagConformanceSections(
 *     { describe, it, beforeAll, afterAll, beforeEach },
 *     (section, fn) => (section === 'writes' ? withAuditLog(fn) : fn),
 *   ),
 * );
 * ```
 */
export function tagConformanceSections(
  test: ConformanceTestApiInterface,
  tag: (
    section: string,
    fn: () => Promise<void> | void,
  ) => () => Promise<void> | void,
): ConformanceTestApiInterface {
  // The describe names around the body being collected, from the outside
  // in: the suite's own, then the section's. A runner may collect a
  // describe's body later than the call, as vitest does, so each describe
  // keeps the path it was declared in.
  let path: readonly string[] = [];

  return {
    ...test,
    describe: (name, fn) => {
      const declaredIn = path;
      test.describe(name, () => {
        const outer = path;
        path = [...declaredIn, name];
        try {
          fn();
        } finally {
          path = outer;
        }
      });
    },
    it: (name, fn) => {
      const section = path.at(1);
      test.it(name, section === undefined ? fn : tag(section, fn));
    },
  };
}
