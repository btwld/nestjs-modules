/**
 * The part of a test runner's per-test context that `covers()` uses:
 * vitest's `context.annotate(message, type)`.
 */
export interface AnnotatingContextInterface {
  annotate(message: string, type?: string): Promise<unknown>;
}
