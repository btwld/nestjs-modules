/**
 * The values marked as a page of a list. Held weakly, so a mark never keeps
 * a response alive.
 */
const PAGES = new WeakSet<object>();

/**
 * Marks `value` as a page of a list, the wrapper holding a list's items and
 * its counters, and returns it. The mark is on this object only: a copy of
 * it, such as one a schema or serializer makes, is not marked.
 */
export function markPage<T extends object>(value: T): T {
  PAGES.add(value);
  return value;
}

/**
 * Whether `value` is an object `markPage` marked as a page. A value shaped
 * like a page but never marked is not one.
 */
export function isPage(value: unknown): boolean {
  return typeof value === 'object' && value !== null && PAGES.has(value);
}
