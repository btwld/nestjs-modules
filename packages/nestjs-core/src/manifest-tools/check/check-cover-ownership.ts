import { type ManifestTestCaseInterface } from '../interfaces/manifest-test-case.interface.js';

import { moduleOf } from './manifest-check.helpers.js';

/**
 * Check that every id a test covers belongs to a module that has a manifest.
 *
 * `checkManifest()` judges only the covers of its own module, so a cover
 * whose module has no manifest (`CRUD-SEC-001` before crud has one, a
 * misspelt module, a malformed id) would otherwise pass unnoticed. This runs
 * once over all the test cases with the modules of every checked manifest,
 * and fails once per such id.
 *
 * The one exception is `SHARED-*`: no package manifest owns SHARED ids
 * (SHARED is the module code of cross-cutting decision records), so a test
 * that exercises `covers()` itself records them without claiming to cover
 * any package's entry. They are ignored.
 *
 * @param cases - every test case from the unit and e2e JUnit files
 * @param manifestModules - the `module` of each package manifest checked
 */
export function checkCoverOwnership(
  cases: ManifestTestCaseInterface[],
  manifestModules: readonly string[],
): string[] {
  const owned = new Set(manifestModules);
  const reported = new Set<string>();
  const errors: string[] = [];

  for (const testCase of cases) {
    for (const id of testCase.covers) {
      const module = moduleOf(id);
      if (module === 'SHARED' || owned.has(module) || reported.has(id)) {
        continue;
      }
      reported.add(id);
      errors.push(
        `${testCase.file} > ${testCase.name}: covers ${id}, but no package manifest owns ${module}`,
      );
    }
  }

  return errors;
}
