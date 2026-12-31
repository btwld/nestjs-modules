import { z } from 'zod';

import { type CrudSchema } from '../../crud.types.js';

type JsonNode = Record<string, unknown>;

const isNode = (value: unknown): value is JsonNode =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** The paths each schema describes, worked out once per schema. */
const CACHE = new WeakMap<CrudSchema, readonly string[] | undefined>();

/**
 * Every field path a response schema's output holds, dot-joined, without
 * array positions: `name`, `profile`, `profile.city`, `lines.sku`. A list
 * route's items are described by its resource schema, so these are the
 * paths of one record.
 *
 * `undefined` when the output can't be described in full: a schema that
 * transforms its value, an object that passes unknown keys through, or one
 * that is not an object at all.
 */
export function crudResponsePaths(
  schema: CrudSchema | undefined,
): readonly string[] | undefined {
  if (!schema) {
    return undefined;
  }

  if (!CACHE.has(schema)) {
    CACHE.set(schema, describe(schema));
  }

  return CACHE.get(schema);
}

function describe(schema: CrudSchema): readonly string[] | undefined {
  // An output Zod can't represent becomes `{}`, which names no fields.
  const root: unknown = z.toJSONSchema(schema, {
    io: 'output',
    unrepresentable: 'any',
    cycles: 'ref',
  });

  if (!isNode(root)) {
    return undefined;
  }

  const defs = isNode(root.$defs) ? root.$defs : {};
  const paths: string[] = [];

  // Frozen: every request on the route shares it.
  return pathsOf(root, '', defs, new Set(), paths)
    ? Object.freeze([...new Set(paths)])
    : undefined;
}

/**
 * Adds the paths beneath `node` to `paths`. False when they can't all be
 * named: the caller then describes nothing.
 */
function pathsOf(
  node: unknown,
  prefix: string,
  defs: JsonNode,
  seen: Set<string>,
  paths: string[],
): boolean {
  if (!isNode(node)) {
    return false;
  }

  if (typeof node.$ref === 'string') {
    const name = node.$ref.replace('#/$defs/', '');

    // A schema that contains itself: its own paths are already listed.
    if (node.$ref === '#' || seen.has(name)) {
      return true;
    }

    return pathsOf(defs[name], prefix, defs, new Set([...seen, name]), paths);
  }

  const branches = [node.anyOf, node.oneOf, node.allOf].find(Array.isArray);

  if (branches) {
    const nested = branches.filter(
      (branch) => isNode(branch) && branch.type !== 'null',
    );

    return nested.every((branch) =>
      isLeaf(branch)
        ? prefix !== ''
        : pathsOf(branch, prefix, defs, seen, paths),
    );
  }

  if (node.type === 'array') {
    return isLeaf(node.items)
      ? prefix !== ''
      : pathsOf(node.items, prefix, defs, seen, paths);
  }

  if (node.type !== 'object' || node.additionalProperties !== false) {
    return false;
  }

  const properties = isNode(node.properties) ? node.properties : {};

  return Object.entries(properties).every(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    paths.push(path);

    return isLeaf(child) || pathsOf(child, path, defs, seen, paths);
  });
}

/** A value with no fields of its own: a string, a number, a date. */
function isLeaf(node: unknown): boolean {
  if (!isNode(node)) {
    return false;
  }

  if (typeof node.$ref === 'string') {
    return false;
  }

  if ([node.anyOf, node.oneOf, node.allOf].some(Array.isArray)) {
    return false;
  }

  return node.type !== 'object' && node.type !== 'array';
}
