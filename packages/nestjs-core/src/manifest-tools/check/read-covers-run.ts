import { type ManifestCoversRunResultInterface } from '../interfaces/manifest-covers-run-result.interface.js';
import { coversRunSchema } from '../schemas/covers-run.schema.js';

/**
 * Read the test cases from a covers file, refusing one that can't be trusted.
 *
 * The file is refused when it doesn't match the covers file's shape, when a
 * project asked for is missing, or when a project's cases come from another
 * run than the file's: in each case some covers would silently vanish or be
 * stale.
 *
 * @param report - the parsed covers file
 * @param projects - the projects every run must hold, in the order to read them
 */
export function readCoversRun(
  report: unknown,
  projects: readonly string[],
): ManifestCoversRunResultInterface {
  const parsed = coversRunSchema.safeParse(report);
  if (!parsed.success) {
    return {
      cases: [],
      errors: [`covers file: not a covers file: ${parsed.error.message}`],
    };
  }

  const { runId, projects: runs } = parsed.data;
  const errors: string[] = [];
  for (const project of projects) {
    const projectRun = runs[project];
    if (projectRun === undefined) {
      errors.push(`covers file: no ${project} run; run pnpm test:manifest`);
    } else if (projectRun.runId !== runId) {
      errors.push(
        `covers file: ${project} is from run ${projectRun.runId}, not ${runId}; run pnpm test:manifest`,
      );
    }
  }
  if (errors.length > 0) return { cases: [], errors };

  return {
    cases: projects.flatMap((project) => runs[project]?.cases ?? []),
    errors: [],
  };
}
