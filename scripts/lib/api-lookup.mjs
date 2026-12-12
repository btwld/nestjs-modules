/**
 * API symbol lookup for the Rockets evidence profile: resolves `Name` and
 * `Name#member` in each entry point's API Extractor model, written by
 * `scripts/api-report.mjs` to `dist/api-extractor/<stem>.api.json`.
 *
 * The model knows what is a member, so a parameter that shares a member's
 * name doesn't pass for the member. A constructor has no name in the model,
 * so `#constructor` matches one by kind.
 */
import { existsSync } from 'fs';
import { basename, join } from 'path';

import {
  ApiItemContainerMixin,
  ApiItemKind,
  ApiModel,
} from '@microsoft/api-extractor-model';

/** Kinds a `#constructor` member names: a class's and an interface's. */
const CONSTRUCTOR_KINDS = new Set([
  ApiItemKind.Constructor,
  ApiItemKind.ConstructSignature,
]);

function hasMember(item, member) {
  if (!ApiItemContainerMixin.isBaseClassOf(item)) return false;
  if (member === 'constructor') {
    return item.members.some((child) => CONSTRUCTOR_KINDS.has(child.kind));
  }
  return item.findMembersByName(member).length > 0;
}

/** Where `api-report.mjs` writes the model of the entry whose types are `types`. */
export function apiModelPath(pkgDir, types) {
  return join(pkgDir, 'dist', 'api-extractor', `${basename(types, '.d.ts')}.api.json`);
}

/**
 * Load the API models of every entry point in `pkg.exports`.
 *
 * @returns `apiSymbolExists(entryPoint, symbol)`, and one error per entry
 * point whose model is missing: a missing model would otherwise make every
 * symbol of that entry point look absent for the wrong reason.
 */
export function loadApiLookup(pkgDir, pkg) {
  const entryPoints = new Map();
  const errors = [];
  for (const [subpath, entry] of Object.entries(pkg.exports ?? {})) {
    if (!entry?.types) continue;
    const path = apiModelPath(pkgDir, entry.types);
    if (!existsSync(path)) {
      errors.push(
        `${pkg.name}: no API model for ${subpath} (${path.slice(pkgDir.length + 1)}); run node scripts/api-report.mjs --model`,
      );
      continue;
    }
    const [entryPoint] = new ApiModel().loadPackage(path).entryPoints;
    if (entryPoint) entryPoints.set(subpath, entryPoint);
  }

  const apiSymbolExists = (entryPoint, symbol) => {
    const [name, member] = symbol.split('#');
    const items = entryPoints.get(entryPoint)?.findMembersByName(name);
    if (!items || items.length === 0) return false;
    return member === undefined || items.some((item) => hasMember(item, member));
  };

  return { apiSymbolExists, errors };
}
