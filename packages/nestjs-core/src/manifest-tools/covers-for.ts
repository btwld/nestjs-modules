import { type AnnotatingContextInterface } from './interfaces/annotating-context.interface.js';
import {
  type Manifest,
  type ManifestEntryId,
} from './interfaces/manifest.type.js';
import { MANIFEST_COVERS_ANNOTATION } from './manifest-tools.constants.js';

/**
 * Whether `value` carries an `annotate` function. vitest 4's test context is
 * itself a function with its properties attached, so functions count as
 * well as objects.
 */
function isAnnotatingContext(
  value: unknown,
): value is AnnotatingContextInterface {
  return (
    ((typeof value === 'object' && value !== null) ||
      typeof value === 'function') &&
    'annotate' in value &&
    typeof value.annotate === 'function'
  );
}

/**
 * Build the `covers()` test helper for one manifest.
 *
 * `covers(ids, fn)` wraps a test function. Before the body runs, the wrapper
 * records each id with the runner's `annotate(id, 'covers')`, which vitest's
 * JUnit reporter writes as a `<property name="covers">` on the test case.
 * A failing test still records its ids, and a skipped test records none.
 *
 * The wrapper behaves by the arguments the runner passes it:
 *
 * - **none** (jest calls a zero-arity test function with no arguments): the
 *   body runs and nothing is recorded;
 * - **one of them has an `annotate` function**: `it(…)` passes the context
 *   first, `test.for(rows)(…)` passes the row first and the **context
 *   second**; the ids are recorded, then the body gets the same arguments;
 * - **some, but none has `annotate`**: `it.each(rows)(…)` passes only the row
 *   values. The wrapper throws rather than let the cover go missing; use
 *   `test.for` to parametrize a covered test.
 *
 * The wrapper declares rest parameters, so its arity is 0 and jest doesn't
 * take it for a `done`-callback test. For the same reason it can't be used
 * with `test.extend` fixtures: vitest reads a test function's destructured
 * first parameter to decide which fixtures to set up, and the wrapper hides
 * it.
 *
 * An id the manifest doesn't declare is a compile error, and also throws when
 * the test is defined.
 *
 * @example
 * ```ts
 * const covers = coversFor(manifest);
 *
 * it('refuses a write naming an unknown column', covers('REPOSITORY-SEC-001', async () => {
 *   // …
 * }));
 * ```
 */
export function coversFor<const M extends Manifest>(manifest: M) {
  const declared = new Set<string>(manifest.entries.map((entry) => entry.id));

  return function covers<Args extends unknown[]>(
    ids: ManifestEntryId<M> | readonly ManifestEntryId<M>[],
    fn: (...args: Args) => unknown,
  ): (...args: Args) => Promise<void> {
    const list: readonly string[] = typeof ids === 'string' ? [ids] : ids;
    const unknown = list.filter((id) => !declared.has(id));
    if (unknown.length > 0) {
      throw new Error(
        `covers(): ${unknown.join(', ')} not declared in the ${manifest.module} manifest`,
      );
    }

    return async (...args: Args) => {
      if (args.length > 0) {
        const ctx = args.find(isAnnotatingContext);
        if (!ctx) {
          throw new Error(
            'covers() got no test context: use test.for instead of it.each',
          );
        }
        for (const id of list) {
          await ctx.annotate(id, MANIFEST_COVERS_ANNOTATION);
        }
      }
      await fn(...args);
    };
  };
}
