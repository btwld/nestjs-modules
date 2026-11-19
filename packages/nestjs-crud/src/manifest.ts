/**
 * `@concepta/nestjs-crud/manifest`
 *
 * The CRUD module's manifest: its security invariants, behavioural
 * invariants, feature commitments and registered overrides, each linked to
 * the tests that cover it, plus the options an app declares and the code an
 * app supplies. Read by tooling; checked against the code, the decision
 * records and the test results.
 */
import { defineManifest } from '@concepta/nestjs-core/manifest-tools';

export const manifest = defineManifest({
  schemaVersion: 1,
  module: 'CRUD',
  package: '@concepta/nestjs-crud',
  baseline: 'adc089af12af44e088b92f3b674d09c1963ebe08',
  asvsVersion: '5.0.0',
  entries: [],
  retired: [],
  expectations: { options: [] },
  ports: [],
  adapterSlots: [],
});
