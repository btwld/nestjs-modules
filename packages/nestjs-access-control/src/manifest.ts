/**
 * `@concepta/nestjs-access-control/manifest`
 *
 * The access-control module's manifest: its security invariants, behavioural
 * invariants, feature commitments and registered overrides, each linked to
 * the tests that cover it, plus the options an app declares and the code an
 * app supplies. Read by tooling; checked against the code, the decision
 * records and the test results.
 */
import { defineManifest } from '@concepta/nestjs-core/manifest-tools';

export const manifest = defineManifest({
  schemaVersion: 1,
  module: 'ACCESS',
  package: '@concepta/nestjs-access-control',
  baseline: 'c9934db8bc31917eb1a072e3c462909095c1d088',
  asvsVersion: '5.0.0',
  entries: [],
  retired: [],
  expectations: { options: [] },
  ports: [],
  adapterSlots: [],
});
