import { existsSync, readFileSync } from 'fs';
import { fileURLToPath } from 'url';

/**
 * The v8 packages, as the vitest configs include them. Each one's imports by
 * name resolve to its source.
 */
const PACKAGES = [
  'nestjs-core',
  'nestjs-repository',
  'nestjs-repository-typeorm',
  'nestjs-repository-drizzle',
  'nestjs-crud',
  'nestjs-cache',
  'nestjs-otp',
  'nestjs-role',
  'nestjs-password',
  'nestjs-user',
  'nestjs-invitation',
  'nestjs-federated',
  'nestjs-authentication',
  'nestjs-access-control',
  'nestjs-file',
];

interface PackageJson {
  name: string;
  exports: Record<string, string | { import?: string; default?: string }>;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

/**
 * One alias per export of every v8 package, its subpaths included, from the
 * built file the export names (`./dist/<name>.js`) to the source it is built
 * from (`./src/<name>.ts`). Tests then always run against the code as it is,
 * so a change in one package reaches another's tests without a rebuild.
 * Throws when an export has no source file, so a new export can't silently
 * fall back to `dist`.
 */
export function workspaceAliases(): { find: RegExp; replacement: string }[] {
  return PACKAGES.flatMap((pkg) => {
    const root = new URL(`./packages/${pkg}/`, import.meta.url);
    const json: PackageJson = JSON.parse(
      readFileSync(new URL('package.json', root), 'utf8'),
    );

    return Object.entries(json.exports).map(([subpath, target]) => {
      const built =
        typeof target === 'string' ? target : (target.import ?? target.default);
      const source = built
        ?.replace(/^(\.\/)?dist\//, './src/')
        .replace(/\.js$/, '.ts');
      const file = source ? fileURLToPath(new URL(source, root)) : undefined;

      if (!file || !existsSync(file)) {
        throw new Error(
          `${json.name} export "${subpath}" has no source file at ${source}`,
        );
      }

      const name =
        subpath === '.' ? json.name : `${json.name}/${subpath.slice(2)}`;
      return { find: new RegExp(`^${escape(name)}$`), replacement: file };
    });
  });
}
