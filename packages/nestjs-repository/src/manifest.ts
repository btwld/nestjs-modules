/**
 * `@concepta/nestjs-repository/manifest`
 *
 * The repository module's manifest: its security invariants, behavioural
 * invariants, feature commitments and registered overrides, each linked to
 * the tests that cover it, plus the options an app declares, the code an app
 * supplies, and the adapter slot. Read by tooling; checked against the code,
 * the decision records and the test results.
 */
import { defineManifest } from '@concepta/nestjs-core/manifest-tools';

export const manifest = defineManifest({
  schemaVersion: 1,
  module: 'REPOSITORY',
  package: '@concepta/nestjs-repository',
  baseline: '8793322c00f7207ac6fc4f823d63b9b59d55b29c',
  asvsVersion: '5.0.0',
  entries: [],
  retired: [],
  expectations: { options: [] },
  ports: [],
  adapterSlots: [
    {
      name: 'repository adapter',
      symbol: 'RepositoryAdapterInterface',
      entryPoint: '.',
      conformance: './conformance/adapter',
      implementations: [
        '@concepta/nestjs-repository-typeorm',
        '@concepta/nestjs-repository-drizzle',
      ],
    },
  ],
});
