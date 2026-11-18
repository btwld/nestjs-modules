/**
 * Vitest reporter used by `pnpm test:manifest`: writes every test case, its
 * outcome and the ids it recorded with `covers()` into
 * `assurance/.covers.json`, which `scripts/check-manifest.mjs` reads.
 *
 * `test-manifest.mjs` sets two environment variables for each run:
 * `COVERS_RUN_ID` (the same for the unit and e2e runs) and `COVERS_PROJECT`
 * (`unit` or `e2e`). A run writes its project into the file, keeping the
 * other project only if the file is from the same run, so a project left
 * from an earlier run is never mixed in silently.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join, relative } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(ROOT, 'assurance', '.covers.json');

const { MANIFEST_COVERS_ANNOTATION } = await import(
  pathToFileURL(join(ROOT, 'packages/nestjs-core/dist/manifest-tools.js')).href
);

const outcomeOf = (state) =>
  state === 'passed' ? 'passed' : state === 'failed' ? 'failed' : 'skipped';

export default class CoversReporter {
  onTestRunEnd(testModules) {
    const runId = process.env.COVERS_RUN_ID;
    const project = process.env.COVERS_PROJECT;
    if (!runId || !project) {
      throw new Error(
        'covers-reporter: COVERS_RUN_ID and COVERS_PROJECT must be set (run pnpm test:manifest)',
      );
    }

    const cases = testModules.flatMap((testModule) =>
      [...testModule.children.allTests()].map((testCase) => ({
        file: relative(ROOT, testModule.moduleId),
        name: testCase.fullName,
        covers: testCase
          .annotations()
          .filter((annotation) => annotation.type === MANIFEST_COVERS_ANNOTATION)
          .map((annotation) => annotation.message),
        outcome: outcomeOf(testCase.result().state),
      })),
    );

    const current = existsSync(FILE)
      ? JSON.parse(readFileSync(FILE, 'utf8'))
      : undefined;
    const report =
      current?.runId === runId ? current : { runId, projects: {} };
    report.projects[project] = { runId, cases };

    mkdirSync(dirname(FILE), { recursive: true });
    writeFileSync(FILE, `${JSON.stringify(report, null, 2)}\n`);
  }
}
