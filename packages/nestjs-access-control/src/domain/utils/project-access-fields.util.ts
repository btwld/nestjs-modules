import { isPage } from '@bitwild/nestjs-core';

import {
  normalizeAccessFieldPath,
  toWire,
  toWireRecord,
} from './access-field-paths.util.js';

const OMIT = Symbol('omit');

type Allowed = (path: string) => boolean;

/**
 * The prototype a projection of `source` keeps: a class instance's, unless
 * it has `toJSON`, so a serializer that runs afterwards still recognises
 * it. Anything else is projected into a plain object.
 */
function keptPrototype(source: unknown): object | undefined {
  if (
    typeof source !== 'object' ||
    source === null ||
    toWire(source) !== source
  ) {
    return undefined;
  }

  const prototype: unknown = Object.getPrototypeOf(source);

  return typeof prototype === 'object' &&
    prototype !== null &&
    prototype !== Object.prototype
    ? prototype
    : undefined;
}

// Built once per class, from the members it has by its first response.
const blankPrototypes = new WeakMap<object, object>();

/**
 * A prototype that inherits from `prototype`, so an instance of its class is
 * still recognised, with every getter, method and other member blanked. A
 * class serializer reads and calls those, and no rule can be checked against
 * what they give, so only an instance's own fields can be sent. A member
 * every object has, such as `toString`, is the standard one.
 */
function blankPrototype(prototype: object): object {
  const cached = blankPrototypes.get(prototype);

  if (cached) {
    return cached;
  }

  const blank: object = Object.create(prototype);
  let current: unknown = prototype;

  while (
    typeof current === 'object' &&
    current !== null &&
    current !== Object.prototype
  ) {
    for (const key of Reflect.ownKeys(current)) {
      // A serializer finds the class, and its decorators, by `constructor`.
      if (key !== 'constructor') {
        Object.defineProperty(blank, key, {
          value: Reflect.get(Object.prototype, key),
          enumerable: false,
          writable: true,
          configurable: true,
        });
      }
    }

    current = Object.getPrototypeOf(current);
  }

  blankPrototypes.set(prototype, blank);

  return blank;
}

const pathOf = (prefix: string, key: string) =>
  prefix ? `${prefix}.${key}` : key;

function projectRecord(
  source: unknown,
  record: Record<string, unknown>,
  allowed: Allowed,
  prefix: string,
): Record<string, unknown> {
  const prototype = keptPrototype(source);
  const projected: Record<string, unknown> = prototype
    ? Object.create(blankPrototype(prototype))
    : {};

  for (const [key, child] of Object.entries(record)) {
    // No rule can name an empty key, so it is never sent.
    if (key === '') {
      continue;
    }

    const value = projectChild(child, allowed, pathOf(prefix, key));

    if (value !== OMIT) {
      // Defined, not assigned, so a `__proto__` key stays plain data.
      Object.defineProperty(projected, key, {
        value,
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
  }

  return projected;
}

/**
 * The entries of a `Map` filtered as a record's fields, since a class
 * serializer sends it as an object.
 */
function projectMap(
  map: Map<unknown, unknown>,
  allowed: Allowed,
  prefix: string,
): Map<unknown, unknown> {
  const projected = new Map<unknown, unknown>();

  for (const [key, child] of map) {
    const name = String(key);
    const value =
      name === '' ? OMIT : projectChild(child, allowed, pathOf(prefix, name));

    if (value !== OMIT) {
      projected.set(key, value);
    }
  }

  return projected;
}

/**
 * The items of an array, or of a `Set`, which a class serializer sends as
 * one, with how to put what is kept of them back. `undefined` for any other
 * value.
 */
function listOf(value: unknown) {
  const wire = toWire(value);

  if (Array.isArray(wire)) {
    const items: unknown[] = wire;
    return { items, rebuild: (kept: unknown[]): unknown => kept };
  }

  if (wire instanceof Set) {
    const items: unknown[] = [...wire];
    return { items, rebuild: (kept: unknown[]): unknown => new Set(kept) };
  }

  return undefined;
}

/**
 * A value with no fields as it is sent. One with `toJSON` becomes what that
 * gives, so nothing else it carries can be read; a `Date` stays one. A
 * function is omitted: a class serializer would call it and send the result.
 */
function leafOf(value: unknown): unknown {
  const leaf = value instanceof Date ? value : toWire(value);

  return typeof leaf === 'function' ? OMIT : leaf;
}

function projectChild(child: unknown, allowed: Allowed, path: string): unknown {
  const list = listOf(child);

  if (list) {
    const kept = list.items.flatMap((item) => {
      const value = projectChild(item, allowed, path);
      return value === OMIT ? [] : [value];
    });

    return kept.length || (!list.items.length && allowed(path))
      ? list.rebuild(kept)
      : OMIT;
  }

  const wire = toWire(child);

  if (wire instanceof Map) {
    const projected = projectMap(wire, allowed, path);
    return projected.size || (!wire.size && allowed(path)) ? projected : OMIT;
  }

  const record = toWireRecord(child);

  if (record) {
    const projected = projectRecord(child, record, allowed, path);

    return Object.keys(projected).length ||
      (!Object.keys(record).length && allowed(path))
      ? projected
      : OMIT;
  }

  return allowed(path) ? leafOf(child) : OMIT;
}

/**
 * Each item of a top-level list projected on its own, leaving out items
 * the caller may not see at all.
 */
function projectEach(
  items: unknown[],
  allowed: Allowed,
  denied: Allowed,
): unknown[] {
  return items.flatMap((item) => {
    const projected = projectAccessFields(item, allowed, denied);
    return projected === undefined && item !== undefined ? [] : [projected];
  });
}

// The counters of a page's wrapper, kept as they are when they are
// numbers; any other field of the wrapper is filtered like a record's.
const PAGE_KEYS = new Set(['count', 'total', 'page', 'pageCount', 'limit']);

const ITEM_PREFIX = 'data.';

/**
 * Whether a field under `data` is denied at its own path in the item. An
 * item may have a `data` list of its own, so each leading `data` is taken
 * off in turn: `data.data.secret` is checked as `data.secret` and `secret`.
 */
function deniedInItem(path: string, denied: Allowed): boolean {
  const normalized = normalizeAccessFieldPath(path);

  if (!normalized.startsWith(ITEM_PREFIX)) {
    return false;
  }

  const own = normalized.slice(ITEM_PREFIX.length);

  return denied(own) || deniedInItem(own, denied);
}

/**
 * Keeps only the own fields `allowed` accepts, as the value goes over the
 * wire. Paths are checked without array positions or numeric keys, as
 * write checks are, so a rule on `items.amount` covers every item. Filters
 * each item of an array at any depth; a `Set` is filtered as an array and a
 * `Map` as a record. A class instance stays one, without its getters and
 * methods.
 *
 * A page `markPage` marked, as CRUD's list route does, has each item of its
 * `data` filtered as a record while the counters it has are kept. Any other
 * value with a list as `data` is filtered as a record, counters included,
 * and a field of one of its items is kept when allowed under `data` and not
 * `denied` at its own path.
 *
 * A value with no fields, such as a string, cannot be filtered: it is kept
 * only when `allowed('')` accepts the resource as a whole.
 */
export function projectAccessFields(
  value: unknown,
  allowed: Allowed,
  denied: Allowed = () => false,
): unknown {
  const allowedPath: Allowed = (path) =>
    allowed(normalizeAccessFieldPath(path));

  const list = listOf(value);

  if (list) {
    return list.rebuild(projectEach(list.items, allowed, denied));
  }

  const wire = toWire(value);
  const map = wire instanceof Map ? wire : undefined;
  const record = map ? { data: map.get('data') } : toWireRecord(value);

  if (!record) {
    const leaf = allowed('') ? leafOf(value) : OMIT;

    return leaf === OMIT ? undefined : leaf;
  }

  const data = listOf(record.data);

  // A marked value with a list as `data` is a page, whichever counters it has.
  if (data && !map && isPage(value)) {
    const counters = Object.entries(record).filter(
      ([key, field]) => PAGE_KEYS.has(key) && typeof field === 'number',
    );
    const fields = Object.fromEntries(
      Object.entries(record).filter(([key]) => key !== 'data'),
    );

    // The wrapper's fields are filtered like a record's, then its counters
    // and its filtered items laid over them.
    return {
      ...projectRecord(fields, fields, allowedPath, ''),
      ...Object.fromEntries(counters),
      data: data.rebuild(projectEach(data.items, allowed, denied)),
    };
  }

  // Not marked, so a record, its counters included. Its `data` may still be
  // the items of a page nobody marked, or of a copy that lost its mark, so
  // a deny on an item's field hides it here too.
  const allowedField: Allowed = data
    ? (path) => allowedPath(path) && !deniedInItem(path, denied)
    : allowedPath;

  return map
    ? projectMap(map, allowedField, '')
    : projectRecord(value, record, allowedField, '');
}
