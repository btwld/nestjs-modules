/**
 * The assurance files every package with a manifest must hold, so the
 * manifest check fails on a missing one instead of quietly skipping what it
 * would have checked: no records would make every `decidedIn` look unknown
 * for the wrong reason, no findings ledger would skip the findings check,
 * and no API report would leave an entry point outside `api:check`.
 */
import { existsSync } from 'fs';
import { basename, join } from 'path';

/**
 * Every assurance file missing for the package at `pkgDir`, and the root's
 * `assurance/decisions/`.
 *
 * @returns one message per missing file; empty when nothing is missing
 */
export function missingAssuranceFiles(rootDir, pkgDir, pkg) {
  const missing = [];
  if (!existsSync(join(rootDir, 'assurance', 'decisions'))) {
    missing.push('the root assurance/decisions/ is missing');
  }
  if (!existsSync(join(pkgDir, 'assurance', 'decisions'))) {
    missing.push(`${pkg.name}: assurance/decisions/ is missing`);
  }
  if (!existsSync(join(pkgDir, 'assurance', 'findings.json'))) {
    missing.push(`${pkg.name}: assurance/findings.json is missing`);
  }
  for (const [subpath, entry] of Object.entries(pkg.exports ?? {})) {
    if (!entry?.types) continue;
    const report = `${basename(entry.types, '.d.ts')}.api.md`;
    if (!existsSync(join(pkgDir, 'assurance', 'api', report))) {
      missing.push(
        `${pkg.name}: assurance/api/${report} is missing for ${subpath} (run pnpm api:update)`,
      );
    }
  }
  return missing;
}
