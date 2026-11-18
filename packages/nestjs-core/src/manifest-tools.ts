/**
 * `@concepta/nestjs-core/manifest-tools`
 *
 * Module manifests: the schema every module's `./manifest` follows,
 * `defineManifest()` to declare one, `coversFor()` to tag the tests that
 * cover its entries, and the checks that hold a manifest to its code, its
 * decision records and its test results. Nest-free: nothing here imports
 * `@nestjs/*`, `rxjs` or the package's main entry; the one runtime import is
 * `zod`.
 */

export { defineManifest } from './manifest-tools/define-manifest.js';
export { coversFor } from './manifest-tools/covers-for.js';
export { checkManifest } from './manifest-tools/check/check-manifest.js';
export { checkFindings } from './manifest-tools/check/check-findings.js';
export { checkCoverOwnership } from './manifest-tools/check/check-cover-ownership.js';
export { renderManifestLock } from './manifest-tools/check/render-manifest-lock.js';
export { readCoversRun } from './manifest-tools/check/read-covers-run.js';
export { coversRunSchema } from './manifest-tools/schemas/covers-run.schema.js';
export {
  MANIFEST_COVERS_ANNOTATION,
  FINDING_ASSERTIONS,
} from './manifest-tools/manifest-tools.constants.js';
export {
  manifestSchema,
  manifestEntrySchema,
} from './manifest-tools/schemas/manifest.schema.js';
export {
  findingSchema,
  findingLedgerSchema,
} from './manifest-tools/schemas/finding.schema.js';
export {
  Manifest,
  ManifestEntry,
  ManifestCodeRef,
  ManifestEntryId,
} from './manifest-tools/interfaces/manifest.type.js';
export {
  ManifestModuleCode,
  ManifestSecId,
  ManifestInvId,
  ManifestFeatId,
  ManifestOvrId,
  ManifestAnyEntryId,
  ManifestDecId,
  ManifestFndId,
} from './manifest-tools/interfaces/manifest-id.type.js';
export {
  ManifestSecIdSchema,
  ManifestInvIdSchema,
  ManifestFeatIdSchema,
  ManifestOvrIdSchema,
  ManifestEntryIdSchema,
  ManifestDecIdSchema,
  ManifestFndIdSchema,
} from './manifest-tools/interfaces/manifest-id-schema.interface.js';
export { ManifestFinding } from './manifest-tools/interfaces/finding.type.js';
export { AnnotatingContextInterface } from './manifest-tools/interfaces/annotating-context.interface.js';
export { ManifestTestCaseInterface } from './manifest-tools/interfaces/manifest-test-case.interface.js';
export { ManifestDecisionRecordInterface } from './manifest-tools/interfaces/manifest-decision-record.interface.js';
export { ManifestCheckInputInterface } from './manifest-tools/interfaces/manifest-check-input.interface.js';
export { ManifestCheckResultInterface } from './manifest-tools/interfaces/manifest-check-result.interface.js';
export { ManifestFindingsCheckInputInterface } from './manifest-tools/interfaces/manifest-findings-check-input.interface.js';
export { ManifestCoversRunResultInterface } from './manifest-tools/interfaces/manifest-covers-run-result.interface.js';
