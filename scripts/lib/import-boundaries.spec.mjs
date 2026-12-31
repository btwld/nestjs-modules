/**
 * Checks the lint rule that keeps @nestjs/cqrs behind nestjs-crud's
 * ./optional/cqrs entry point (CRUD-FEAT-040): the repository's ESLint config,
 * as ESLint computes it for each file, run on an import of the package.
 */
import { covers } from '@tsyche/assurance-ledger/covers';
import { ESLint, Linter } from 'eslint';
import { readdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(ROOT, 'packages', 'nestjs-crud', 'src');
const IMPORT = "import { CommandBus } from '@nestjs/cqrs';\n";
const RESOLVER = join('infrastructure', 'resolvers', 'crud-cqrs.resolver.ts');

const eslint = new ESLint({ cwd: ROOT });

/** Every source file the package ships: all but its tests and fixtures. */
const shipped = readdirSync(SRC, { recursive: true }).filter(
  (path) =>
    path.endsWith('.ts') &&
    !/__tests__|__fixtures__|\.spec\.ts$|\.fixture\.ts$/.test(path),
);

/** The rules ESLint reports for an import of @nestjs/cqrs in `path`. */
async function restrictedImports(path) {
  const config = await eslint.calculateConfigForFile(join(SRC, path));
  const rule = config.rules?.['no-restricted-imports'] ?? 'off';

  return new Linter()
    .verify(IMPORT, [
      {
        languageOptions: { sourceType: 'module' },
        rules: { 'no-restricted-imports': rule },
      },
    ])
    .map(({ ruleId }) => ruleId);
}

describe('the @nestjs/cqrs import boundary in nestjs-crud', () => {
  it(
    'refuses an import of it in every shipped file but the CQRS resolver',
    covers('CRUD-FEAT-040', async () => {
      const allowed = [];
      for (const path of shipped) {
        const reported = await restrictedImports(path);
        if (!reported.includes('no-restricted-imports')) allowed.push(path);
      }

      expect(shipped).toContain('index.ts');
      expect(allowed).toEqual([RESOLVER]);
    }),
  );
});
