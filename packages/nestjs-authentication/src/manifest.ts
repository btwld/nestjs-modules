/**
 * `@concepta/nestjs-authentication/manifest`
 *
 * The authentication module's manifest: its security invariants, behavioural
 * invariants, feature commitments and registered overrides, each linked to
 * the tests that cover it, plus the options an app declares and the code an
 * app supplies. Read by tooling; checked against the code, the decision
 * records and the test results.
 */
import { defineManifest } from '@concepta/nestjs-core/manifest-tools';

export const manifest = defineManifest({
  schemaVersion: 1,
  module: 'AUTHN',
  package: '@concepta/nestjs-authentication',
  baseline: 'b504a43455facfe7e3871df7babd21d39ee3069e',
  asvsVersion: '5.0.0',
  entries: [],
  retired: [],
  expectations: { options: [] },
  ports: [],
  adapterSlots: [],
});
