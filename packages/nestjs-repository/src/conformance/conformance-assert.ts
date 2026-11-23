import assert from 'node:assert/strict';

import { type Type } from '@nestjs/common';

import { RuntimeException } from '@concepta/nestjs-core';

/**
 * Assert that `call` is refused with `type`, its message naming the
 * fixture's entity key and never the entity's class, and its context holding
 * the key: a message is sent as it is, so it names what the caller knows the
 * entity by.
 */
export async function assertRefusedNamingKey(
  call: Promise<unknown>,
  type: Type<RuntimeException>,
  fixture: { key: string; entity: Type },
): Promise<void> {
  const error = await call.then(
    () => undefined,
    (caught: unknown) => caught,
  );

  assert.ok(error instanceof type, `expected a ${type.name}`);
  assert.ok(
    error instanceof RuntimeException,
    `expected a ${type.name}, a RuntimeException`,
  );
  assert.ok(
    error.message.includes(fixture.key),
    `expected "${error.message}" to name the entity key "${fixture.key}"`,
  );
  assert.ok(
    !error.message.includes(fixture.entity.name),
    `expected "${error.message}" not to name the class "${fixture.entity.name}"`,
  );
  assert.equal(Reflect.get(error.context, 'entityKey'), fixture.key);
  assert.equal(typeof Reflect.get(error.context, 'entityName'), 'string');
}

/**
 * A copy of `value` made of plain objects, so rows an adapter returns as class
 * instances compare equal to plain expectations. Dates are kept. A property
 * holding `undefined` is left out: it carries nothing, as the repository
 * treats it.
 */
export function toPlain(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(toPlain);
  }

  if (value === null || typeof value !== 'object' || value instanceof Date) {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value)
      .filter(([, entry]) => entry !== undefined)
      .map(([key, entry]) => [key, toPlain(entry)]),
  );
}

/** Assert that `actual`, as plain objects, deep-equals `expected`. */
export function assertRows(actual: unknown, expected: unknown): void {
  assert.deepStrictEqual(toPlain(actual), toPlain(expected));
}

/** The values of `column` across `rows`, sorted, for order-free checks. */
export function valuesOf<Row extends object, Column extends keyof Row>(
  rows: Row[],
  column: Column,
): Row[Column][] {
  return rows.map((row) => row[column]).sort();
}

/** The values of `column` across `rows`, in the order returned. */
export function inOrder<Row extends object, Column extends keyof Row>(
  rows: Row[],
  column: Column,
): Row[Column][] {
  return rows.map((row) => row[column]);
}

/** Sort rows by `column`, for comparing relation arrays in any order. */
export function sortedBy<Row extends object>(
  rows: Row[] | undefined,
  column: keyof Row,
): Row[] | undefined {
  return rows === undefined
    ? undefined
    : [...rows].sort((a, b) =>
        String(a[column]).localeCompare(String(b[column])),
      );
}

/**
 * How a call settled: its value, or the error it failed with. For cases
 * that accept either a result or a clean failure.
 */
export async function settle<T>(
  call: Promise<T>,
): Promise<{ ok: true; value: T } | { ok: false; error: unknown }> {
  try {
    return { ok: true, value: await call };
  } catch (error) {
    return { ok: false, error };
  }
}

export { assert };
