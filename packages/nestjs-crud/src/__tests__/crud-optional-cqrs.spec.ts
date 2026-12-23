import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { covers } from '@tsyche/assurance-ledger/covers';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PACKAGE = resolve(SRC, '..');

/** An import of the CQRS package: static, dynamic or required. */
const IMPORTS_CQRS =
  /(?:\bfrom|\bimport\s*\(|\brequire\s*\(|^\s*import)\s*['"]@nestjs\/cqrs(?:\/[^'"]*)?['"]/m;

/** Tests and fixtures may import it, as the lint rule allows. */
const isTestCode = (path: string) =>
  path.includes('/__tests__/') ||
  path.includes('/__fixtures__/') ||
  path.endsWith('.spec.ts') ||
  path.endsWith('.fixture.ts');

/** Every TypeScript source file under `dir`, relative to the package's src. */
const sourcesUnder = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourcesUnder(path);
    return entry.name.endsWith('.ts') ? [`/${relative(SRC, path)}`] : [];
  });

describe('@nestjs/cqrs in the CRUD package', () => {
  it(
    'is imported only by the CQRS resolver',
    covers('CRUD-FEAT-040.proposal', async () => {
      const importers = sourcesUnder(SRC)
        .filter((path) => !isTestCode(path))
        .filter((path) =>
          IMPORTS_CQRS.test(readFileSync(join(SRC, path), 'utf8')),
        );

      expect(importers).toEqual([
        '/infrastructure/resolvers/crud-cqrs.resolver.ts',
      ]);
    }),
  );

  it(
    'is reached through the ./optional/cqrs entry point, which exports CrudCqrsResolver',
    covers('CRUD-FEAT-040.proposal', async () => {
      const manifest: unknown = JSON.parse(
        readFileSync(resolve(PACKAGE, 'package.json'), 'utf8'),
      );
      const entry = await import('../optional-cqrs.js');

      expect({
        exports:
          typeof manifest === 'object' &&
          manifest !== null &&
          'exports' in manifest &&
          typeof manifest.exports === 'object' &&
          manifest.exports !== null &&
          './optional/cqrs' in manifest.exports
            ? manifest.exports['./optional/cqrs']
            : undefined,
        exported: Object.keys(entry),
      }).toEqual({
        exports: {
          types: './dist/optional-cqrs.d.ts',
          default: './dist/optional-cqrs.js',
        },
        exported: ['CrudCqrsResolver'],
      });
    }),
  );
});
