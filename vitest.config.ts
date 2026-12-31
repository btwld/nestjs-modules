import { defineConfig } from 'vitest/config';

import { workspaceAliases } from './vitest.workspace-aliases';

export default defineConfig({
  // Every workspace package resolves to its source, so tests run against the
  // code under test, not the last build.
  resolve: { alias: workspaceAliases() },
  test: {
    globals: true,
    environment: 'node',
    include: [
      'packages/nestjs-core/**/*.spec.ts',
      'packages/nestjs-repository/**/*.spec.ts',
      'packages/nestjs-repository-typeorm/**/*.spec.ts',
      'packages/nestjs-repository-drizzle/**/*.spec.ts',
      'packages/nestjs-crud/**/*.spec.ts',
      'packages/nestjs-cache/**/*.spec.ts',
      'packages/nestjs-otp/**/*.spec.ts',
      'packages/nestjs-role/**/*.spec.ts',
      'packages/nestjs-password/**/*.spec.ts',
      'packages/nestjs-user/**/*.spec.ts',
      'packages/nestjs-invitation/**/*.spec.ts',
      'packages/nestjs-federated/**/*.spec.ts',
      'packages/nestjs-authentication/**/*.spec.ts',
      'packages/nestjs-access-control/**/*.spec.ts',
      'packages/nestjs-file/**/*.spec.ts',
      // Repo tooling; nothing under scripts/ ships.
      'scripts/**/*.spec.*',
    ],
    exclude: ['**/node_modules/**', '**/dist/**'],
    // Type-level specs (*.test-d.ts), checked by tsc as part of the run: an
    // unused @ts-expect-error or a type error fails its test.
    typecheck: {
      enabled: true,
      include: ['packages/nestjs-core/**/*.test-d.ts'],
      tsconfig: './packages/nestjs-core/tsconfig.json',
    },
    testTimeout: 30000,
    hookTimeout: 30000,
    coverage: {
      reporter: ['text', 'json', 'lcov'],
    },
  },
});
