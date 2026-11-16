import { type Manifest } from './interfaces/manifest.type.js';

/**
 * Declare a module manifest.
 *
 * Returns its argument unchanged. The `const` type parameter keeps every id
 * a literal type, so `coversFor(manifest)` can refuse an unknown id at compile
 * time. The full strict schema (unknown keys, id module and kind, cross-entry
 * references) is enforced by `checkManifest()` on the built manifest.
 *
 * @example
 * ```ts
 * export const manifest = defineManifest({
 *   schemaVersion: 1,
 *   module: 'REPOSITORY',
 *   package: '@concepta/nestjs-repository',
 *   baseline: '8793322c00f7207ac6fc4f823d63b9b59d55b29c',
 *   asvsVersion: '5.0.0',
 *   entries: [],
 *   retired: [],
 *   expectations: { options: [] },
 *   ports: [],
 *   adapterSlots: [],
 * });
 * ```
 */
export function defineManifest<const M extends Manifest>(manifest: M): M {
  return manifest;
}
