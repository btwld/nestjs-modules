import { readdirSync, readFileSync } from 'fs';
import { dirname, join, relative } from 'path';
import { fileURLToPath } from 'url';

const srcDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const toolsDir = join(srcDir, 'manifest-tools');

/** The entry file and every non-test source file under `manifest-tools/`. */
function shippedFiles(): string[] {
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((dirent) => {
      const path = join(dir, dirent.name);
      if (dirent.isDirectory()) {
        return dirent.name.startsWith('__') ? [] : walk(path);
      }
      return dirent.name.endsWith('.ts') ? [path] : [];
    });
  return [join(srcDir, 'manifest-tools.ts'), ...walk(toolsDir)];
}

/** Every module specifier a file imports or re-exports. */
function specifiers(path: string): string[] {
  const source = readFileSync(path, 'utf8');
  return [...source.matchAll(/(?:from|import)\s*\(?\s*'([^']+)'/g)].map(
    (match) => match[1],
  );
}

describe('the manifest-tools entry point', () => {
  it('imports nothing but zod and its own files', () => {
    const outside = shippedFiles().flatMap((path) =>
      specifiers(path)
        .filter((specifier) => {
          if (specifier === 'zod') return false;
          if (!specifier.startsWith('.')) return true;
          const target = join(dirname(path), specifier);
          return (
            relative(toolsDir, target).startsWith('..') &&
            target !== join(srcDir, 'manifest-tools')
          );
        })
        .map((specifier) => `${relative(srcDir, path)} → ${specifier}`),
    );
    expect(outside).toEqual([]);
  });

  it('sees the files it checks', () => {
    expect(shippedFiles().length).toBeGreaterThan(10);
  });
});
