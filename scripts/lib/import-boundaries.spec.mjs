/**
 * Checks the lint rule that keeps @nestjs/cqrs behind nestjs-crud's
 * ./optional/cqrs entry point (CRUD-FEAT-040): the repository's ESLint config,
 * as ESLint computes it for each file, run on an import of the package.
 */
import { covers } from '@tsyche/assurance-ledger/covers';
import { ESLint, Linter } from 'eslint';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CRUD = join(ROOT, 'packages', 'nestjs-crud');
const IMPORT = "import { CommandBus } from '@nestjs/cqrs';\n";

/** The rules ESLint reports for an import of @nestjs/cqrs in `path`. */
async function restrictedImports(path) {
  const config = await new ESLint({ cwd: ROOT }).calculateConfigForFile(
    join(CRUD, path),
  );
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
  it.for([
    'src/infrastructure/adapters/crud.adapter.ts',
    'src/index.ts',
    'src/optional-cqrs.ts',
  ])('refuses an import of it in %s', (path, ctx) =>
    covers('CRUD-FEAT-040', async () => {
      expect(await restrictedImports(path)).toEqual(['no-restricted-imports']);
    })(ctx),
  );

  it(
    'allows it in the CQRS resolver',
    covers('CRUD-FEAT-040', async () => {
      expect(
        await restrictedImports('src/infrastructure/resolvers/crud-cqrs.resolver.ts'),
      ).toEqual([]);
    }),
  );
});
